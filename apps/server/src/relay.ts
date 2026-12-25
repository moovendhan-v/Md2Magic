import type { IncomingMessage } from "node:http";
import type { Duplex } from "node:stream";
import { WebSocket, WebSocketServer, type RawData } from "ws";

/**
 * The relay of md2slides' phone remote. On Cloudflare that is a Durable Object
 * (products/slides/worker/relay.js); this is the same protocol for a plain Node server.
 * The messages are encrypted by the pages, so nothing here can read them, and nothing is stored.
 */

const PATH = /^\/api\/remote\/([0-9a-f]{32})$/;
const PHONES = 4;
const MAX_BYTES = 600 * 1024;
const PER_SECOND = 40;
const BURST = 200;
/** Phones wait this long for a computer that left. */
const WAIT_MS = 15 * 60_000;
const CLOSE = { ended: 4001, replaced: 4002, full: 4003, flood: 4004 };

type Side = "computer" | "phone";
interface Peer {
  ws: WebSocket;
  as: Side;
  left: number;
  at: number;
}

class Room {
  peers = new Set<Peer>();
  timer?: NodeJS.Timeout;

  constructor(private readonly gone: () => void) {}

  open(as: Side) {
    return [...this.peers].filter((p) => p.as === as && p.ws.readyState === WebSocket.OPEN);
  }

  join(ws: WebSocket, as: Side) {
    const others = this.open(as);
    if (as === "computer") for (const p of others) p.ws.close(CLOSE.replaced, "replaced");
    // The oldest leave: they are often a phone that lost its connection and is back already.
    else for (const p of others.slice(0, Math.max(0, others.length - PHONES + 1))) p.ws.close(CLOSE.full, "full");
    const peer: Peer = { ws, as, left: BURST, at: Date.now() };
    this.peers.add(peer);
    ws.on("message", (data, binary) => this.pass(peer, data, binary));
    ws.on("error", () => ws.terminate());
    ws.on("close", () => {
      this.peers.delete(peer);
      this.changed();
    });
    this.changed();
  }

  private pass(from: Peer, data: RawData, binary: boolean) {
    if (!binary && data.toString() === "ping") return from.ws.send("pong");
    const now = Date.now();
    from.left = Math.min(BURST, from.left + ((now - from.at) / 1000) * PER_SECOND) - 1;
    from.at = now;
    if (!binary || from.left < 0) return from.ws.close(CLOSE.flood, "too much");
    for (const to of this.open(from.as === "computer" ? "phone" : "computer")) to.ws.send(data);
  }

  private changed() {
    const computer = this.open("computer");
    const phones = this.open("phone");
    const news = JSON.stringify({ computer: computer.length > 0, phones: phones.length });
    for (const p of [...computer, ...phones]) p.ws.send(news);
    if (computer.length || !phones.length) {
      clearTimeout(this.timer);
      this.timer = undefined;
    } else {
      this.timer ??= setTimeout(() => this.open("phone").forEach((p) => p.ws.close(CLOSE.ended, "ended")), WAIT_MS);
    }
    if (!this.peers.size) this.gone();
  }
}

export class Relay {
  private readonly rooms = new Map<string, Room>();
  private readonly server = new WebSocketServer({ noServer: true, maxPayload: MAX_BYTES });

  /** Takes the connection if it is for a room; false leaves it to someone else. */
  upgrade(req: IncomingMessage, socket: Duplex, head: Buffer, origin: string) {
    const url = new URL(req.url || "/", origin);
    if (!url.pathname.startsWith("/api/remote/")) return false;
    const id = url.pathname.match(PATH)?.[1];
    if (!id || req.headers.origin !== origin) {
      socket.end(`HTTP/1.1 ${id ? "403 Forbidden" : "404 Not Found"}\r\nConnection: close\r\n\r\n`);
      return true;
    }
    this.server.handleUpgrade(req, socket, head, (ws) => {
      let room = this.rooms.get(id);
      if (!room) this.rooms.set(id, (room = new Room(() => this.rooms.delete(id))));
      room.join(ws, url.searchParams.get("as") === "computer" ? "computer" : "phone");
    });
    return true;
  }
}

import { field } from "@/components/bits";
import type { Server } from "@/lib/api";
import type { Choice } from "@/lib/keep";
import { serverUrl } from "@/lib/request";

export const addressFor = (servers: Server[], c: Choice, from?: string) => (c.index === -2 ? c.own.trim().replace(/\/+$/, "") : serverUrl(servers[c.index] ?? servers[0], c.values, from));
export function ServerChoice({ servers, choice, set, from, practice }: { servers: Server[]; choice: Choice; set: (c: Partial<Choice>) => void; from?: string; practice?: boolean }) {
  const s = choice.index >= 0 ? (servers[choice.index] ?? servers[0]) : undefined;
  return (
    <div className="space-y-2.5">
      <label className="block text-sm font-medium">Server
        <select value={choice.index >= servers.length ? 0 : choice.index} onChange={(e) => set({ index: Number(e.target.value) })} className={`${field} mt-1.5 font-normal dark:[&>option]:bg-popover`}>
          {servers.map((x, i) => <option key={i} value={i}>{x.name ? `${x.name}: ` : ""}{serverUrl(x, choice.index === i ? choice.values : {}, from) || "/"}</option>)}
          {practice && <option value={-1}>Answer from the examples, and send nothing</option>}
          <option value={-2}>Another address…</option>
        </select>
      </label>
      {s?.note && <p className="text-sm text-muted-foreground">{s.note}</p>}
      {choice.index === -2 && <input type="url" aria-label="The address of the server" placeholder="http://localhost:3000" value={choice.own} onChange={(e) => set({ own: e.target.value })} className={field} />}
      {s && Object.entries(s.variables).map(([name, v]) => <label key={name} className="block text-sm"><span className="font-mono">{name}</span>{v.note && <span className="text-muted-foreground"> {v.note}</span>}
        {v.values?.length ? <select className={`${field} mt-1 dark:[&>option]:bg-popover`} value={choice.values[name] ?? v.default} onChange={(e) => set({ values: { ...choice.values, [name]: e.target.value } })}>{v.values.map((x) => <option key={x}>{x}</option>)}</select>
          : <input className={`${field} mt-1`} value={choice.values[name] ?? ""} placeholder={v.default} onChange={(e) => set({ values: { ...choice.values, [name]: e.target.value } })} />}</label>)}
    </div>
  );
}

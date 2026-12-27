import { describe, expect, it } from "vitest";
import { TEMPLATES } from "@/data/templates";
import { parse } from "@/domain/dsl/parse";
import { canFail, effectsOf, needsOf, weakest } from "@/domain/present/failure";

const needs = (text: string, notes = "") => needsOf(parse(text).diagram, notes);
const down = (text: string, off: string[], notes = "") => effectsOf(needs(text, notes), new Set(off));
/** Only the states, to compare all of them at once. */
const states = (text: string, off: string[], notes = "") => Object.fromEntries(Object.entries(down(text, off, notes).boxes).map(([id, e]) => [id, e.state]));

const SHOP = `customer "Customer" [icon: user, sends: 80/s]
group aws "AWS" [icon: cloud] {
  alb "Load balancer" [icon: aws-elb]
  api "API | ECS Fargate" [icon: aws-fargate, handles: 50/s, scale: 2-10]
  jobs "Orders | SQS" [icon: aws-sqs]
  workers "Workers | ECS" [icon: aws-ecs, handles: 30/s, scale: 2-20]
  db "Orders | Aurora" [icon: aws-aurora]
}
1. customer -> alb : HTTPS
2. alb -> api
3. api -> jobs : Order placed
4. jobs --> workers
5. workers -> db : Save`;

describe("what breaks when something is off", () => {
  it("leaves everything alone while nothing is off", () => {
    const { boxes, arrows } = down(SHOP, []);
    expect(new Set(Object.values(boxes).map((e) => e.state))).toEqual(new Set(["works"]));
    expect(new Set(Object.values(arrows).map((e) => e.state))).toEqual(new Set(["works"]));
  });
  it("stops what calls it, and what calls that", () => {
    expect(states(SHOP, ["api"])).toEqual({ customer: "stopped", alb: "stopped", api: "off", jobs: "idle", workers: "idle", db: "idle" });
    const { boxes } = down(SHOP, ["api"]);
    expect(boxes.customer.why).toBe("Needs Load balancer, which has stopped.");
    expect(boxes.alb.why).toBe("Needs API, which is off.");
    expect(boxes.api.why).toBe("Both copies are off. If only one of them fails, the other goes on.");
    expect(boxes.jobs.why).toBe("Runs, but nothing new comes from API.");
    expect(boxes.workers.why).toBe("Finishes what was waiting. Then nothing new comes.");
  });
  it("lets messages wait in a queue, so that what is before it goes on", () => {
    expect(states(SHOP, ["db"])).toEqual({ customer: "works", alb: "works", api: "works", jobs: "waiting", workers: "stopped", db: "off" });
    expect(down(SHOP, ["workers"]).boxes.jobs).toEqual({ state: "waiting", why: "Messages wait here for Workers." });
  });
  it("stops what cannot put its messages anywhere", () => {
    expect(states(SHOP, ["jobs"])).toMatchObject({ api: "stopped", customer: "stopped", workers: "idle" });
    expect(down(SHOP, ["jobs"]).boxes.api.why).toBe("Has nowhere to put its messages: Orders (SQS) is off.");
  });
  it("says what each arrow does", () => {
    const { arrows } = down(SHOP, ["api"]);
    expect(arrows[1]).toEqual({ state: "stopped", why: "Load balancer cannot reach API." });
    expect(arrows[2]).toEqual({ state: "idle", why: "Nothing comes from API." });
    expect(down(SHOP, ["workers"]).arrows[3]).toEqual({ state: "stopped", why: "Workers cannot read from Orders (SQS)." });
  });
  it("takes several at once, and never blames a box that is on", () => {
    expect(states(SHOP, ["api", "db"])).toEqual({ customer: "stopped", alb: "stopped", api: "off", jobs: "waiting", workers: "stopped", db: "off" });
    expect(down(`a "A"\nb "B"\nc "C"\na -> b\na -> c`, ["b", "c"]).boxes.a.why).toBe("Needs B and C, which do not answer.");
  });

  it("is only slower without a cache or a replica", () => {
    const text = `web "Server"\ncache "Cache" [icon: redis]\ndb "Orders" [icon: postgres]\nread "Read replica" [icon: postgres]\nweb -> cache\nweb -> db\nweb -> read\ndb -> read`;
    expect(states(text, ["cache"])).toEqual({ web: "degraded", cache: "off", db: "works", read: "works" });
    expect(down(text, ["cache"]).boxes.web.why).toBe("Goes on without Cache, but slower.");
    expect(states(text, ["read"])).toMatchObject({ web: "degraded", db: "works" });
    expect(down(text, ["db"]).boxes.web).toEqual({ state: "degraded", why: "Orders is off. Read replica can still answer." });
    expect(states(text, ["db", "read"]).web).toBe("stopped");
  });
  it("answers from a cache while what is behind it is off, and goes past a cache that is off", () => {
    const text = `api "API"\ncache "Cache"\ndb "DB"\napi -> cache -> db`;
    expect(states(text, ["db"])).toEqual({ api: "degraded", cache: "degraded", db: "off" });
    expect(down(text, ["db"]).boxes.cache.why).toBe("DB is off. It still gives out what it has stored.");
    expect(states(text, ["cache"])).toEqual({ api: "degraded", cache: "off", db: "works" });
    expect(states(`u "Users"\ncdn "CDN" [icon: aws-cloudfront]\nweb "Server"\nu -> cdn -> web`, ["web"])).toEqual({ u: "degraded", cdn: "degraded", web: "off" });
    expect(states(`u "Users"\ncdn "CDN" [icon: aws-cloudfront]\nweb "Server"\nu -> cdn -> web`, ["cdn"]).u).toBe("stopped");
  });

  it("goes on with the copies that are left behind a load balancer", () => {
    const text = `u "Users"\nlb "Load balancer"\na "API 1"\nb "API 2"\ndb "DB"\nu -> lb\nlb -> a\nlb -> b\na -> db\nb -> db`;
    expect(states(text, ["a"])).toEqual({ u: "works", lb: "works", a: "off", b: "works", db: "works" });
    expect(down(text, ["a"]).boxes.lb.why).toBe("API 2 takes over for API 1.");
    expect(states(text, ["a", "b"])).toEqual({ u: "stopped", lb: "stopped", a: "off", b: "off", db: "idle" });
    expect(states(text, ["db"]).u).toBe("stopped");
  });
  it("loses only a part when a load balancer leads to different things", () => {
    const text = `lb "ALB" [icon: aws-elb]\na "Shop"\nb "Blog"\nlb -> a\nlb -> b`;
    expect(down(text, ["b"]).boxes.lb).toEqual({ state: "degraded", why: "What goes to Blog fails. Shop can still be reached." });
  });
  it("lets another worker read the same queue", () => {
    const text = `q "Jobs" [icon: aws-sqs]\na "Worker 1"\nb "Worker 2"\nmail "Mailer"\nq --> a\nq --> b\nq --> mail`;
    expect(down(text, ["a"]).boxes.q).toEqual({ state: "works", why: "Worker 2 reads what Worker 1 would have read." });
    expect(down(text, ["mail"]).boxes.q).toEqual({ state: "waiting", why: "Messages for Mailer wait here. Worker 1 and Worker 2 can still read." });
  });
  it("reads how many copies there are", () => {
    const copies = (label: string) => needs(`a "${label}"\na -> b`).boxes[0].copies;
    expect([copies("API x3"), copies("API | 4 copies"), copies("API"), copies("Lock | SET NX EX 86400"), copies("Box 2")]).toEqual([3, 4, 1, 1, 1]);
  });

  it("stops users and gateways only for the part that is off", () => {
    const text = `app "Web app" [icon: nextjs]\ngw "API gateway"\norders "Orders"\nstock "Stock"\nstatic "Files" [icon: aws-s3]\nu "Users"\nu -> app -> gw\nu -> static\ngw -> orders\ngw -> stock`;
    expect(states(text, ["stock"])).toEqual({ app: "degraded", gw: "degraded", orders: "works", stock: "off", static: "works", u: "degraded" });
    expect(down(text, ["gw"]).boxes.u).toEqual({ state: "degraded", why: "What goes to Web app fails. Files can still be reached." });
    expect(states(text, ["orders", "stock"]).gw).toBe("stopped");
  });
  it("does not let a gateway go on without its database", () => {
    expect(states(`gw "Gateway"\ndb "DB"\na "A"\ngw -> db\ngw -> a`, ["db"]).gw).toBe("stopped");
  });
  it("lets the other answers to a question go on", () => {
    const text = `in "Events" [icon: kafka]\nask "Allowed?" [shape: diamond]\nsend "Send"\nskip "Skipped" [icon: aws-dynamodb]\nin -> ask\nask -> send : yes\nask --> skip : no`;
    expect(states(text, ["skip"])).toEqual({ in: "works", ask: "degraded", send: "works", skip: "off" });
    expect(states(text, ["skip", "send"])).toMatchObject({ in: "waiting", ask: "stopped" });
  });
  it("takes a box about users that is not one for a service", () => {
    expect(states(`a "Orders API"\nc "Devices of a person" [icon: key]\na -> c`, ["c"]).a).toBe("stopped");
  });
  it("takes percentages as different ways", () => {
    expect(states(`r "Split"\na "Old"\nb "New"\nr -> a : 90%\nr -> b : 10%`, ["b"]).r).toBe("degraded");
  });

  it("does not need what a dashed arrow leads to, or what only watches", () => {
    const text = `api "API"\nmail "Mailer"\nlogs "Logs" [icon: aws-cloudwatch]\napi --> mail\napi -> logs`;
    expect(down(text, ["mail", "logs"]).boxes.api).toEqual({ state: "works", why: "Goes on without Mailer and Logs." });
    expect(states(`p "Prometheus"\napi "API"\np -> api`, ["api"]).p).toBe("works");
  });
  it("misses messages where a dashed arrow leads to a queue", () => {
    const text = `api "API"\ndb "DB"\nq "Queue"\napi -> db\napi --> q`;
    expect(down(text, ["q"]).boxes.api).toEqual({ state: "degraded", why: "Goes on, but cannot put messages into Queue." });
    expect(states(`api "API"\nq "Queue"\napi --> q`, ["q"]).api).toBe("stopped");
  });
  it("follows a worker that polls, whatever way the arrow points", () => {
    expect(states(`api "API"\nq "Queue"\nw "Worker"\napi -> q\nw -> q : polls`, ["w"])).toEqual({ api: "works", q: "waiting", w: "off" });
    expect(states(`api "API"\nq "Queue"\nw "Worker"\napi -> q\nw -> q : polls`, ["q"]).w).toBe("idle");
  });
  it("does not let a database stop for what it feeds", () => {
    expect(states(`db "DB"\nx "Export"\ndb -> x`, ["x"]).db).toBe("works");
  });
  it("tells people what does not arrive any more", () => {
    const text = `a "Sender"\nm "Provider"\np "People" [icon: users]\nw "WebSocket server"\na -> m\nm -> p\nw -> p`;
    expect(down(text, ["m"]).boxes.p).toEqual({ state: "degraded", why: "Gets nothing from Provider." });
    expect(states(text, ["m", "w"]).p).toBe("stopped");
    // Nobody at the other end does not stop who sends.
    expect(states(text, ["p"])).toMatchObject({ a: "works", m: "works", w: "works" });
  });
  it("does not take an answer for a call", () => {
    expect(states(`b "Browser"\napi "API"\nb -> api\napi --> b : 200`, ["b"]).api).toBe("idle");
    expect(states(`x "One"\ny "Two"\nx -> y\ny --> x : done`, ["x"]).y).toBe("idle");
  });

  it("ends where arrows go in a circle", () => {
    expect(states(`a "A"\nb "B"\nc "C"\na -> b -> c -> a`, ["c"])).toEqual({ a: "stopped", b: "stopped", c: "off" });
    expect(states(`a "A"\nb "B"\na <-> b`, ["b"])).toEqual({ a: "stopped", b: "off" });
  });
  it("goes into groups and out of them", () => {
    const text = `u "Users"\ngroup app "App" {\n  one "One"\n  two "Two"\n  db "DB"\n  one -> db\n}\nlog "Mailer"\nu -> app\napp -> log`;
    expect(needs(text).inside.get("app")).toEqual(["one", "two", "db"]);
    expect(states(text, ["one"])).toMatchObject({ u: "degraded", two: "works", log: "works" });
    expect(states(text, ["one", "two", "db"])).toMatchObject({ u: "stopped", log: "idle" });
    // The database in it does not call the mailer.
    expect(states(text, ["log"])).toMatchObject({ one: "stopped", two: "stopped", db: "idle", u: "stopped" });
    expect(down(text, ["one"]).arrows[1].state).toBe("degraded");
    expect(states(`a "A"\ngroup g "Empty" {\n}\na -> g`, ["g"])).toEqual({ a: "stopped", g: "off" });
  });

  it("believes the author", () => {
    const text = `api "API"\nlimits "Limits" [icon: redis]\npay "Payments"\napi -> limits\napi -> pay`;
    const notes = "@down limits: stops. nobody may send without a limit.\n<!-- @down Payments: Slower. Orders are kept and paid later. -->\n@down nobody: stops.";
    expect(states(text, ["limits"]).api).toBe("degraded");
    expect(states(text, ["limits"], notes).api).toBe("stopped");
    expect(states(text, ["pay"]).api).toBe("stopped");
    const { boxes } = down(text, ["pay"], notes);
    expect(boxes.api).toEqual({ state: "degraded", why: "Goes on without Payments, but slower." });
    expect(boxes.pay.why).toBe("Orders are kept and paid later.");
    expect(down(text, ["pay"], "@down pay: works").boxes.api).toEqual({ state: "works", why: "Goes on without Payments." });
    // Only words, and what follows from the arrows stays.
    expect(down(text, ["pay"], "@down pay: The bank is not asked.").boxes).toMatchObject({ api: { state: "stopped" }, pay: { why: "The bank is not asked." } });
  });

  it("is only for diagrams that say who calls whom", () => {
    expect(canFail(needs("a -> b"))).toBe(true);
    expect(canFail(needs(`a "A"`))).toBe(false);
    for (const kind of ["erd", "sequence", "flowchart"]) expect(canFail(needs(`diagram ${kind}\na -> b`))).toBe(false);
  });
  it("knows what the most depends on", () => {
    expect(weakest(needs(SHOP)).map((b) => [b.label, b.hurt])).toEqual([["Orders (SQS)", 3], ["API", 2], ["Orders (Aurora)", 2], ["Load balancer", 1], ["Workers", 1]]);
  });
  it("gives every box and arrow of every template a state and a sentence", () => {
    for (const t of TEMPLATES) {
      const { diagram } = parse(t.source);
      const n = needsOf(diagram);
      for (const { id } of n.boxes) {
        const { boxes, arrows } = effectsOf(n, new Set([id]));
        expect(Object.keys(boxes)).toHaveLength(n.boxes.length);
        expect(Object.keys(arrows)).toHaveLength(diagram.edges.length);
        for (const e of [...Object.values(boxes), ...Object.values(arrows)]) expect(e.why).toMatch(/^\S.*\.$/);
      }
    }
  });
});

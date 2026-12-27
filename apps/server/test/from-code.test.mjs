import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { canvasOf } from "../../web/src/lib/canvas.ts";
import { targetsIn } from "../../web/src/lib/from-code/connections.ts";
import { MOST_BOXES } from "../../web/src/lib/from-code/graph.ts";
import { readHcl, settingsIn } from "../../web/src/lib/from-code/hcl.ts";
import { fromCode, LARGEST } from "../../web/src/lib/from-code/index.ts";
import { iconFor } from "../../web/src/lib/from-code/terraform-types.ts";

/** The files hold `<CANARY_…>` where a password would be. A word that looks like one is put there only now, so that no tool finds secrets in this repository. */
const file = (name) => ({ name, text: readFileSync(new URL(`./from-code/${name}`, import.meta.url), "utf8").replace(/<CANARY_(\w+)>/g, (_, of) => `${of[0]}-S3cret-Canary-${of.length}`) });
const paste = (text, name = "Pasted text") => ({ name, text });

/** md2arch's own parser, from its repository, where that is checked out. */
const ARCH = new URL("../../../products/arch/src/", import.meta.url);
const real = existsSync(new URL("domain/dsl/parse.ts", ARCH))
  ? await (async () => {
      const { build } = await import("esbuild");
      const out = await build({ entryPoints: [new URL("domain/dsl/parse.ts", ARCH).pathname], bundle: true, write: false, format: "esm" });
      const { parse } = await import(`data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString("base64")}`);
      const icons = new Set(Object.keys(JSON.parse(readFileSync(new URL("data/cloud-icons.generated.json", ARCH), "utf8"))));
      const registry = readFileSync(new URL("domain/icons/registry.ts", ARCH), "utf8");
      for (const [, body] of registry.matchAll(/export const (?:GENERIC|BRANDS)[^{]*\{([^}]*)\}/g)) for (const [, name] of body.matchAll(/(\w+):/g)) icons.add(name);
      return { parse, icons };
    })()
  : null;

/** Reads a page as md2arch does. Every line has to be understood. */
async function drawn(...files) {
  const { files: checked, page } = await fromCode(files);
  if (!page) return { checked, page, boxes: {}, arrows: [], groups: {} };
  const parts = canvasOf({ text: page, app: "docs", path: "page.md" }).topics.flatMap((t) => t.parts);
  const boxes = {}, groups = {}, arrows = [];
  for (const [, source] of page.matchAll(/```md2arch\n([\s\S]*?)\n```/g)) {
    const stack = [];
    const name = Object.create(null);
    for (const line of source.split("\n").map((l) => l.trim())) {
      if (!line || line === "direction right") continue;
      if (line === "}") { stack.pop(); continue; }
      const box = /^(group )?(\w+) "([^"]+)" \[icon: ([\w-]+)\]( \{)?$/.exec(line);
      if (box) {
        const [, group, id, label, icon] = box;
        assert.ok(!name[id], `${id} is there twice`);
        name[id] = label.split(" | ")[0];
        (group ? groups : boxes)[label] = { icon, in: stack.at(-1) };
        if (group) stack.push(label);
        continue;
      }
      const arrow = /^(\w+) (-->|->) (\w+)(?: : ([^"#[\]]+))?$/.exec(line);
      assert.ok(arrow && name[arrow[1]] && name[arrow[3]], `md2arch cannot read: ${line}`);
      arrows.push(`${name[arrow[1]]} ${arrow[2]} ${name[arrow[3]]}${arrow[4] ? `: ${arrow[4]}` : ""}`);
    }
    if (real) {
      const { diagram, problems } = real.parse(source);
      assert.deepEqual(problems, []);
      assert.equal(diagram.nodes.length + diagram.groups.length, Object.keys(name).length);
      for (const n of [...diagram.nodes, ...diagram.groups]) assert.ok(!n.icon || real.icons.has(n.icon), `no icon ${n.icon}`);
    }
  }
  assert.ok(parts.some((p) => p.kind === "diagram"));
  return { checked, page, boxes, groups, arrows };
}

test("Docker Compose: services, what they talk to, open ports and networks", async () => {
  const d = await drawn(file("shop.compose.yml"));
  assert.deepEqual(d.checked, [{ name: "shop.compose.yml", is: "Docker Compose" }]);
  assert.match(d.page, /^# online-shop$/m);
  assert.deepEqual(d.arrows.sort(), [
    "Outside -> mail: localhost:8025", "Outside -> proxy: 80, 443, localhost:8080", "api -> cache: Redis", "api -> db: PostgreSQL", "api -> mail", "api -> migrate: waits for it", "api -> queue: AMQP",
    "migrate -> db: PostgreSQL", "proxy -> api", "proxy -> web", "web -> api: HTTP", "worker -> db: PostgreSQL", "worker -> mail", "worker -> queue: AMQP",
  ]);
  assert.equal(d.boxes["db | postgres:16-alpine"].in, "back network");
  assert.equal(d.boxes["api | built from source"].in, undefined);
  assert.ok(d.boxes["worker | built from source, 3 copies"]);
  assert.match(d.page, /^@note: Settings from env files are not read, so arrows of api can be missing\.$/m);
});

test("Docker Compose: links, aliases, several files and names that mean something in a diagram", async () => {
  const a = paste("services:\n  title:\n    image: nginx\n    links: ['group:db']\n  group:\n    image: postgres\n    container_name: pg-main\n", "a.yml");
  const b = paste("services:\n  title:\n    environment: [DB_URL=postgres://pg-main/x]\n  '3d <b>|\"x\" ```':\n    environment: { NAME: group, UPSTREAM: 'title' }\n", "b.yml");
  const d = await drawn(a, b);
  assert.deepEqual(d.arrows, ["title -> group: PostgreSQL", "3d b x -> title"]);
  assert.doesNotMatch(d.page, /<b>/);
});

test("Kubernetes: from the Ingress to the workloads, by selectors, settings and namespaces", async () => {
  const d = await drawn(file("shop.k8s.yaml"));
  assert.deepEqual(d.checked, [{ name: "shop.k8s.yaml", is: "Kubernetes" }]);
  assert.deepEqual(d.arrows.sort(), [
    "Outside -> shop: shop.example.com", "api -> api", "api -> db: PostgreSQL", "db -> db", "nightly-report -> db", "shop -> api: /api", "shop -> web", "web -> api: HTTP", "web -> web",
  ]);
  assert.ok(Object.entries(d.boxes).every(([name, b]) => b.in === (name.startsWith("Outside") ? undefined : "shop namespace")));
  assert.match(d.page, /^@note: api runs 2 to 10 copies/m);
  assert.match(d.page, /1 ConfigMap and 1 Secret/);
});

test("Kubernetes: a Service of another namespace, a list, and a load balancer", async () => {
  const pod = (name, ns, env = "") => `- { apiVersion: apps/v1, kind: Deployment, metadata: { name: ${name}, namespace: ${ns} }, spec: { template: { metadata: { labels: { app: ${name} } }, spec: { containers: [{ name: a, image: ${name}, env: [${env}] }] } } } }`;
  const service = (name, ns, type) => `- { apiVersion: v1, kind: Service, metadata: { name: ${name}-svc, namespace: ${ns} }, spec: { type: ${type}, selector: { app: ${name} }, ports: [{ port: 443 }] } }`;
  const d = await drawn(paste(["apiVersion: v1", "kind: List", "items:", pod("shop", "web", "{ name: PAY, value: 'pay-svc.money:443' }"), pod("pay", "money"), service("pay", "money", "ClusterIP"), service("shop", "web", "LoadBalancer")].join("\n")));
  assert.deepEqual(d.arrows, ["Outside -> shop-svc: port 443", "pay-svc -> pay", "shop-svc -> shop", "shop -> pay-svc: HTTPS"]);
  assert.deepEqual(Object.keys(d.groups).sort(), ["money namespace", "web namespace"]);
});

test("Terraform on AWS: references, target groups, rights and networks", async () => {
  const d = await drawn(file("aws.app.tf"), file("aws.network.tf"));
  assert.deepEqual(d.arrows.sort(), [
    "Outside -> web", "alerts -> failed", "api -> api: image", "api -> jobs", "api -> main", "jobs -> failed: dead letters", "web -> api", "worker --> invoices: may use", "worker -> api: image", "worker -> jobs",
  ]);
  assert.equal(d.boxes["web | Load balancer"].in, "public subnet");
  assert.equal(d.boxes["api | ECS service | Fargate, 2 copies"].in, "private subnet");
  assert.equal(d.groups["private subnet"].in, "main VPC");
  assert.equal(d.boxes["alerts | Module"].icon, "aws-sns");
  assert.match(d.page, /^@note: api runs 2 to 10 copies\.$/m);
  assert.match(d.page, /\d+ supporting resources: 3 aws_iam_role/);
});

test("Terraform on Google Cloud: load balancer, Pub/Sub and rights", async () => {
  const d = await drawn(file("gcp.tf"));
  assert.deepEqual(d.arrows.sort(), ["Outside -> web", "api --> receipts: may use", "api -> cache", "api -> images: image", "api -> main", "api -> orders", "orders -> worker: push", "web -> api"]);
  assert.equal(d.boxes["main | Cloud SQL | postgres_16"].in, "main network");
});

test("Terraform on Azure, and a module for the network", async () => {
  const d = await drawn(paste(`
module "vpc" { source = "terraform-aws-modules/vpc/aws" }
resource "aws_instance" "app" { subnet_id = module.vpc.private_subnets[0] }
resource "azurerm_resource_group" "shop" {}
resource "azurerm_service_plan" "plan" { resource_group_name = azurerm_resource_group.shop.name }
resource "azurerm_linux_web_app" "web" {
  resource_group_name = azurerm_resource_group.shop.name
  service_plan_id     = azurerm_service_plan.plan.id
  app_settings        = { "DB" = azurerm_mssql_database.shop.id }
  identity { type = "SystemAssigned" }
}
resource "azurerm_mssql_server" "sql" { resource_group_name = azurerm_resource_group.shop.name }
resource "azurerm_mssql_database" "shop" { server_id = azurerm_mssql_server.sql.id }
resource "azurerm_storage_account" "files" { resource_group_name = azurerm_resource_group.shop.name }
resource "azurerm_role_assignment" "files" {
  scope        = azurerm_storage_account.files.id
  principal_id = azurerm_linux_web_app.web.identity[0].principal_id
}`));
  assert.deepEqual(d.arrows, ["web -> sql", "web --> files: may use"]);
  assert.equal(d.boxes["app | EC2 instance"].in, "vpc module");
  assert.ok(Object.entries(d.boxes).filter(([n]) => !n.startsWith("app")).every(([, b]) => b.in === "shop resource group"));
});

test("no value from the files gets into the page, or into a message about them", async () => {
  const all = ["shop.compose.yml", "shop.k8s.yaml", "aws.app.tf", "aws.network.tf", "gcp.tf", "broken.compose.yml", "broken.tf"].map(file);
  assert.ok(all.every((f) => f.name === "gcp.tf" || /canary/i.test(f.text)));
  const { files, page } = await fromCode(all);
  assert.equal(files.filter((f) => f.is).length, 5);
  assert.doesNotMatch(JSON.stringify([files, page]), /canary|sk_live|guest|:\/\/|password/i);
  // Only the host and the kind are taken, wherever the password stands.
  const known = (h) => h === "db";
  for (const value of ["postgres://u:p@ss@db:5432/x", "jdbc:postgresql://db/x?password=y", "${URL:-postgres://u:${PW}@db/x}", "u:pw@tcp(db:5432)/x"]) assert.deepEqual(targetsIn("X", value, known), [{ host: "db", label: "PostgreSQL" }], value);
  assert.deepEqual(targetsIn("X", "Server=db;Password=y", known), [{ host: "db", label: undefined }]);
  assert.deepEqual(targetsIn("PASSWORD", "db", known), []);
  assert.deepEqual(targetsIn("DB_HOST", "db", known), [{ host: "db", label: undefined }]);
  for (const name of [".env", "prod.tfvars", "terraform.tfstate"]) assert.match((await fromCode([paste("a = 1", name)])).files[0].wrong, /hold secrets/);
  // An address with a token, as the source of an image or a module.
  const odd = await fromCode([paste('module "a" { source = "git::https://x:tok-1@example.com/a.git" }\nresource "aws_db_instance" "d" {\n engine = "pw ${var.x} tok-2"\n}'), paste("services: { a: { image: 'https://x:tok-3@example.com/a', build: 'https://x:tok-4@example.com/a.git' } }")]);
  assert.doesNotMatch(odd.page, /tok-/);
});

test("a broken file says where, and the others are still drawn", async () => {
  const d = await drawn(file("broken.compose.yml"), file("broken.tf"), file("gcp.tf"));
  assert.match(d.checked[0].wrong, /^Line \d: /);
  assert.equal(d.checked[1].wrong, "Line 5: a quote is not closed.");
  assert.equal(d.checked[2].is, "Terraform");
  const wrong = async (text, name) => (await fromCode([paste(text, name)])).files[0].wrong;
  assert.equal(await wrong('resource "a" "b" {\n  x = [1,\n', "a.tf"), "Line 2: this [ is not closed.");
  assert.equal(await wrong('resource "a" "b" {\n  x = 1\n', "a.tf"), "Line 1: this { is not closed.");
  assert.match(await wrong("a:\n\t- b", "a.yml"), /^Line 2: a tab/);
  assert.match(await wrong("name: {{ .Values.name }}", "a.yml"), /Helm template/);
  assert.match(await wrong("hello there"), /not a Docker Compose file/);
  assert.match(await wrong("AWSTemplateFormatVersion: x\nResources: {}"), /CloudFormation/);
  assert.match(await wrong(" "), /empty/);
});

test("files made to do harm end quickly", async () => {
  const bomb = `a0: &a0 [x,x,x,x,x,x,x,x,x]\n${Array.from({ length: 12 }, (_, i) => `a${i + 1}: &a${i + 1} [${Array(9).fill(`*a${i}`).join(",")}]`).join("\n")}\nservices: { a: { environment: *a12 } }`;
  const start = Date.now();
  const { files } = await fromCode([paste(bomb), paste("[".repeat(100_000)), paste(`resource "a" "b" {\n x = ${'"${'.repeat(5000)}`, "a.tf"), paste("x".repeat(LARGEST + 1)), paste(`resource "a" "b" { x = "${"a-".repeat(100_000)}" }`, "b.tf")]);
  assert.match(files[0].wrong, /aliases/);
  assert.match(files[1].wrong, /./);
  assert.match(files[2].wrong, /nested too deeply/);
  assert.match(files[3].wrong, /too large/);
  assert.ok(Date.now() - start < 5000);
  // Names that every object has.
  await drawn(paste("services: { constructor: { depends_on: [toString, __proto__] }, __proto__: { image: a }, toString: {} }"), paste("apiVersion: v1\nkind: constructor\nmetadata: { name: x }"), paste('resource "constructor" "x" {}', "a.tf"));
});

test("a large system stays readable, and says what is not drawn", async () => {
  const services = Array.from({ length: 60 }, (_, i) => `  svc-${i}:\n    image: acme/svc-${i}\n    environment: { URL: 'http://svc-${(i * 7 + 1) % 60}:80', DB_HOST: ${i % 3 ? "db" : "cache"} }`);
  const big = await drawn(paste(`services:\n  db: { image: postgres }\n  cache: { image: redis }\n${services.join("\n")}\n  edge: { image: nginx, ports: ['80:80'], depends_on: [svc-1] }`));
  assert.ok(Object.keys(big.boxes).length <= MOST_BOXES);
  assert.ok(big.boxes["db | postgres"] && big.boxes["Outside | Published ports"]);
  assert.ok(big.arrows.includes("Outside -> edge: 80"));
  assert.match(big.page, /### Not in the drawing\n\n[\s\S]*\d+ boxes with the fewest arrows/);
  // Alike things become one box before anything is left out.
  const alike = await drawn(paste(`resource "aws_sns_topic" "t" {}\n${Array.from({ length: 40 }, (_, i) => `resource "aws_sqs_queue" "q${i}" {}\nresource "aws_sns_topic_subscription" "s${i}" {\n  topic_arn = aws_sns_topic.t.arn\n  endpoint = aws_sqs_queue.q${i}.arn\n}`).join("\n")}`));
  assert.equal(Object.keys(alike.boxes).length, 2);
  assert.match(alike.page, /"40 × SQS queue \| q0, q1, q2 and 37 more"/);
  assert.match(alike.page, /Drawn as one box, to keep the drawing readable: 40 boxes of the kind SQS queue/);
});

test("the reader for Terraform's language", () => {
  const [block] = readHcl('resource "a" "b" { // one\n  x = "q } ${f("}", a.c)} $${no}" # two }\n  y = <<-EOT\n    } ${a.d}\n  EOT\n  z = { "k" = [for v in w : v.id if v != ""] }\n  in { y = 1 }\n}\n/* } */');
  assert.deepEqual([block.type, block.labels, block.blocks.length], ["resource", ["a", "b"], 1]);
  const code = settingsIn(block).map((e) => e.code);
  assert.match(code[0], /f\(, a\.c\)/);
  assert.match(code[1], /a\.d/);
  assert.match(code[2], /v\.id/);
  assert.equal(settingsIn(block, ["y"]).length, 2);
  assert.equal(iconFor("some_new_thing"), "terraform");
});

/**
 * Finds which of the known hosts a setting names, such as `db` in `postgres://app:secret@db:5432/shop`. Only the host's
 * name and the kind of connection come out of here. The value itself is dropped, because it may hold a password.
 */
export interface Target { host: string; label?: string }

const SCHEMES: Record<string, string> = {
  postgres: "PostgreSQL", postgresql: "PostgreSQL", mysql: "MySQL", mysql2: "MySQL", mariadb: "MySQL", mongodb: "MongoDB", "mongodb+srv": "MongoDB",
  redis: "Redis", rediss: "Redis", valkey: "Redis", amqp: "AMQP", amqps: "AMQP", kafka: "Kafka", nats: "NATS", http: "HTTP", https: "HTTPS",
  ws: "WebSocket", wss: "WebSocket", grpc: "gRPC", smtp: "SMTP", smtps: "SMTP", mqtt: "MQTT", tcp: "TCP", clickhouse: "ClickHouse",
  sqlserver: "SQL Server", mssql: "SQL Server", elasticsearch: "HTTP", s3: "S3", ldap: "LDAP", ldaps: "LDAP",
};
/** Ports that belong to one kind of server. */
const PORTS: Record<string, string> = {
  5432: "PostgreSQL", 3306: "MySQL", 27017: "MongoDB", 6379: "Redis", 5672: "AMQP", 9092: "Kafka", 4222: "NATS", 80: "HTTP", 443: "HTTPS", 25: "SMTP", 587: "SMTP",
  1025: "SMTP", 1433: "SQL Server", 9200: "HTTP", 1883: "MQTT", 11211: "Memcached", 4317: "OTLP", 4318: "OTLP", 2181: "ZooKeeper",
};
const HOST = String.raw`[A-Za-z0-9](?:[\w.-]*[A-Za-z0-9])?`;
/** `scheme://user:password@host:port`. A password may hold an `@`, so the last one counts. */
const ADDRESS = new RegExp(String.raw`([a-z][a-z0-9+]*):\/\/(?:[^\s/"']*@)?(${HOST})(?::(\d{1,5}))?`, "gi");
/** Also the other hosts of an address: `mongodb://a:27017,b:27017`. */
const WITH_PORT = new RegExp(String.raw`(?<![\w.@:/-])(${HOST}):(\d{1,5})(?![\w.-])`, "g");
/** `Server=db;Database=shop`. */
const NAMED = new RegExp(String.raw`(?:^|[;\s])(?:host|server|data source|address|endpoint)\s*=\s*(?:tcp:)?(${HOST})`, "gi");
/** A setting with such a name holds a host, not just a word that is the same. */
const HOST_KEY = /(^|[_.-])(HOST(NAME)?S?|URLS?|URI|ADDR(ESS)?(ES)?|SERVERS?|ENDPOINTS?|BROKERS?|UPSTREAMS?|NODES?|DSN|SERVICE)$/i;
/** Longer than any address, such as a certificate or a whole file. */
const LONGEST = 4000;

export function targetsIn(key: string, value: unknown, known: (host: string) => boolean): Target[] {
  if (typeof value !== "string" || !value || value.length > LONGEST) return [];
  const found = new Map<string, Target>();
  const add = (host: string, label?: string) => {
    const name = host.toLowerCase();
    if (!known(name)) return;
    const old = found.get(name);
    if (!old) found.set(name, { host: name, label });
    else old.label ??= label;
  };
  let scheme: string | undefined;
  for (const [, s, host, port] of value.matchAll(ADDRESS)) {
    scheme = Object.hasOwn(SCHEMES, s.toLowerCase()) ? SCHEMES[s.toLowerCase()] : port ? PORTS[port] : undefined;
    add(host, scheme);
  }
  for (const [, host, port] of value.matchAll(WITH_PORT)) add(host, scheme ?? PORTS[port]);
  for (const [, host] of value.matchAll(NAMED)) add(host);
  if (HOST_KEY.test(key)) for (const word of value.split(/[\s,;]+/)) if (/^[\w.-]+$/.test(word)) add(word);
  return [...found.values()];
}

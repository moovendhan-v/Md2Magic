import { clean } from "./graph.ts";

/** Names of md2arch's icons, by a word in the image or name of a container. The first that fits counts. */
const IMAGES: [RegExp, string][] = [
  [/exporter|prometheus|grafana|jaeger|zipkin|otel|opentelemetry|loki|datadog|fluent/, "services"],
  [/adminer|pgadmin|phpmyadmin|redis-?commander|mongo-express|kafka-ui|dashboard/, "web"],
  [/pgbouncer/, "postgres"], [/postg|timescale|pgvector|supabase\/postgres/, "postgres"], [/redis|valkey|keydb|dragonfly/, "redis"], [/mongo/, "mongodb"],
  [/mysql|mariadb|percona/, "mysql"], [/kafka|redpanda/, "kafka"], [/rabbitmq/, "rabbitmq"], [/elasticsearch|opensearch/, "elasticsearch"],
  [/nats|activemq|elasticmq|mosquitto|pulsar|beanstalk/, "queue"], [/minio|seaweed|azurite/, "storage"], [/memcached|clickhouse|cassandra|scylla|influx|neo4j|couch|cockroach|mssql|sqlserver|zookeeper|etcd|qdrant|weaviate|milvus/, "database"],
  [/nginx|openresty/, "nginx"], [/traefik|caddy|haproxy|envoy|kong|gateway|proxy/, "network"], [/vault/, "key"], [/keycloak|authentik|\bdex\b|oauth/, "lock"],
  [/mailhog|mailpit|maildev|postfix|smtp|mail/, "mail"], [/localstack/, "cloud"], [/ollama|vllm|openai|llm/, "ai"], [/supabase/, "supabase"],
];
/** Software that was written for this system: its language, or what its name says it does. */
const OWN: [RegExp, string][] = [
  [/worker|consumer|queue|job|cron|schedul|migrat|celery|sidekiq/, "workflow"], [/web|frontend|front|\bui\b|site|client|app$/, "web"], [/api|backend|server|service|graphql/, "server"],
  [/^node$|nodejs/, "nodejs"], [/python/, "python"], [/^golang|^go$/, "go"], [/openjdk|temurin|^java/, "java"], [/^rust$/, "rust"], [/next/, "nextjs"], [/django/, "django"],
];

/** `ghcr.io/acme/api:1.4` is `api:1.4`. Null for a name that is only made of variables. */
export function imageName(image: unknown): string | null {
  if (typeof image !== "string") return null;
  const whole = image.replace(/\$\{[^}]*\}|\$\w+/g, "").replace(/@sha256(:\w+)?$/, "");
  // Anything else than host, path and tag can be an address with a password.
  if (!/^[\w./:-]*$/.test(whole) || whole.includes("//")) return null;
  const last = whole.split("/").at(-1)!.replace(/[:.-]+$/, "");
  return /^[a-z0-9][\w.-]*(:[\w.-]{1,40})?$/i.test(last) ? clean(last, 40) : null;
}

export function iconOf(name: string, image: string | null, other = "docker"): string {
  const from = image?.split(":")[0].toLowerCase() ?? "";
  const own = name.toLowerCase();
  const find = (table: [RegExp, string][], text: string) => (text ? table.find(([like]) => like.test(text))?.[1] : undefined);
  return find(IMAGES, from) ?? find(OWN, own) ?? find(OWN, from) ?? (image ? undefined : find(IMAGES, own)) ?? other;
}

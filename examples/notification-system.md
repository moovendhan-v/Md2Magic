---
app: md2docs
---
# Notification system at scale

How one service sends push, SMS, email and in-app messages for a whole company: 500 million a day, without sending anything twice and without letting a sale delay a login code.

## What it has to do

- Any team sends a message with one API call. They do not talk to a provider themselves.
- Four channels: push, SMS, email, and the inbox inside the app.
- Every person decides what they get, on which channel, and when it is quiet.
- Login codes arrive within seconds, also while a campaign goes to millions of people.
- Nothing is lost when a server stops, and nobody gets the same message twice.
- Every message can be followed, from the request to the phone.

## How big it is

These are assumptions to plan with. Change them to yours, the steps stay the same.

| What | How it is worked out | Result |
| --- | --- | --- |
| Messages a day | 100 million people × 5 | 500 million |
| On average | 500 million ÷ 86,400 seconds | 5,800 a second |
| At the peak | 10 × the average | 58,000 a second |
| Push at the peak | 70% of 58,000 | 40,600 a second |
| Records a day | 500 million × 500 bytes | 250 GB |
| Kept for 30 days, 3 copies | 250 GB × 30 × 3 | 22.5 TB |
| Status events | about 3 for each message | 17,400 a second |

## The whole system

@summary: A request is checked and stored in a log first. Everything after that happens later, and each channel at its own speed.

```md2arch
direction right
group callers "Who sends" [icon: users] {
  product "Services | Orders, login, chat" [icon: services, sends: 5800/s]
  campaigns "Campaign tool | Marketing" [icon: desktop]
}
group ingest "Accept" [icon: aws-api-gateway, color: #3b82f6] {
  gateway "API gateway | Auth, limit per team" [icon: aws-api-gateway]
  api "Notification API | Validate, dedupe" [icon: aws-fargate, handles: 2000/s, scale: 30-60]
}
group log "Kafka, by priority" [icon: kafka, color: #8b5cf6] {
  critical "critical | Codes, security" [icon: kafka]
  normal "normal | Orders, chat" [icon: kafka]
  bulk "bulk | Campaigns" [icon: kafka]
}
group decide "Decide" [icon: function, color: #f59e0b] {
  router "Router | Preferences, quiet hours, template" [icon: aws-fargate, handles: 800/s, scale: 8-100]
  prefs "Preferences | Redis over DynamoDB" [icon: redis]
}
group send "Send, one pool for each channel" [icon: workflow, color: #16a34a] {
  ready "Ready to send | A queue per channel" [icon: queue]
  push "Push workers" [icon: mobile, handles: 500/s, scale: 8-96]
  sms "SMS workers" [icon: aws-sns, handles: 100/s, scale: 2-20]
  email "Email workers" [icon: aws-ses, handles: 200/s, scale: 4-40]
  inbox "In-app workers" [icon: server, handles: 1000/s, scale: 2-20]
}
providers "Providers | APNs, FCM, SMS, email" [icon: cloud]
people "People" [icon: users]
1. product -> gateway : HTTPS
campaigns -> gateway
2. gateway -> api
3a. api --> critical : 5%
3b. api --> normal : 65%
3c. api --> bulk : 30%
4. critical --> router
normal --> router
bulk --> router
5. router -> prefs : May I?
6. router -> ready
7a. ready --> push : 70%
7b. ready --> inbox : 20%
7c. ready --> email : 8%
7d. ready --> sms : 2%
8. push -> providers
sms -> providers
email -> providers
9. providers -> people
inbox -> people : WebSocket
```

@audio 1: A team calls one address, whatever the channel.
@audio 2: The gateway knows the team, and stops one that sends too much.
@audio 3: The message goes into a log, and the caller has its answer. Three logs, so that a campaign never stands in front of a login code.
@audio 4: The router reads the critical log first.
@audio 5: It asks what this person wants, and whether it is night there.
@audio 6: Then the message goes to the queue of its channel.
@audio 7: Each channel has its own workers, so a slow email provider does not hold up push.
@audio 8: The workers hand it to the provider.
@audio 9: And the provider brings it to the person.

The API has enough servers for the peak from the start, because nothing can wait in front of it. Everything behind the log may grow slowly: messages wait there, and none is turned away. Press **Live traffic**, then **Rush**, to see it.

## Accepting a message

The answer comes after about 20 milliseconds, once the message is safe in the log. Nothing here waits for a provider.

```md2arch
direction right
caller "Order service" [icon: services]
group pod "Notification API, one of many copies" [icon: aws-fargate, color: #3b82f6] {
  auth "1 Who is it? | mTLS or JWT to team_id" [icon: key]
  limit "2 Too much? | Token bucket for each team" [icon: shield]
  check "3 Is it valid? | Schema of the template" [icon: function]
  dedupe "4 Seen before? | SET key NX EX 86400" [icon: lock]
  produce "5 Write | acks=all, idempotent producer" [icon: kafka]
}
redis "Redis Cluster | Buckets and keys" [icon: redis]
registry "Template registry | Versions, in memory for 60 s" [icon: postgres]
kafka "notif.critical, normal, bulk | 3 replicas, 2 in sync" [icon: kafka]
dynamo "notifications | PENDING, TTL 30 days" [icon: aws-dynamodb]
1. caller -> auth : POST /v1/notifications
2. auth -> limit
limit -> redis : Lua script
3. limit -> check
check -> registry
4. check -> dedupe
dedupe -> redis
5. dedupe -> dynamo : Conditional put
6. dedupe -> produce
7. produce --> kafka : key = user_id
```

```http
POST /v1/notifications
Idempotency-Key: order-8812-shipped

{
  "user_id": "u_42",
  "template": "order_shipped@7",
  "priority": "normal",
  "channels": ["push", "email"],
  "data": { "order_id": "8812", "eta": "Tuesday" },
  "expires_at": "2027-01-04T18:00:00Z"
}

202 Accepted
{ "notification_id": "01JGY3...", "status": "PENDING" }
```

- **Why the key comes from the caller:** only the order service knows that its second call is a retry. With the same key it gets the same `notification_id` back.
- **Redis first, database last word:** Redis answers quickly, but may lose a key in a failover. The conditional put (`attribute_not_exists`) in DynamoDB cannot.
- **Stopped between the two writes:** a sweeper looks every minute for messages that are `PENDING` for more than 2 minutes, and writes them to Kafka again. The workers drop what they have already sent.
- **`expires_at`:** a login code that is ten minutes late helps nobody. Every step throws away what has expired.

## Topics and partitions

| Topic | For | Partitions | Read by |
| --- | --- | --- | --- |
| `notif.critical` | Codes, security | 24 | Its own routers |
| `notif.normal` | Orders, chat | 96 | Routers |
| `notif.bulk` | Campaigns | 96 | Routers, paced |
| `send.critical` | Codes, ready to send | 24 | Workers kept free for them |
| `send.push` | Ready to send | 96 | Push workers |
| `send.email` | Ready to send | 48 | Email workers |
| `send.sms` | Ready to send | 24 | SMS workers |

- **Key:** `user_id`. Messages to one person stay in order, and people spread evenly over the partitions.
- **How many:** a push worker has 50 requests open, each taking about 100 ms, so it sends 500 a second. 40,600 ÷ 500 is 82 workers. A partition has one reader at most, so 96 leaves room.
- **Why not one topic with a priority field:** Kafka reads in order. A login code behind 10 million campaign messages would wait for all of them. The same is true after the router, so codes have `send.critical`, with their own SMS and push workers.

## A campaign to 10 million people

One call must not become 10 million calls. The campaign is split first, and each part can be repeated alone.

```md2arch
direction right
marketing "Campaign tool" [icon: desktop]
api "Campaign API | One row: SCHEDULED" [icon: aws-fargate]
scheduler "Scheduler | Every minute, one leader" [icon: k8s-cronjob]
segment "Segment query | Who is in it" [icon: aws-athena]
files "Parts | 1,000 files of 10,000 ids" [icon: aws-s3]
queue "Part queue | Hidden for 5 min" [icon: aws-sqs]
expand "Expanders | 50 copies" [icon: aws-fargate]
marks "Progress | campaign_id, part, offset" [icon: aws-dynamodb]
pace "Pace | Tokens for each second" [icon: redis]
bulk "notif.bulk" [icon: kafka]
1. marketing -> api
2. api -> scheduler
3. scheduler -> segment
4. segment -> files
5. files --> queue : 1 message for each part
6. queue --> expand
7. expand -> pace : 500 tokens
8. expand --> bulk : 500 at a time
9. expand -> marks : Save offset
```

@audio 3: At the right minute, one scheduler starts the campaign.
@audio 4: The people are looked up once, and written into a thousand files.
@audio 6: Fifty workers take a file each.
@audio 7: Before each batch they ask for tokens, so the campaign never takes more than its share.
@audio 9: After each batch the place in the file is saved. A worker that stops is replaced, and the next one goes on from there.

- **The id is worked out, not random:** `hash(campaign_id, user_id)`. When a part runs twice, the second message has the same id and is dropped.
- **Pace:** 10 million at 10,000 a second takes about 17 minutes. That is on purpose: everyone who opens the app at once also hits your own servers.

## A million likes on one photo

In a social app one post can get a million likes in an hour. The author should read "Ana and 999,999 others", not a million messages.

@summary: Likes are counted together first. Only a few of them become a message.

```md2arch
direction right
like "Like service" [icon: services]
social "social.events | key = post_id" [icon: kafka]
combine "Combiner | Adds up 1 second in memory" [icon: aws-fargate]
count "Group | Count and last 3 people" [icon: redis]
ask "1st, 10th, 100th, 1,000th?" [shape: diamond]
inbox "inbox | One row for post and day" [icon: aws-dynamodb]
badge "Unread | Counter for each person" [icon: redis]
normal "notif.normal" [icon: kafka]
1. like --> social
2. social --> combine
3. combine -> count : HINCRBY 412
4. count -> ask
5a. count -> inbox : Upsert
5b. ask --> normal : yes
6. inbox -> badge : Only for a new row
```

@audio 2: All likes of one photo are read by the same worker.
@audio 3: It adds them up for a second, so four hundred likes become one write.
@audio 5: The inbox always shows the new number, but the phone rings only at the first, the tenth, the hundredth and the thousandth like.

- **One row, not a million:** the id of the row is `hash(user_id, "like", post_id, day)`. The next like updates it, with the new count and the last three names.
- **Taking a like back** lowers the count. When it reaches zero, the row is deleted.
- **The key is the post, not the author,** so that the likes of one photo meet in one worker. A post that is too much for one worker is split into `post_id#0` to `post_id#15`, and the 16 sums are added up in Redis.
- **The red number on the bell** is a counter: one more for a new row, zero when the list is opened. If Redis loses it, it is counted again from the rows after `last_seen_at`.

## An author with 100 million followers

Writing a row for each follower is right for almost everyone, and impossible for a few. So there are two ways, and the app does not notice.

```md2arch
direction right
author "New post" [icon: user]
big "More than 10,000 followers?" [shape: diamond]
graph "Follow graph | Pages of 1,000" [icon: aws-dynamodb]
fan "Fan-out workers" [icon: aws-fargate]
inbox "inbox | One row for each follower" [icon: aws-dynamodb]
outbox "outbox | One row for the post" [icon: aws-dynamodb, color: #f59e0b]
bell "Turned on the bell? | Like a campaign, paced" [icon: queue]
read "Inbox API | Merges both by time" [icon: aws-fargate]
cache "Big accounts I follow | 5 min" [icon: redis]
app "App" [icon: mobile]
1. author -> big
2a. big --> fan : no
fan -> graph
3a. fan -> inbox : Batch of 25
2b. big -> outbox : yes
3b. outbox --> bell
4. app -> read : GET /inbox
5. read -> inbox
read -> outbox
read -> cache
```

| | Write for each follower | Read when the app opens |
| --- | --- | --- |
| Work for one post with 500 followers | 500 rows | None before |
| Work for one post with 100 million | 100 million rows | 1 row |
| Opening the list | One query | One query, and one for each big account followed |
| Used for | Up to 10,000 followers | More than that |

Push goes only to followers who turned on the bell for this author. They are sent like a campaign, at the pace of `notif.bulk`.

## Deciding what to send

The router turns one message into none, one or several. It reads, decides, and writes to the queue of the channel.

```md2arch
direction right
in "notif.* | Batch of 500" [icon: kafka]
expired "Expired?" [shape: diamond]
opted "Wants this type?" [shape: diamond]
quiet "Quiet hours there?" [shape: diamond]
cap "More than 3 promotions today?" [shape: diamond]
render "Fill the template | Language, time zone, size" [icon: function]
out "send.* | By channel, codes apart" [icon: kafka]
drop "SKIPPED, with the reason" [icon: aws-dynamodb, color: #dc2626]
later "Delay store | Sorted set by send_at" [icon: redis, color: #f59e0b]
prefs "Preferences | Redis, then DynamoDB" [icon: redis]
1. in -> expired
2. expired -> opted : no
3. opted -> quiet : yes
4. quiet -> cap : no
5. cap -> render : no
6. render --> out
expired -> drop : yes
opted -> drop : no
quiet -> later : yes
cap -> drop : yes
opted -> prefs : MGET 500
later --> in : When it is time
```

- Critical messages skip quiet hours and the daily cap, never the opt-out that the law asks for.
- 500 people are looked up with one `MGET`, not 500 times. A changed preference deletes its key in Redis, and the entry lives 10 minutes at most.
- The offset is committed after the batch was written to `send.*`. If the router stops before that, the batch is read again and gives the same ids.

## Inside a push worker

@summary: This is where duplicates, slow providers and limits are dealt with.

```md2arch
direction right
topic "send.push | 96 partitions" [icon: kafka]
group worker "Push worker" [icon: mobile, color: #16a34a] {
  poll "Poll | 500 messages, paused when full" [icon: queue]
  tokens "Devices | All tokens of the person" [icon: key]
  claim "Claim | PENDING to SENDING, for each device" [icon: lock]
  bucket "Rate limit | Shared token bucket" [icon: function]
  breaker "Circuit breaker | Open at 50% errors in 10 s" [icon: shield]
  pool "HTTP/2 pool | 50 requests open" [icon: network]
  commit "Commit | Highest offset without a gap" [icon: file]
}
state "deliveries | Conditional update" [icon: aws-dynamodb]
devices "devices | By user_id" [icon: aws-dynamodb]
limits "Redis | fcm:project, apns:topic" [icon: redis]
apns "APNs" [icon: mobile]
fcm "FCM" [icon: firebase]
retry "retry.push.*" [icon: kafka, color: #f59e0b]
events "status.events" [icon: kafka]
1. topic --> poll
2. poll -> tokens
tokens -> devices
3. tokens -> claim
claim -> state
4. claim -> bucket
bucket -> limits
5. bucket -> breaker
6. breaker -> pool
7a. pool -> apns
7b. pool -> fcm
8a. pool --> events : SENT or FAILED
8b. pool --> retry : 429, 5xx, timeout
9. pool -> commit
```

| Answer | What it means | What the worker does |
| --- | --- | --- |
| 200 | Taken by the provider | `SENT`, saves the provider's id |
| 400 | Our message is wrong | `FAILED`, no retry, alert the team |
| 404 or 410 | The app is gone | Deletes the token, no retry |
| 429 | Too fast | Waits for `Retry-After`, slows the bucket |
| 500, 503 | The provider has trouble | Retry later, counts for the breaker |
| Timeout | Nobody knows | Retry with the same `collapse_key` |

- **Exactly once does not exist here.** After a timeout nobody can tell whether the phone got the message. We send again, with the same collapse key, so the phone replaces the first one instead of showing two.
- **Provider limits come first.** FCM starts with 600,000 messages a minute for each project, which is 10,000 a second. Our peak is above that, so ask for more early, and keep campaigns below what is left over.
- **A claim that is stuck:** `SENDING` holds for 60 seconds. After that another worker may take it. A failure that can be tried again puts it back to `PENDING`.

## Trying again

Waiting inside a worker would block its partition. A failed message moves to a topic that is read later.

```md2arch
direction right
worker "Channel worker" [icon: aws-fargate]
r1 "retry.30s" [icon: kafka, color: #f59e0b]
r2 "retry.5m" [icon: kafka, color: #f59e0b]
r3 "retry.1h" [icon: kafka, color: #f59e0b]
mover "Retry mover | Pauses until not_before" [icon: k8s-deployment]
main "send.*" [icon: kafka]
dlq "Dead letters | Kept 14 days" [icon: aws-sqs, color: #dc2626]
oncall "On-call | Look, fix, replay" [icon: user]
1. worker --> r1 : 1st failure
2. worker --> r2 : 2nd
3. worker --> r3 : 3rd
4. worker --> dlq : 4th, or 400
r1 --> mover
r2 --> mover
r3 --> mover
mover --> main
main --> worker
5. dlq -> oncall
oncall --> main : Replay
```

- The wait has some chance in it (30 s ± 20%), or everything that failed together comes back together.
- Codes do not use this path. They try a second provider after 5 seconds, and are thrown away after 2 minutes.
- When the breaker for one SMS provider opens, new messages go to the other one. Every 30 seconds one message tests whether the first is back.

## A login code, second by second

```md2arch
diagram sequence
app "App" [icon: mobile]
login "Login service" [icon: key]
api "Notification API" [icon: aws-fargate]
kafka "critical" [icon: kafka]
sms "SMS worker" [icon: aws-sns]
a "Provider A" [icon: cloud]
b "Provider B" [icon: cloud]
app -> login : Send me a code
login -> api : priority critical, expires in 2 min
api -> kafka : Write, acks=all
api -> login : 202 after 20 ms
kafka -> sms : Read within 50 ms
sms -> a : Send
a -> sms : No answer after 5 s
sms -> b : Same message, provider B
b -> sms : Accepted
b -> app : Code 4 1 9 2 0 7
```

## Messages inside the app

```md2arch
direction right
worker "In-app worker" [icon: aws-fargate]
inbox "inbox | user_id, created_at" [icon: aws-dynamodb]
presence "Presence | user_id to gateway, 60 s" [icon: redis]
bus "Channel for each gateway | Redis pub/sub" [icon: redis]
group edge "WebSocket gateways" [icon: network, color: #3b82f6] {
  g1 "Gateway 1 | 100,000 connections" [icon: server]
  g2 "Gateway 2 | 100,000 connections" [icon: server]
}
open "App is open" [icon: mobile]
closed "App opens later" [icon: mobile]
1. worker -> inbox : Always save first
2. worker -> presence : Where is u_42?
3. worker --> bus : Only if online
4. bus --> g2
5. g2 -> open : Push over WebSocket
closed -> inbox : GET /inbox after last_seen
g1 -> presence : Renew every 30 s
```

The inbox is the truth, and the WebSocket only a shortcut to it. When a gateway stops, the app connects to another one and asks for everything after the last message it has seen.

## The data

```md2arch
diagram erd
entity notifications "notifications" {
  notification_id ulid pk
  user_id text
  team_id text
  idempotency_key text
  template_version text
  priority text
  status text
  expires_at timestamp
}
entity deliveries "deliveries" {
  notification_id ulid pk
  channel text pk
  device_id text pk
  attempt int
  provider text
  provider_message_id text
  status text
  error_code text
}
entity devices "devices" {
  user_id text pk
  device_id text pk
  platform text
  push_token text
  last_seen_at timestamp
}
entity preferences "preferences" {
  user_id text pk
  type text pk
  channels text
  quiet_from time
  quiet_to time
  time_zone text
}
entity templates "templates" {
  template_version text pk
  channel text pk
  language text pk
  body text
}
notifications -> deliveries : has many
devices -> deliveries : receives
preferences -> notifications : decides
templates -> notifications : fills
```

- **DynamoDB** for all that is looked up by one key, many thousand times a second. `(team_id, idempotency_key)` has its own small table, because the uniqueness must hold there.
- **PostgreSQL** for templates and campaigns: few rows, edited by people.
- **S3 and Athena** for questions such as "how many opened it last month". They never touch the tables that serve traffic.

## Following every message

```md2arch
direction right
workers "Workers | SENT, FAILED" [icon: aws-fargate]
hooks "Provider callbacks | DELIVERED, BOUNCED" [icon: aws-api-gateway]
apps "Apps | OPENED" [icon: mobile]
events "status.events | key = notification_id" [icon: kafka]
writer "Status writer | Only forward, never back" [icon: aws-fargate]
db "deliveries" [icon: aws-dynamodb]
lake "Data lake | Parquet by hour" [icon: aws-s3]
alerts "Metrics and alerts" [icon: aws-cloudwatch]
1a. workers --> events
1b. hooks --> events
1c. apps --> events
2. events --> writer
3. writer -> db
events --> lake
events --> alerts
```

Callbacks arrive late, twice and in the wrong order. The writer therefore only moves forward: `PENDING`, `SENDING`, `SENT`, `DELIVERED`, `OPENED`. A `SENT` that comes after `DELIVERED` changes nothing.

| Watch | Alert when |
| --- | --- |
| Age of the oldest message in `notif.critical` | More than 5 seconds |
| Codes sent within 10 seconds | Below 99.9% in 5 minutes |
| Errors by provider | Above 5% in 1 minute |
| Dead letters | Any for critical, 0.1% for the rest |

## When something breaks

| What stops | What people notice | Why it holds |
| --- | --- | --- |
| A worker | Nothing | Its partitions go to others, unfinished messages are read again |
| Redis | A little slower | Preferences come from DynamoDB, limits fall back to a fixed share for each worker |
| Push provider | Push is late | The breaker opens, messages wait in the log |
| SMS provider A | Nothing | Provider B takes over |
| One Kafka broker | Nothing | Two of three copies are in sync |
| A whole region | A few seconds | Callers use the second region, which has its own Kafka and a replicated table |

## Talk for the team

````md2slides
---
transition: fade
---
^ System design
# Notifications at scale
500 million messages a day, none of them twice

Note: Ask who has waited for a login code this month. That is the message this design protects.
@audio: How do you send five hundred million messages a day, and none of them twice?
@pause 0: 1

---

## What makes it hard

:::cards cols=2
- clock | Urgent beside unimportant | A login code cannot wait behind a sale
- copy | Retries make duplicates | Every network call may run twice
- plugs | Providers fail | They are slow, limited, or down
- moon | People have wishes | Channels, languages, quiet hours
:::

Note: Each of the four has its own answer later on.

---

## The size of it

:::stats
- 5,800 | messages a second on average
- 58,000 | a second at the peak
- 22.5 TB | for 30 days, in 3 copies
:::

These are planning numbers: 100 million people, 5 messages each.

Note: The peak is what we build for. The average only tells us the cost.

---

## The way of a message

:::flow style=steps
- check | Accept | Check, store, answer
- funnel | Decide | Preferences, night
- paper-plane-tilt | Send | One pool per channel
- eye | Follow | Every status
:::

Only the first step makes the caller wait: about 20 milliseconds.

Note: Everything after the first arrow is asynchronous.

---

## Three logs, not one

```arch
direction: right
Services [stack] => Notification API [bell]
Notification API => critical [kafka] | codes
Notification API => normal [kafka] | orders and chat
Notification API => bulk [kafka] | campaigns
critical => Router [git-fork]
normal -> Router
bulk --> Router: paced
Router => Workers [gear] | per channel
```

Note: Kafka reads in order. With one topic, a code would wait behind ten million campaign messages.
@audio 1: Three logs. Codes have their own, so they never stand behind a campaign.
@stop

---

## Never twice

:::cards cols=3 style=numbered
- key | At the door | The caller sends an idempotency key, Redis and the database remember it
- lock | At the worker | PENDING to SENDING works only once
- device-mobile | On the phone | The same collapse key replaces the first message
:::

Note: After a timeout nobody knows whether the phone got it. So we send again, and let the phone replace it.

---

## Taking a claim

```ts claim.ts {1|2-5|6|all}
await db.update("deliveries", id, {
  set: { status: "SENDING", until: now + 60_000 },
  // Fails when another worker was first.
  if: "status = 'PENDING' OR until < now",
});
await provider.send(message, { collapseKey: id });
```

Note: The condition is checked inside the database, so two workers cannot both win.

---

## Ten million people, one call

:::flow style=pipeline
- users-three | Segment | asked once
- files | 1,000 parts | 10,000 ids each
- gauge | Pace | 10,000 a second
- queue | notif.bulk | 500 at a time
:::

> [!TIP] It takes 17 minutes on purpose. Everyone who opens the app at once also hits our own servers.

Note: The message id is a hash of campaign and person, so a part can run twice.

---

## A million likes, a handful of messages

:::flow style=pipeline
- heart | Likes | by post
- stack | Combine | 1 second
- hash | Count | last 3 people
- bell | Ring | 1, 10, 100, 1,000
:::

> "Ana and 999,999 others liked your photo"

Note: The inbox row is updated each time. Only the phone stays quiet.

---

## Few followers, or a hundred million

:::cards cols=2
- pencil-simple | Up to 10,000 | One row for each follower, so that reading is quick
- book-open | More than that | One row for the post, merged when the app opens
:::

The app asks one address and does not notice which way it was.

Note: Writing a hundred million rows for one post would block everyone else.

---

## When a provider fails

:::timeline
- 30 s | First retry
- 5 min | Second retry
- 1 h | Third retry
- Then | Dead letters, someone looks
:::

- Waits happen in their own topics, never inside a worker
- A circuit breaker stops calling what is down
- Codes switch to a second provider after 5 seconds

Note: Retrying inside the worker would block everyone behind that message.

---

## What we watch

| Watch | Alert when |
|---|---|
| Oldest critical message | More than 5 seconds |
| Codes within 10 seconds | Below 99.9% |
| Errors by provider | Above 5% |
| Critical dead letters | Any |

Note: The age of the oldest message says more than the length of the queue.

---

# Accept fast, decide once, send patiently

Note: If they remember one thing: store first, everything else later.
@audio: Accept fast, decide once, send patiently.
````

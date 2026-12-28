---
app: md2docs
title: Ten styles for diagrams
template: Client Proposal
page: landscape
margin: narrow
---
# Ten styles for diagrams

One line in the block chooses the style: `style: dark-glow`. One line at the top of the file chooses it for every diagram: `diagrams: dark-glow`.

## Client Clean

Proposals and solution designs. `style: client-clean`

```architecture
style: client-clean
title "Three-tier web app"
column {
  group p "Presentation | Receives web requests" {
    row {
      users "Users | Visit the site" [icon: users]
      cdn "CDN | Serves static files" [icon: aws-cloudfront]
      lb "Load balancer | Distributes requests" [icon: network]
    }
  }
  group a "Application | Processes requests" {
    row [align: end] {
      app "App servers (2) | Run business logic" [icon: code]
      web "Web servers (2) | Handle web traffic" [icon: server]
    }
  }
  group d "Data | Stores and serves data" {
    row {
      cache "Cache | Keeps frequent results" [icon: database]
      db "Database | Stores primary records" [icon: database]
      rep "Read replica | Handles read queries" [icon: database]
    }
  }
}
1. users -> cdn
2. cdn -> lb
3. lb -> web
4. web -> app
5. app -> db
app -> cache
db -> rep
legend "Data flow" [style: line]
legend "**1** Request step"
```

<!-- pagebreak -->

## AWS Frames

Cloud architecture, for engineers. `style: aws-frames`

```architecture
style: aws-frames
title "Event-driven order system"
client "Client" [icon: users]
group aws "AWS Cloud" [kind: aws] {
  group r "Region" [kind: region] {
    gw "API Gateway" [icon: aws-api-gateway]
    o "Order Lambda" [icon: aws-lambda]
    bus "EventBridge" [icon: aws-eventbridge]
    q1 "SQS" [icon: aws-sqs]
    q2 "SQS" [icon: aws-sqs]
    q3 "SQS" [icon: aws-sqs]
    l1 "Payment Lambda" [icon: aws-lambda]
    l2 "Stock Lambda" [icon: aws-lambda]
    l3 "Email Lambda" [icon: aws-lambda]
    db "DynamoDB" [icon: aws-dynamodb]
    ses "SES" [icon: aws-ses]
  }
}
1. client -> gw
2. gw -> o
3. o -> bus
4. bus -> q1
4. bus -> q2
4. bus -> q3
5. q1 -> l1
5. q2 -> l2
5. q3 -> l3
6. l1 -> db
6. l2 -> db
6. l3 -> ses
```

<!-- pagebreak -->

## Dark Glow

Talks, videos and developer pages. `style: dark-glow`

```architecture
style: dark-glow
title "Real-time analytics"
group s "Sources" {
  a "Web events | Clicks and page views" [icon: browser]
  b "App events | In-app actions" [icon: mobile]
  c "Devices | Sensor readings" [icon: webhook]
}
group t "Stream" {
  k "Kafka | Event streaming" [icon: queue]
  f "Flink | Stream processing" [icon: workflow]
}
group st "Storage" {
  s3 "S3 archive | Raw event storage" [icon: storage]
  ch "ClickHouse | Analytical queries" [icon: database]
}
group u "Use" {
  d "Live dashboard | Real-time metrics" [icon: chart]
  al "Alerts | Threshold notifications" [icon: bell]
}
a -> k
b -> k
c -> k
k -> f
k -> s3
f -> ch
f -> al
ch -> d
```

<!-- pagebreak -->

## Hand Sketch

Blog posts, workshops and first ideas. `style: hand-sketch`

```architecture
style: hand-sketch
title "CQRS with event sourcing"
user "User" [icon: user]
column {
  group w "" {
    row {
      cmd "Command API" [icon: edit]
      es "Event store" [icon: database]
      bus "Event bus" [icon: workflow]
    }
  }
  group r "" {
    row {
      q "Query API" [icon: search]
      rd "Read database" [icon: database]
      pj "Projector" [icon: queue]
    }
  }
}
user -> cmd
cmd -> es
es -> bus
bus -> pj
pj -> rd
rd -> q
q -> user
```

<!-- pagebreak -->

## Colour Bands

An overview for managers. `style: colour-bands`

```architecture
style: colour-bands
title "Data lakehouse"
row {
  column {
    group use "Use" {
      a "Dashboards" [icon: chart]
      b "Reports" [icon: document]
      c "ML models" [icon: ai]
    }
    group serve "Serve" {
      d "SQL warehouse" [icon: database]
      e "API" [icon: code]
    }
    group process "Process | clean, join, count" {
      f "Bronze" [icon: layers]
      g "Silver" [icon: layers]
      h "Gold" [icon: layers]
    }
    group ingest "Ingest" {
      i "Batch" [icon: folder]
      j "Streaming" [icon: queue]
    }
    group src "Sources" {
      k "CRM" [icon: users]
      l "ERP" [icon: box]
      m "Apps" [icon: services]
      n "Files" [icon: folder]
    }
  }
  group gov "Governance" {
    column {
      x "Catalog" [icon: search]
      y "Access" [icon: lock]
      z "Quality" [icon: check]
    }
  }
}
src -> ingest
ingest -> process
process -> serve
serve -> use
```

<!-- pagebreak -->

## Mono Line

Papers, books and print. `style: mono-line`

```architecture
style: mono-line
title "Load balancing"
group q "Requests" {
  c "Clients | Send requests"
}
group t "Traffic distribution" {
  row {
    lb "Load balancer | Routes each request"
    column {
      s1 "Server 1 | Handles requests"
      s2 "Server 2 | Handles requests"
      s3 "Server 3 | Handles requests"
    }
  }
}
group s "Storage" {
  db "Shared database | Stores application data"
}
1. c -> lb
lb -> s1
2. lb -> s2
lb -> s3
s1 -> db
3. s2 -> db
s3 -> db
```

<!-- pagebreak -->

## Blueprint

Networks, sites and infrastructure plans. `style: blueprint`

```architecture
style: blueprint
title "Office network | NTS"
column {
  group n "Network edge & core" {
    i "Internet" [icon: cloud]
    r "Router" [icon: network]
    f "Firewall" [icon: shield]
    s "Core switch" [icon: server]
  }
  row {
    group f1 "Floor 1" {
      s1 "Floor 1 switch" [icon: server]
      c1 "Computers" [icon: desktop]
      p1 "Phones" [icon: phone]
    }
    group f2 "Floor 2" {
      s2 "Floor 2 switch" [icon: server]
      c2 "Computers" [icon: desktop]
      p2 "Phones" [icon: phone]
    }
    group sv "Servers" {
      sr "Server room" [icon: compute]
      b "Backup" [icon: storage]
    }
  }
}
i -> r
r -> f
f -> s
s -> s1
s -> s2
s -> sr
s1 -> c1
s1 -> p1
s2 -> c2
s2 -> p2
sr -> b
```

<!-- pagebreak -->

## Pastel Flow

Onboarding, journeys and start-up decks. `style: pastel-flow`

```architecture
style: pastel-flow
title "Customer sign-up"
v "Visitor" [icon: user]
f "Sign-up form" [icon: document]
c "Check email" [icon: mail]
a "Create account" [icon: folder]
t "Welcome tour" [icon: card]
p "First project" [icon: box]
v -> f
f -> c
c -> a
a -> t
t -> p
```

<!-- pagebreak -->

## Swim Lanes

A process that several teams share. `style: swim-lanes`

```architecture
style: swim-lanes
title "Release approval"
group dev "Developer" {
  start "Start"
  open "Open change"
  fix "Fix"
}
group tests "Tests" {
  run "Run tests"
  ok "Passed?" [shape: diamond]
}
group lead "Team lead" {
  rev "Review"
  ap "Approved?" [shape: diamond]
}
group prod "Production" {
  dep "Deploy"
  watch "Watch"
  end "End"
}
start -> open
open -> run
run -> ok
ok -> fix : No
ok -> rev : Yes
rev -> ap
ap -> dep : Yes
ap -> fix : No
dep -> watch
watch -> end
```

<!-- pagebreak -->

## Icon Story

Social posts, lessons and explaining to anyone. `style: icon-story`

```architecture
style: icon-story
title "What happens when you open a website"
group a "" {
  you "You | Open a link" [icon: user]
  br "Browser | Requests the page" [icon: browser]
  dns "DNS | Finds the address" [icon: search]
}
group b "" {
  cdn "CDN | Checks for saved content" [icon: cloud]
  web "Web server | Builds the page" [icon: server]
  db "Database | Returns stored data" [icon: database]
}
1. you -> br
2. br -> dns
3. dns -> cdn
4. cdn -> web
5. web -> db
6. db -> you
```

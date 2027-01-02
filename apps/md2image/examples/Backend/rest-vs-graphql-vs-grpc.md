---
app: md2image
version: 1
title: REST vs GraphQL vs gRPC
sizes: carousel, slide
theme: light
accent: "#0284c7"
background: dots
font: bold
---

# **REST, GraphQL,**<br>or gRPC?

@use title
@label API architecture

Pick the style that matches your clients and traffic

## Side-by-side comparison

@use compare
@background plain

| Feature | REST | GraphQL | gRPC |
| --- | --- | --- | --- |
| Format | JSON | JSON | Protobuf |
| Browser native | yes | yes | no |
| Over-fetching | Possible | Avoided | Avoided |
| Best for | Public APIs | Complex UIs | Microservices |

## When each option wins

@use cards

- :network: REST: Simple caching, wide tooling, public integrations
- :layers: GraphQL: One screen pulling nested data from many services
- :gauge: gRPC: Low-latency internal RPC with strict schemas

## Same query in GraphQL

@use code
@background plain

```graphql order.graphql
query OrderSummary($id: ID!) {
  order(id: $id) {
    status
    total
    customer { name }
  }
}
```

## Avoid common mistakes

@use points

- Pick REST first unless you hit a real pain point.
- Add query depth limits before shipping GraphQL publicly.
- Use gRPC-Web or a gateway when browsers need gRPC.
- Version contracts cleanly from day one.

## Match the tool to **the caller**

@use title
@background field

Public partners love REST. Complex dashboards love GraphQL. Internal services love gRPC.

@button Save for your next design doc

```caption
Most teams reach for GraphQL or gRPC too early. Start with the caller: HTTP caching and simplicity favor REST, multi-source screens favor GraphQL, and high-throughput service-to-service calls favor gRPC.

#api #systemdesign #graphql #grpc
```

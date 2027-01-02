---
app: md2image
version: 1
title: Spot Blocked Traffic with VPC Flow Logs
sizes: instagram, linkedin
theme: light
accent: "#928017"
background: glow
font: narrow
---

# Spot Blocked Traffic with VPC Flow **Logs**

@use title
@label AWS

Debug security group and NACL drops from real packets

## Key takeaways

@use cards
@background plain

- :tag: Fast triage: Answers 'did it hit the subnet?'
- :database: Filter rejects: Cut log volume by logging REJECT only
- :server: Send to S3: Cheaper archival than CloudWatch logs

## Quick reference

@use code

```text
action=REJECT -> Security Group or NACL blocked packet
action=ACCEPT -> check app listener, firewall, or route
```

## Action checklist

@use checklist
@background plain

- [x] Fast triage checked
- [ ] Filter rejects checked
- [ ] Send to S3 checked

## Save this **AWS** note

@use title
@background field

Debug security group and NACL drops from real packets

@button Bookmark for later

```caption
Turn on VPC Flow Logs for ACCEPT/REJECT records whenever connectivity times out silently.

Debug security group and NACL drops from real packets

#vpcflowlogs #reject #awsnetworking
```

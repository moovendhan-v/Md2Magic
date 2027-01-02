---
app: md2image
version: 1
title: Query Gigabytes of S3 Logs with Athena
sizes: carousel
theme: dark
accent: "#d336af"
background: paper
font: mono
---

# Query Gigabytes of S3 Logs with **Athena**

@use title
@label AWS

Analyze ALB, CloudTrail, and CloudFront logs via SQL

## Key takeaways

@use cards
@background plain

- :database: Use Parquet: Columnar storage slashes scan bytes
- :server: Partition date: Always filter year/month/day in WHERE
- :network: Pay per TB: Compress and project only needed columns

## Quick reference

@use code

```sql
SELECT request_url, count(*)
FROM alb_logs
WHERE elb_status_code = 502
GROUP BY 1 ORDER BY 2 DESC;
```

## Action checklist

@use checklist
@background plain

- [x] Use Parquet checked
- [ ] Partition date checked
- [ ] Pay per TB checked

## Save this **AWS** note

@use title
@background field

Analyze ALB, CloudTrail, and CloudFront logs via SQL

@button Bookmark for later

```caption
Partition S3 log prefixes and run serverless Amazon Athena queries with zero cluster setup.

Analyze ALB, CloudTrail, and CloudFront logs via SQL

#amazonathena #s3sql #alblogs
```

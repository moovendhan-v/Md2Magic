---
app: md2image
version: 1
title: Secrets Manager vs SSM Parameter Store
sizes: linkedin, carousel
theme: dark
accent: "#9d174d"
background: glow
font: clean
---

# **Secrets Manager**<br>vs SSM Parameter Store

@use title
@label AWS Security

Pick the right home for config values and rotating credentials

## Side-by-side comparison

@use compare
@background plain

| Feature | SSM Parameter Store | Secrets Manager |
| --- | --- | --- |
| Best for | App config & simple keys | DB creds & rotating secrets |
| Built-in rotation | no | yes |
| Cross-account share | Limited | Native |
| KMS encryption | yes | yes |

## When SSM Parameter Store wins

@use cards

- :tag: Non-secret config: Feature toggles, endpoints, and IDs
- :check: Standard tier: Free for small parameter counts
- :layers: Hierarchy paths: /prod/api/timeout organizes configs cleanly

## Read secrets at startup

@use code
@background plain

```ts config.ts
const res = await ssm.send(new GetParametersByPathCommand({
  Path: "/prod/payments/",
  WithDecryption: true,
}));
```

## Security checklist

@use checklist

- [x] Encrypt sensitive values with KMS
- [x] Scope IAM policy to exact path prefix
- [ ] Cache secrets in memory instead of per request
- [ ] Rotate database credentials automatically

## Match cost to **need**

@use title
@background field

Use SSM for config and static keys; use Secrets Manager when automatic rotation matters.

@button Bookmark for AWS reviews

```caption
Not every environment variable needs Secrets Manager. Store app config and static parameters in SSM Parameter Store, and reach for Secrets Manager when RDS credential rotation or cross-account sharing saves operational pain.

#aws #security #devops #cloud
```

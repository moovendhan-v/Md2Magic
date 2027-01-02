---
app: md2image
version: 1
title: Fix Browser S3 Upload CORS Errors
sizes: carousel, slide
theme: light
accent: "#1e1c97"
background: plain
font: narrow
---

# Fix Browser S3 Upload CORS **Errors**

@use title
@label AWS

Allow only your app origin to PUT presigned uploads

## Copy-paste pattern

@use code
@background dots

```json
[{
  "AllowedOrigins": ["https://app.example.com"],
  "AllowedMethods": ["PUT", "GET"],
  "AllowedHeaders": ["Content-Type"]
}]
```

## Three things to remember

@use cards

- :save: Exact origin: Never use * with sensitive buckets
- :file-text: Expose ETag: Required for multipart uploads in browser
- :activity: Match HTTPS: http and https count as different origins

## Before you ship

@use checklist
@background dots

- [x] Exact origin checked
- [ ] Expose ETag checked
- [ ] Match HTTPS checked

## Save this **AWS** note

@use title
@background field

Allow only your app origin to PUT presigned uploads

@button Bookmark for later

```caption
Configure minimal bucket CORS rules matching exact frontend origin, method, and headers.

Allow only your app origin to PUT presigned uploads

#s3cors #presignedupload #aws
```

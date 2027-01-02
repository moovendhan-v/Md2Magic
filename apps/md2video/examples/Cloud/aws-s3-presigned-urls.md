---
app: md2video
version: 1
title: Direct uploads with S3 presigned URLs
format: square
theme: light
accent: "#d97706"
transition: fade
voice: am_michael
music: none
---

# Direct uploads with S3 presigned URLs

@use title

Keep private buckets closed and API servers light

@say Proxying giant file uploads through your API wastes memory and bandwidth. Presigned URLs let browsers upload straight to S3 safely.

## Trace the upload flow

@use diagram

```md2arch
diagram sequence
direction right

web "Browser" [icon: browser]
api "Backend API" [icon: nodejs]
s3 "Private S3" [icon: aws-s3]

1. web -> api : POST /uploads/sign
2. api -> web : Short-lived PUT URL
3. web -> s3 : PUT file directly
```

@say First, the authenticated user asks your API for permission to upload.
@step 1: Your API validates file type and size, then signs a unique S3 object key.
@step 2: It returns a PUT URL that expires in a few minutes.
@step 3: The browser uploads directly to S3 without tying up your API servers.

## Generate a signed PUT URL

@use code

```ts upload.ts
const cmd = new PutObjectCommand({
  Bucket: process.env.BUCKET,
  Key: `uploads/${userId}/${crypto.randomUUID()}`,
  ContentType: "image/webp",
});

const url = await getSignedUrl(s3, cmd, {
  expiresIn: 120,
});
```

@say Generate the object key on the server so users can never overwrite someone else's file.
@say Keep expiresIn short, such as two minutes, and bind the exact Content-Type.

## Upload rules to enforce

@use checklist

- [x] Bucket blocks all public access
- [x] Server assigns UUID object keys
- [x] URL expires within minutes
- [ ] CORS allows only your app origin

@say Never let the client choose the S3 key or bucket name.
@say Restrict bucket CORS rules strictly to your frontend origin and PUT method.

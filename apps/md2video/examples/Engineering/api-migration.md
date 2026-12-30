---
app: md2video
version: 1
title: Rename an API field
format: wide
theme: light
accent: "#087763"
transition: wipe
voice: bf_emma
music: none
---

# Rename an API field

@use title

Move clients from name to displayName

@say We renamed one field. Now older phones show a blank profile. How can we let clients update on their own schedule?

## Keep the old contract

@use api

```api
GET /v1/profiles/7

200 OK
{
  "id": 7,
  "name": "Ada"
}
```

@say Older clients still call version one.
@say They expect a field called name. Leave this response unchanged, even for clients that reject extra fields.

## Add the new contract

@use api

```api
GET /v2/profiles/7

200 OK
{
  "id": 7,
  "displayName": "Ada"
}
```

@say Give updated clients a version two route.
@say It returns the same value under the new key. Both handlers read the same profile record.

## Update the client as one change

@use diff

```diff profile.js
-const user = await get("/v1/profiles/7")
-showLabel(user.name)
+const user = await get("/v2/profiles/7")
+showLabel(user.displayName)
```

@say Update the route and the property lookup in the same release.
@say Deploy the new server route first so that every client has somewhere to send its request.

## Test both versions together

@use code

```js profiles.test.js
const old = await get("/v1/profiles/7")
const next = await get("/v2/profiles/7")

expect(old).toEqual({ id: 7, name: "Ada" })
expect(next).toEqual({ id: 7, displayName: "Ada" })
```

@say Seed the test database with Ada's profile. Assert the full response for each version.
@say Change her name in the fixture and run both checks again with the new value.

## Retire the old route deliberately

@use steps

1. Measure: Requests by version
2. Notify: Owners of older clients
3. Retire: After the support window

@say Track remaining calls by client and version.
@say Contact the teams still using version one and agree on an upgrade date.
@say Keep the old route until the support window ends and supported clients have moved.

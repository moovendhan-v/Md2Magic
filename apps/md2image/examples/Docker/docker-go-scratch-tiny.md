---
app: md2image
version: 1
title: Tiny 10MB Go Images with FROM scratch
sizes: carousel, blog
theme: light
accent: "#125aab"
background: paper
font: narrow
---

# Tiny 10MB Go Images with FROM **scratch**

@use title
@label Docker

Ship static Go binaries with zero OS attack surface

## Copy-paste pattern

@use code
@background plain

```dockerfile
FROM scratch
COPY --from=build /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
COPY --from=build /app/server /server
CMD ["/server"]
```

## Three things to remember

@use cards

- :circle-check: Tiny pull: Fast serverless and K8s cold starts
- :layers: Include certs: Outbound HTTPS fails without ca-certs
- :gauge: No shell: Dramatically smaller CVE footprint

## Before you ship

@use checklist
@background plain

- [x] Tiny pull checked
- [ ] Include certs checked
- [ ] No shell checked

## Save this **Docker** note

@use title
@background field

Ship static Go binaries with zero OS attack surface

@button Bookmark for later

```caption
Disable CGO and copy only CA certs and your compiled Go binary into scratch.

Ship static Go binaries with zero OS attack surface

#gofromscratch #tinydockerimage
```

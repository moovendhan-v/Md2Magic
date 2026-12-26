---
app: md2docs
---
# How HTTPS works

HTTPS is HTTP inside an encrypted connection. It keeps what you send private, shows when it was changed on the way, and proves which website you are talking to.

## The problem

You log in from a café. Your password travels through the café's router, its internet provider and several networks behind it. With plain HTTP, each of them can read it, and change the page that comes back.

Encryption needs a key that both sides know. But you have never met this website before, and everyone in between is listening. How do you agree on a secret?

## The big picture

@summary: The browser and the server agree on a secret in one round trip. After that, everything is encrypted.

```md2arch
direction right
you "Browser | your laptop" [icon: desktop]
group net "The internet, where others listen" {
  router "Café router" [icon: network]
}
site "shop.example | web server" [icon: server]
ca "Certificate authority" [icon: aws-certificate]

1. ca -> site : signs its certificate
2. you -> router : hello + half of a key
3. router -> site
4. site -> you : its half + certificate
5. you --> site : encrypted from here on
```

@note 1: Long before you visit, an authority checks that the owner controls this name, and signs a certificate for it.
@note 2: Your browser says hello, and sends one half of a key exchange. That half is no secret.
@note 3: The router passes it on. It can read the hello, but it helps nobody who listens.
@note 4: The server answers with its own half and its certificate. The browser checks the signature, and that the name is right.
@note 5: Both now work out the same secret, which was never sent. From here on the router only sees noise.

## Two kinds of keys

| | One shared key | A pair of keys |
| --- | --- | --- |
| How it works | The same key locks and unlocks | What the private key signs, the public key can check |
| Speed | Very fast | Slow |
| Used for | All of the data | Agreeing on the shared key, and signing |

HTTPS uses both: the slow kind once, to agree, and the fast kind for everything after that.

## See it yourself

```bash
curl -v https://example.com 2>&1 | grep -E "SSL|subject|issuer"
```

`subject` is the name that the certificate is for. `issuer` is who signed it.

## Common mistakes

- **"The lock means the site is honest."** It only means that you really talk to the name in the address bar. A fraud can have a certificate too.
- **"Nobody sees where I go."** The network usually still sees the name of the site, but not the page or what you type.
- **Turning off the check.** Settings such as `verify=False` keep the encryption, but anyone in between can then pretend to be the server.
- **Letting the certificate end.** Browsers refuse it from that second on. Renew it automatically.

## In short

```md2slides
# HTTPS in three ideas
Private, unchanged, and really them

---

## What it gives you

:::cards cols=3
- lock | Private | Others on the way see noise
- shield-check | Unchanged | A changed byte is noticed
- seal-check | Really them | The certificate proves the name
:::

---

## How they agree

- Each side sends half of a key exchange
- Both work out the same secret
- The secret itself is never sent

---

## Remember

- The lock says who, not whether they are honest
- Never turn off the certificate check
- Renew certificates automatically
```

## Check yourself

**Why can't the café's router work out the secret?** It sees both halves that are sent, but each side also keeps a private part, and without one of them the secret can't be worked out.

**What would go wrong without the certificate?** The connection would still be encrypted, but perhaps to someone in between instead of the shop.

**Why not use the pair of keys for everything?** It is far slower. It is only needed to agree on a shared key.

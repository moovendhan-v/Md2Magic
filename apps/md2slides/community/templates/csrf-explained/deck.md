^ Cross-site request forgery
# You were logged in. That was enough

---
^ The page with the cute cats
# Four lines you can't see

```html cats.example {1|2|4}
<form action="https://bank.example/transfer" method="POST">
  <input name="to" value="attacker">
  <input name="amount" value="900">
</form><script>document.forms[0].submit()</script>
```

---
^ What the bank receives
# The browser adds the cookie by itself

:::flow style=steps
- user | You | Logged in this morning
- cat | Cat page | Sends its form
- cookie | Browser | Adds the bank's cookie
- bank | Bank | “It's you, all right”
:::

---
^ Two attacks that get mixed up
# CSRF is not XSS

| | CSRF | XSS |
|---|---|---|
| Runs code in your page | No | Yes |
| Can read the answer | No | Yes |
| Uses | Your cookie | Your whole page |
| Stopped by | Knowing where it came from | Escaping what people type |

---
^ Defence 1
# Tell the cookie to stay at home

```http
Set-Cookie: session=…; HttpOnly; Secure; SameSite=Lax; Path=/
```

With Lax, other sites' forms arrive without it. A normal link to you still works.

> [!WARNING] A GET must never change anything. Lax lets links through.

---
^ Defence 2
# Ask where the request comes from

```ts middleware.ts {1|2-3|4}
if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) {
  const from = req.headers.get("origin");
  if (from !== "https://bank.example")
    return new Response("Wrong origin", { status: 403 });
}
```

Browsers send Origin with every POST, and a page can't fake it.

---
^ Defence 3
# A secret that only your own form knows

:::cards cols=3
- key | Make it | Random, tied to the session
- textbox | Put it in the form | As a hidden field or a header
- scales | Compare | Missing or wrong: 403
:::

Most frameworks have it built in. Check that nobody switched it off.

---
^ Not a defence
# These don't help

:::cards cols=3
- x-circle | CORS | The form is still sent. Only the answer is hidden
- x-circle | POST, not GET | The cat page uses POST as well
- x-circle | HTTPS | Safe on its way, and still not yours
:::

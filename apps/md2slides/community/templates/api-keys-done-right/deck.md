^ API keys
# A key is a password that lives in code
Make it one you can live with

---
^ The shape
# Let the key say what it is

```text
acme_test_7Kd93mXq2VbTzR8nLw5yHc4JpQ6s
```

| Part | Why |
|---|---|
| acme | Scanners and people know whose it is |
| test | Nobody pays by mistake |
| The rest | At least 128 random bits |

---
^ Saving
# Show it once, keep only the hash

```ts keys.ts {2|4-5|6}
import { createHash, randomBytes } from "node:crypto";
const key = `acme_test_${randomBytes(24).toString("base64url")}`;

await db.keys.insert({
  hash: createHash("sha256").update(key).digest("hex"),
  last4: key.slice(-4), userId, scopes });
return key; // the only time anybody sees it
```

---
^ But we use bcrypt for passwords?
# Fast is fine here

:::cards style=iconLeft cols=2
- user | A password | People choose it, so it can be guessed. It needs a slow hash
- key | An API key | Random and long. Nobody guesses it, and it is checked at every request
:::

---
^ Not one key for everything
# As little as it needs

| Limit | Example |
|---|---|
| What | Read orders, but not refund them |
| How long | Ends after 90 days, with a mail before |
| How much | 100 requests a minute |
| From where | Only from these addresses, if they want |

---
^ Changing it without downtime
# Two keys are allowed at once

:::flow style=steps
- plus | Make a new one | Both work now
- swap | Use it | In every place
- eye | Watch | Is the old one quiet?
- trash | Delete the old | Nothing breaks
:::

Show “last used” beside each key. Without it, nobody dares to delete.

---
^ It is on GitHub
# The first ten minutes

:::timeline style=v
- 0 min | A scanner reports the key
- 1 min | The key is blocked, by a program
- 2 min | The customer gets a mail with the place
- 10 min | A new key is in use
:::

---
^ On the page with the keys
# What your customers look for

:::list style=check
- A name for each key, such as “Shop, production”
- Who made it, and when it was last used
- A button that blocks it at once
- An example request to copy, with a test key
:::

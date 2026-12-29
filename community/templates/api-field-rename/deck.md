---
oldKey: full_name
newKey: display_name
---
<!-- layout: center -->
^ Profile API migration
# A rename blanks the profile
Move from ${oldKey} to ${newKey} while older apps stay online.

---

## A successful request hides the break

```js old-client.js {2}
const profile = { display_name: "River" }
const label = profile.full_name ?? ""
```

> [!WARNING] HTTP 200 reaches the phone. The name on screen is empty.

Note: Run the existing client against the proposed response. The old reader only understands the original field, so checking the status code misses the regression.

---

## Each version keeps its own contract

| Field | GET /v1/me | GET /v2/me |
| --- | --- | --- |
| id | 42 | 42 |
| ${oldKey} | River | Absent |
| ${newKey} | Absent | River |

Note: Both keys represent the same value in this example. Keep the v1 serializer unchanged and expose the renamed key on v2. A change in meaning needs its own migration plan.

---

## The new reader handles either response

```js profile.js {2}
function nameOf(profile) {
  return profile.display_name ?? profile.full_name
}
```

Note: Deploy this reader while the client still calls v1. Nullish coalescing keeps an intentional empty string intact. Treat a missing value in both fields as a contract failure.

---

## Contract tests protect both versions

```js profile.test.js {3-4}
const v1 = await getProfile("/v1/me")
const v2 = await getProfile("/v2/me")
expect(v1).toEqual({ id: 42, full_name: "River" })
expect(v2).toEqual({ id: 42, display_name: "River" })
expect(nameOf(v1)).toBe("River")
expect(nameOf(v2)).toBe("River")
```

Note: Seed a test account and use a helper that fetches its profile. These checks catch a renamed key even when the fallback still produces the right label. Run the oldest supported client against v1 too.

---

## Move readers before retiring v1

:::timeline style=h
- Pilot | Switch a small group to v2
- Expand | Check blank names and errors
- Retire | Confirm v1 callers have migrated
:::

Note: Switch affected clients back to v1 if blank names increase. Check logs across the supported client update cycle and honour the published support window before shutting down v1.

---

<!-- layout: statement -->
^ Release check
# Both clients must show the same name

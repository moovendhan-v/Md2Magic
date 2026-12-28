^ Web forms
# The form that people finish
Validation that helps, and doesn't shout

---
^ While somebody types an address
# Three moments, one is right

| When | What they feel |
|---|---|
| At every key | “I'm not done yet!” |
| When they leave the field | “Ah, right” |
| Only after Send | “Where is it?” |

Once an error is shown, check at every key, so that it goes away as soon as it is fixed.

---
^ Words
# Say what to do, not what is wrong

:::cards style=iconLeft cols=2
- x-circle | Invalid input | Which one, and why?
- check-circle | Enter a date after today | Now I know
- x-circle | Password too weak | How strong is strong?
- check-circle | Use 12 characters or more | One rule, one number
:::

---
^ Written once
# One schema for both sides

```ts signup.ts {3|4|7}
import { z } from "zod";

export const Signup = z.object({
  email: z.email("Enter an address like name@example.com"),
  password: z.string().min(12, "Use 12 characters or more"),
});
export type Signup = z.infer<typeof Signup>;
```

---
^ The browser is polite, the server is strict
# Check it again where it counts

```ts route.ts {2|3-4}
export async function POST(req: Request) {
  const form = Signup.safeParse(await req.json());
  if (!form.success)
    return Response.json(z.flattenError(form.error), { status: 422 });
  await createUser(form.data);
  return Response.json({ ok: true }, { status: 201 });
}
```

---
^ For everybody
# The error belongs to its field

```html {1|3|5}
<label for="email">Email</label>
<input id="email" type="email"
       aria-invalid="true" aria-describedby="email-error">

<p id="email-error">Enter an address like name@example.com</p>
```

A screen reader now reads both together. After Send, move the focus to the first error.

---
^ Free help
# Let the phone do the typing

| The field | Add this |
|---|---|
| Email | type=email, autocomplete=email |
| Code from a text message | autocomplete=one-time-code |
| Card number | inputmode=numeric, autocomplete=cc-number |
| New password | autocomplete=new-password |

---
^ Before it goes live
# Try it like a tired person

:::list style=check
- Only with the keyboard
- With a password manager
- On a phone, with one thumb
- Send it twice: is there one order, or two?
- Lose the connection: is the text still there?
:::

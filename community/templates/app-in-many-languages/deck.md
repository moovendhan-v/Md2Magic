^ Internationalization
# Hallo, bonjour, مرحبا
Get the app ready before the first translation

---
^ It looks harmless
# Never glue a sentence together

```tsx
<p>{t("you_have")} {count} {t("new")} {t(count > 1 ? "messages" : "message")}</p>
```

Other languages put these words in another order. The translator can't fix that.

---
^ Instead
# One sentence, with its cases inside

```text messages/en: inbox {2-4}
{count, plural,
   =0    {No new messages}
   one   {# new message}
   other {# new messages}
}
```

This is ICU message format. Most libraries can read it.

---
^ Why “one” and “other” are not enough
# How many plural forms?

:::chart style=bar
- Japanese | 1
- English | 2
- Polish | 4
- Arabic | 6
:::

The translator adds the forms, and your code stays the same.

---
^ Already in the browser
# Dates and money for free

```js {1-2|4-5}
new Intl.DateTimeFormat("de", { dateStyle: "long" }).format(day);
// 4. März 2027

new Intl.NumberFormat("en-IN").format(1234567);
// 12,34,567
```

The country of the money is not the language. Keep the currency with the amount.

---
^ Design
# Words grow, and lines turn round

:::cards cols=3
- arrows-out-line-horizontal | Longer | German needs about a third more room. No fixed widths
- text-align-right | Right to left | Use margin-inline-start, not margin-left
- translate | Not in pictures | Text in an image can't be translated
:::

---
^ For the translator
# Give the word its place

| Key | Text | Note |
|---|---|---|
| order.verb | Order | On the button in the cart |
| order.noun | Order | Title above order number |
| save.discount | Save 10% | Money, not a file |

---
^ Try it today, without a translator
# [!! Šéttîñgš !!]

:::list style=check
- Switch on a pretend language with accents and longer words
- Plain text on the screen: it was forgotten in the code
- Cut-off text: the box is too small
- Missing brackets: a sentence was glued together
:::

^ MCP and UTCP
# Your API has a new kind of user
It reads your description, and decides alone

---
^ How it goes
# The model asks, the app calls

```mermaid
sequenceDiagram
  Person->>Assistant: Where is order 4711?
  Assistant->>Your tool: find_order(4711)
  Your tool-->>Assistant: sent, arrives Friday
  Assistant-->>Person: It arrives on Friday
```

---
^ Two ways to be found
# A server, or only a description

| | MCP | UTCP |
|---|---|---|
| What you make | A small server | A file that describes your API |
| The call goes | Through your server | Straight to your API |
| Good for | Many apps, local tools | An HTTP API you already have |

---
^ MCP
# One tool in ten lines

```ts server.ts {1-2|3-4|5-8}
server.registerTool("find_order", {
    description: "Finds one order by its number. Read only.",
    inputSchema: { number: z.string().describe("Such as 4711") },
  },
  async ({ number }) => {
    const order = await api.orders.get(number);
    return { content: [{ type: "text", text: JSON.stringify(order) }] };
  });
```

---
^ UTCP
# The same tool, without a server

```json utcp.json {2-3|5-7}
{ "tools": [{
  "name": "find_order",
  "description": "Finds one order by its number. Read only.",
  "inputs": { "type": "object", "properties": { "number": { "type": "string" } } },
  "tool_call_template": {
    "call_template_type": "http", "http_method": "GET",
    "url": "https://api.example.com/orders/{number}" }
}] }
```

---
^ The most important line
# The description is the interface

:::cards style=iconLeft cols=2
- x-circle | “Order endpoint” | Which one? When? It guesses
- check-circle | “Finds one order by its number” | It knows when to use it, and when not
:::

Say what it does, what goes in, and what it does not do.

---
^ Less is more
# Not one tool for each address

:::cards cols=3
- stack | Few | Ten good tools, not two hundred
- target | Whole tasks | “Move the appointment”, not three calls
- text-align-left | Short answers | Only the fields it needs
:::

---
^ Before others use it
# It will press every button

:::list style=check
- It has the rights of the person, never more
- Paying, sending and deleting ask first
- Errors say how to do it right
- Calling twice does no harm
- Each call is written down
:::

^ React
# Where does this state live?
Before you install another store

---
^ Look at what is in the store
# Most of it isn't yours

:::chart style=donut
- From the server | 62
- Forms | 17
- In the URL | 12
- Really shared | 9
:::

An example, in percent. Count your own: it takes ten minutes.

---
^ Four homes
# Ask who needs it

| Who needs it | Where it lives |
|---|---|
| Only this component | useState |
| Somebody with the link | The URL |
| It belongs to the server | A query cache |
| Parts far away from each other | Context or a store |

---
^ Home 1: the URL
# Send me the link to what you see

```tsx Products.tsx {1|2|5}
const [params, setParams] = useSearchParams();
const color = params.get("color") ?? "all";

return (
  <Filter value={color} onChange={(c) => setParams({ color: c })} />
);
```

Reload, back and bookmarks work, and you wrote nothing for them.

---
^ Home 2: a cache for the server's data
# Not a copy in your store

```tsx Orders.tsx {2|3|4}
const { data, isPending, error } = useQuery({
  queryKey: ["orders", { page }],
  queryFn: () => getOrders(page),
  staleTime: 30_000,
});
```

Two components ask, one request goes out. After a change, call invalidateQueries.

---
^ Home 3: nowhere
# Don't save what you can work out

:::cards style=iconLeft cols=2
- x-circle | Three states | items, count and total. One day they disagree
- check-circle | One state | items. Count and total are worked out when you draw
:::

---
^ Home 4: a store
# What is left is small

```ts useUi.ts {2|3-4}
export const useUi = create<Ui>((set) => ({
  sidebar: true,
  toggleSidebar: () =>
    set((s) => ({ sidebar: !s.sidebar })),
}));
```

The theme, the open panel, the player that goes on playing. Not the orders.

---
^ In the next review
# Four questions for new state

:::list style=check
- Can it be worked out from something else?
- Should it survive a reload?
- Who else has the right version of it?
- What is the closest place that all users share?
:::

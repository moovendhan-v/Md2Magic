import { ListChecks } from "lucide-react";
import { createContext, type ReactNode, useContext } from "react";
import { CARD, type Card, type CardItem, type Cards, sayCard } from "@/lib/cards";
import { cn } from "@/lib/utils";

/** The cards that the app around this page gave to it. `open` tells that app that someone chose one. */
export const LiveCards = createContext<{ cards: Cards; open(id: string): void }>({ cards: new Map(), open: () => {} });
const useCard = (href: string) => {
  const { cards, open } = useContext(LiveCards);
  return { card: cards.get(href.slice(CARD.length)), open };
};

const FOCUS = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
const Dot = ({ color }: { color?: string }) => <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-muted-foreground" style={{ backgroundColor: color }} />;

/** A status in its own colour, pulled towards the colour of the text so that it can be read in light and dark. */
const Status = ({ status: { name, color = "#71717a" } }: { status: NonNullable<CardItem["status"]> }) => (
  <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium" style={{ backgroundColor: `color-mix(in oklab, ${color} 16%, transparent)`, color: `color-mix(in oklab, ${color} 55%, var(--foreground))` }}>
    <Dot color={color} /><span className="truncate">{name}</span>
  </span>
);

/** In a sentence. */
export function CardLink({ href, children }: { href: string; children?: ReactNode }) {
  const { card, open } = useCard(href);
  if (!card || card.off) return <span>{children}</span>;
  const look = "inline-flex max-w-full items-center gap-1.5 rounded-md border bg-card px-1.5 align-middle text-[0.9em] leading-snug";
  const body = <><Dot color={card.status?.color} />{card.label && <span className="font-mono text-muted-foreground">{card.label}</span>}<span className={cn("truncate", card.done && "text-muted-foreground line-through")}>{card.title}</span></>;
  const about = { title: [card.status?.name, card.title].filter(Boolean).join(": "), "data-say": card.title };
  return card.id ? <button type="button" {...about} onClick={() => open(card.id!)} className={cn(look, FOCUS, "hover:border-ring")}>{body}</button> : <span {...about} className={look}>{body}</span>;
}

/** On a line of its own. */
export function LiveCard({ href, children }: { href: string; children?: ReactNode }) {
  const { card, open } = useCard(href);
  if (!card) return <p>{children}</p>;
  if (card.items) return <List card={card} items={card.items} open={open} />;
  const body = (
    <>
      <span className="flex items-center gap-2">
        {card.label && <span className="font-mono text-xs text-muted-foreground">{card.label}</span>}
        {card.status && <Status status={card.status} />}
        {card.note && <span className="ml-auto text-xs text-muted-foreground">{card.note}</span>}
      </span>
      <span className={cn("block font-medium", !card.off && "mt-1.5", card.done && "text-muted-foreground line-through", card.off && "font-normal text-muted-foreground")}>{card.title}</span>
    </>
  );
  const look = "my-3 block w-full rounded-xl border bg-card px-4 py-3 text-left leading-normal";
  // Around the button, because the tour goes through the elements of the text.
  return <div data-say={sayCard(card)}>{card.id ? <button type="button" onClick={() => open(card.id!)} className={cn(look, FOCUS, "transition-colors hover:border-ring motion-reduce:transition-none")}>{body}</button> : <span className={look}>{body}</span>}</div>;
}

function List({ card, items, open }: { card: Card; items: CardItem[]; open(id: string): void }) {
  const row = "flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm leading-normal";
  return (
    <section aria-label={card.title} data-say={sayCard(card)} className="my-3 overflow-hidden rounded-xl border bg-card">
      <p className="m-0! flex items-center gap-2 border-b px-4 py-2 text-sm font-semibold"><ListChecks aria-hidden className="size-4 text-muted-foreground" /> {card.title} <span className="text-xs font-medium text-muted-foreground tabular-nums">{card.total ?? items.length}</span></p>
      {!items.length && <p className="m-0! px-4 py-3 text-sm text-muted-foreground">{card.note ?? "Nothing here right now."}</p>}
      {items.length > 0 && (
        <ul className="m-0! list-none! divide-y p-0!">
          {items.map((i, n) => {
            const body = <><Dot color={i.status?.color} />{i.label && <span className="w-12 shrink-0 font-mono text-xs text-muted-foreground">{i.label}</span>}<span className={cn("min-w-0 flex-1 truncate", i.done && "text-muted-foreground line-through")}>{i.title}</span>{i.status && <span className="sr-only">, {i.status.name}</span>}{i.note && <span className="shrink-0 text-xs text-muted-foreground">{i.note}</span>}</>;
            return <li key={i.id ?? n} className="m-0!">{i.id ? <button type="button" title={i.status?.name} onClick={() => open(i.id!)} className={cn(row, FOCUS, "-outline-offset-2 hover:bg-muted/50")}>{body}</button> : <span className={row}>{body}</span>}</li>;
          })}
        </ul>
      )}
      {card.total !== undefined && <p className="m-0! border-t px-4 py-1.5 text-xs text-muted-foreground">+{card.total - items.length} more</p>}
    </section>
  );
}

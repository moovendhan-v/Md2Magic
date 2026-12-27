import { Languages as Icon, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Canvas } from "@/lib/canvas";
import { englishName, inLanguage, isSame, languagesIn, mainOf, ownName, suggested, translationOf, USUAL } from "@/lib/languages";

/** What reading a file gave. */
export interface Read { text?: string; error?: Error | null }
/** The file that is shown, and the languages it can be read in. */
export interface InLanguages {
  path: string;
  text?: string;
  /** Of the text, where that is known. */
  lang?: string;
  /** Empty, if there is only one. */
  all: string[];
  /** There is no such translation, or it could not be loaded, so this is the main file. */
  missing?: { lang: string; failed: boolean };
  /** It was asked for in this language, so no other one is suggested. */
  asked: boolean;
  choose(lang: string): void;
}

/**
 * Finds the translation of a file. Only what the main file names is asked for. The one before is given until the next one
 * is there, and null while there is nothing to show yet. `useText` reads a file, and nothing without a path.
 */
export function useLanguages(file: string, lang: string | undefined, useText: (path?: string) => Read, onChoose: (file: string, lang?: string) => void): InLanguages | null {
  const first = useText(file);
  const own = useMemo(() => languagesIn(first.text ?? ""), [first.text]);
  // When a translation itself was opened, its main file knows the others.
  const root = lang ? undefined : mainOf(file, own.own);
  const above = useText(root);
  const main = useMemo(() => languagesIn(above.text ?? ""), [above.text]);
  const [from, has] = root && main.others.some((o) => isSame(o, own.own!)) ? [root, main] : [file, own];

  const isMain = !!lang && isSame(lang, own.own ?? USUAL);
  const found = lang && own.others.find((o) => isSame(o, lang));
  const path = found ? translationOf(file, found) : undefined;
  const other = useText(path);
  const waiting = !!lang && !first.error && (first.text === undefined || (!!path && other.text === undefined && !other.error));
  const before = useRef<InLanguages | null>(null);
  const there = other.text !== undefined;
  const now: InLanguages = {
    path: there ? path! : file,
    text: there ? other.text : first.text,
    lang: there ? found : own.own,
    all: has.others.length ? [has.own ?? USUAL, ...has.others] : [],
    missing: lang && !isMain && !there && first.text !== undefined ? { lang, failed: !!found } : undefined,
    asked: !!lang || !!root,
    choose: (to) => onChoose(from, isSame(to, has.own ?? USUAL) ? undefined : to),
  };
  if (waiting) return before.current;
  return (before.current = now);
}

/** Goes on at the same topic in another language: they are in the same order. */
export function useSamePlace(canvas: Canvas | null, lang: string | undefined, active: string, go: (id: string) => void) {
  const at = useRef({ lang, topic: 0 });
  useEffect(() => {
    if (!canvas) return;
    if (at.current.lang === lang) {
      const topic = canvas.topics.findIndex((t) => t.id === active);
      if (topic >= 0) at.current.topic = topic;
      return;
    }
    at.current.lang = lang;
    const topic = canvas.topics[Math.min(at.current.topic, canvas.topics.length - 1)];
    if (topic && at.current.topic) go(topic.id);
  }, [canvas, lang, active]); // eslint-disable-line react-hooks/exhaustive-deps
}

export function LanguageSwitch({ languages, size }: { languages: InLanguages; size?: "lg" }) {
  const { all, lang = USUAL, choose } = languages;
  if (!all.length) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button size={size} variant="outline" className={size ? "px-4" : ""} aria-label={`Language: ${englishName(lang)}`} title="Read it in another language"><Icon /> <span lang={lang}>{ownName(lang)}</span></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-80 w-60 overflow-y-auto">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Read it in</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={all.find((l) => isSame(l, lang)) ?? ""} onValueChange={(to) => { seen(); choose(to); }}>
          {all.map((l) => <DropdownMenuRadioItem key={l} value={l}><bdi lang={l}>{ownName(l)}</bdi> {ownName(l) !== englishName(l) && <span className="text-muted-foreground">{englishName(l)}</span>}</DropdownMenuRadioItem>)}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const SEEN = "md2magic-language";
/** Who has chosen a language, or wanted no other, is not asked again on this visit. */
function seen() {
  try {
    sessionStorage.setItem(SEEN, "yes");
  } catch {} // Private windows may refuse.
}
function wasSeen() {
  try {
    return sessionStorage.getItem(SEEN) === "yes";
  } catch {
    return false;
  }
}

const note = "flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-2.5 text-sm";
/** Says when a translation is missing, or that there is one in the language of the reader. It never changes by itself. */
export function LanguageNotes({ languages }: { languages: InLanguages }) {
  const { all, lang = USUAL, missing, asked, choose } = languages;
  const [closed, setClosed] = useState(wasSeen);
  const other = asked || closed ? undefined : suggested(navigator.languages, lang, all);
  if (missing) {
    return <p role="status" data-unfilmed className={note}>{missing.failed ? `The file names a version in ${englishName(missing.lang)}, but it could not be loaded.` : `There is no ${englishName(missing.lang)} version of this file.`} This is the main file{all.length ? `, in ${englishName(lang)}` : ""}.</p>;
  }
  if (!other) return null;
  const close = () => { seen(); setClosed(true); };
  return (
    <div data-unfilmed className={note}>
      <p className="min-w-0">You can also read this page in {englishName(other)}.</p>
      <div className="flex shrink-0 items-center gap-1">
        <Button size="sm" variant="outline" onClick={() => { close(); choose(other); }}><Icon /> <span {...inLanguage(other)}>{ownName(other)}</span></Button>
        <Button size="icon-sm" variant="ghost" aria-label="Close" onClick={close}><X /></Button>
      </div>
    </div>
  );
}

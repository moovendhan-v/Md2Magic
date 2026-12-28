import { Check, Lock, Play, Square, X } from "lucide-react";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { CopyButton, field, Method, Path } from "@/components/bits";
import { Code, Pre } from "@/components/code";
import { download } from "@/components/menu";
import { addressFor, ServerChoice } from "@/components/server";
import { Button } from "@/components/ui/button";
import { type Answer, type Api, type Example, isObj, type Media, type Operation, type Param, serversOf } from "@/lib/api";
import { code } from "@/lib/code";
import { asInput, choicesOf, type Filling, fromInput } from "@/lib/fill";
import { program } from "@/lib/host";
import { misfits } from "@/lib/fits";
import { useKeys, useServer } from "@/lib/keep";
import { build, isForm, isParts, login, payload, type Payload, type Request } from "@/lib/request";
import { asText, isJson, isStream, paramSample, samplesOf } from "@/lib/sample";
import { cannot, pretty, type Reply, send, sizeWords } from "@/lib/send";
import { shapeOf } from "@/lib/shape";
import { placeWords, schemeWords, statusWords, typeWords } from "@/lib/words";

const keyOf = (p: Param) => `${p.in} ${p.name}`;
function One({ id, name, required, note, choices, value, set, error, hint, long }: { id: string; name: string; required?: boolean; note?: string; choices?: string[]; value: string; set: (v: string) => void; error?: string; hint: string; long?: boolean }) {
  const own = { id, "aria-invalid": !!error, "aria-describedby": `${id}-note`, value };
  return (
    <div>
      <label htmlFor={id} className="flex flex-wrap items-baseline gap-x-2 text-sm"><span className="font-mono font-medium [overflow-wrap:anywhere]">{name}</span><span className="text-xs text-muted-foreground">{hint}</span>{required && <span className="text-xs font-medium text-changed">required</span>}</label>
      {choices ? <select {...own} onChange={(e) => set(e.target.value)} className={`${field} mt-1 dark:[&>option]:bg-popover`}><option value="">{required ? "Choose…" : "Leave it out"}</option>{choices.map((c) => <option key={c}>{c}</option>)}</select>
        : long ? <textarea {...own} rows={3} spellCheck={false} onChange={(e) => set(e.target.value)} className={`${field} mt-1 h-auto py-2 font-mono text-[13px]`} />
        : <input {...own} spellCheck={false} autoComplete="off" onChange={(e) => set(e.target.value)} className={`${field} mt-1`} />}
      <p id={`${id}-note`} className={`mt-1 text-xs ${error ? "text-destructive" : "line-clamp-2 text-muted-foreground"}`}>{error ?? note}</p>
    </div>
  );
}
const Box = ({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) => <fieldset className="border-t pt-4"><legend className="sr-only">{title}</legend><div className="mb-3 flex min-h-8 items-center justify-between gap-3"><p aria-hidden className="text-sm font-semibold">{title}</p>{aside}</div><div className="space-y-3.5">{children}</div></fieldset>;

export function Try({ api, op, place, from, onClose }: { api: Api; op: Operation; place: string; from?: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const servers = serversOf(api, op);
  const [choice, setChoice] = useServer(place, servers[0]?.url);
  const practice = choice.index === -1;
  const server = practice ? addressFor(servers, { ...choice, index: 0 }, from) : addressFor(servers, choice, from);
  const [keys, setKey, forget] = useKeys(place, server);
  const ways = op.needs.filter((n) => n.length);
  const [way, setWay] = useState(0);
  const [params, setParams] = useState<Record<string, string>>(() => Object.fromEntries(op.params.filter((p) => p.required || p.examples.length).map((p) => [keyOf(p), asInput(paramSample(api.root, p))])));
  const [mediaAt, setMediaAt] = useState(0);
  const media = op.body?.media[mediaAt];
  const samples = useMemo(() => (media ? samplesOf(api.root, media, "send") : []), [api, media]);
  const textFor = (m: Media | undefined, i: number) => { const e = m && samplesOf(api.root, m, "send")[i]; return e ? asText(api.root, m, e.value, e.raw) : ""; };
  const fieldsFor = (m: Media | undefined, i: number): Record<string, string> => { const v = m && samplesOf(api.root, m, "send")[i]?.value; return isObj(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== "(file)").map(([k, x]) => [k, asInput(x)])) : {}; };
  const [example, setExample] = useState(0);
  const [text, setText] = useState(() => textFor(media, 0));
  const [fields, setFields] = useState(() => fieldsFor(media, 0));
  const [files, setFiles] = useState<Record<string, File>>({});
  const [asked, setAsked] = useState(false);
  const [busy, setBusy] = useState<AbortController>();
  const [reply, setReply] = useState<Reply>();
  const [part, setPart] = useState("");
  const [failed, setFailed] = useState<string>();
  const [practiceAt, setPracticeAt] = useState(0);
  const result = useRef<HTMLDivElement>(null);

  useEffect(() => { const d = dialog.current!; d.showModal(); return () => d.close(); }, []);
  useEffect(() => () => busy?.abort(), [busy]);

  const formShape = media && (isForm(media.type) || isParts(media.type)) && media.schema !== undefined ? shapeOf(api.root, media.schema) : undefined;
  const props = formShape && !formShape.groups.length && formShape.props.length ? formShape.props : undefined;
  const onlyFile = media && !props && samples[0]?.value === "(file)";
  const isFile = (schema: Parameters<typeof shapeOf>[1]) => { const s = shapeOf(api.root, schema); const one = s.kind === "list" && s.items !== undefined ? shapeOf(api.root, s.items) : s; return /binary|file/.test(`${one.format} ${one.type}`); };

  const errors: Record<string, string> = {};
  const filled = new Map<Param, unknown>();
  for (const p of op.params) {
    const f: Filling = fromInput(api.root, p.schema, params[keyOf(p)] ?? "");
    if (!f) { if (p.required) errors[keyOf(p)] = "This is needed."; } else if ("error" in f) errors[keyOf(p)] = f.error;
    else filled.set(p, f.value);
  }
  let body: Payload | undefined;
  if (media) {
    if (props) {
      const value: Record<string, unknown> = {};
      for (const p of props) {
        if (isFile(p.schema)) { if (files[p.name]) value[p.name] = "(file)"; else if (p.required) errors[`body ${p.name}`] = "Choose a file."; continue; }
        const f = fromInput(api.root, p.schema, fields[p.name] ?? "");
        if (!f) { if (p.required) errors[`body ${p.name}`] = "This is needed."; } else if ("error" in f) errors[`body ${p.name}`] = f.error; else value[p.name] = f.value;
      }
      body = payload(api.root, media, value);
      if (body.as === "parts") for (const x of body.parts) if ("file" in x) { x.file = files[x.name]?.name ?? x.file; x.type = undefined; }
    } else if (onlyFile) { body = { as: "file", type: files[""]?.type || (media.type.includes("*") ? "application/octet-stream" : media.type), name: files[""]?.name ?? "file" }; if (!files[""] && op.body!.required) errors.body = "Choose a file."; if (!files[""] && !op.body!.required) body = undefined; }
    else if (text.trim()) {
      if (/[/+]json/i.test(media.type)) try { JSON.parse(text); } catch (e) { errors.body = `This is not JSON yet: ${(e as Error).message}`; }
      body = { as: "text", type: media.type, text };
      if ((isForm(media.type) || isParts(media.type))) try { body = payload(api.root, media, JSON.parse(text)); } catch { errors.body = "Write the fields as JSON."; }
    } else if (op.body!.required) errors.body = "This is needed.";
  }
  const accept = op.answers.filter((a) => /^2/.test(a.status)).flatMap((a) => a.media.map((m) => m.type)).slice(0, 3).join(", ") || undefined;
  const make = (shown: boolean): Request => build(op, { server, params: filled, body, accept, login: ways[way] && login(api.schemes, ways[way], shown ? {} : keys, shown) });
  const request = make(false);
  const wrong = Object.keys(errors).length;
  const stop = practice ? undefined : cannot(request);
  const host = (() => { try { return new URL(server).host; } catch { return undefined; } })();
  const cookies = request.headers.some(([k]) => k === "Cookie");
  const answers = op.answers.flatMap((a): { a: Answer; m?: Media; e?: Example }[] => (a.media.length ? a.media.flatMap((m) => samplesOf(api.root, m, "answer").map((e) => ({ a, m, e }))) : [{ a }]));

  const go = async () => {
    setAsked(true);
    setFailed(undefined);
    if (wrong) { setTimeout(() => dialog.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    if (practice) { setReply(undefined); setPart(""); show(practiceAt); return; }
    if (stop) return;
    const c = new AbortController();
    setBusy(c);
    setReply(undefined);
    setPart("");
    try { setReply(await send(request, files, c.signal, setPart)); }
    catch (e) { if (!c.signal.aborted) setFailed(e instanceof TypeError ? "cors" : (e as Error).message); }
    setBusy(undefined);
    requestAnimationFrame(() => result.current?.scrollIntoView({ block: "nearest" }));
  };
  const show = (i: number) => {
    setPracticeAt(i);
    const x = answers[i];
    if (!x) return setFailed("The file has no answer for this endpoint, so there is nothing to show.");
    const t = x.m && x.e ? asText(api.root, x.m, x.e.value, x.e.raw) : "";
    setReply({ status: Number(x.a.status.replace(/x/gi, "0")) || 200, words: "", ms: 0, headers: x.m ? [["content-type", x.m.type]] : [], type: x.m?.type ?? "", text: t, size: t.length });
  };
  // Does the answer fit the file? Only JSON can be looked at.
  const fits = useMemo(() => {
    if (!reply?.text || practice || reply.cut || !isJson(reply.type) || isStream(reply.type)) return undefined;
    const s = String(reply.status);
    const a = op.answers.find((x) => x.status === s) ?? op.answers.find((x) => x.status.toUpperCase() === `${s[0]}XX`) ?? op.answers.find((x) => x.status === "default");
    if (!a) return [`The file does not say that it can answer ${s}`];
    const m = a.media.find((x) => x.type.split(";")[0].toLowerCase() === reply.type.split(";")[0].trim().toLowerCase()) ?? a.media.find((x) => isJson(x.type));
    if (m?.schema === undefined) return undefined;
    try { return misfits(api.root, m.schema, JSON.parse(reply.text), "answer"); } catch { return ["The answer says that it is JSON, but it is not"]; }
  }, [reply, practice, op, api]);
  const err = (k: string) => (asked ? errors[k] : undefined);

  return (
    <dialog ref={dialog} aria-label={`Try ${op.title}`} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === dialog.current) onClose(); }} className="m-0 ml-auto h-dvh max-h-none w-full max-w-none bg-background text-foreground shadow-2xl backdrop:bg-black/50 md:w-[min(94vw,68rem)] md:border-l">
      <form className="grid h-full grid-rows-[auto_1fr_auto]" noValidate onSubmit={(e) => { e.preventDefault(); void go(); }}>
        <header className="flex min-h-14 items-center gap-3 border-b px-4 sm:px-6"><Method method={op.method} className="text-sm" /><h2 className="min-w-0 flex-1 truncate font-mono text-sm"><Path path={op.path} /></h2><Button type="button" variant="ghost" size="icon" aria-label="Close" onClick={onClose}><X /></Button></header>
        <div className="min-h-0 overflow-y-auto md:grid md:grid-cols-2 md:overflow-hidden">
          <div className="relative space-y-6 p-4 sm:p-6 md:overflow-y-auto">
            <ServerChoice servers={servers} choice={choice} set={(c) => { busy?.abort(); setReply(undefined); setFailed(undefined); setChoice(c); }} from={from} practice />
            {ways.length > 0 && !practice && <Box title="Login" aside={Object.values(keys).some(Boolean) && <Button type="button" variant="ghost" size="sm" onClick={forget}>Forget it</Button>}>
              {ways.length > 1 && <div role="group" aria-label="Ways to log in" className="flex flex-wrap gap-1.5">{ways.map((w, i) => <button key={i} type="button" aria-pressed={i === way} onClick={() => setWay(i)} className={`rounded-lg border px-2.5 py-1 text-sm ${i === way ? "border-api bg-api/10 font-medium" : "text-muted-foreground hover:text-foreground"}`}>{w.map((n) => n.scheme).join(" and ")}</button>)}</div>}
              {ways[way]?.map((n) => {
                const s = api.schemes.find((x) => x.id === n.scheme);
                if (!s || s.type === "mutualTLS") return <p key={n.scheme} className="text-sm text-muted-foreground">{n.scheme}: this needs {s ? schemeWords(s) : "a login that the file does not explain"}, which can't be given here.</p>;
                const basic = s.type === "http" && s.scheme === "basic";
                return <label key={n.scheme} className="block text-sm"><span className="font-medium">{n.scheme}</span> <span className="text-xs text-muted-foreground">{schemeWords(s)}</span><input type="password" autoComplete="off" data-1p-ignore data-lpignore="true" value={keys[n.scheme] ?? ""} onChange={(e) => setKey(n.scheme, e.target.value)} placeholder={basic ? "name:password" : "Paste it here"} className={`${field} mt-1`} /></label>;
              })}
              <p className="flex gap-2 text-xs text-muted-foreground"><Lock className="mt-px size-3.5 shrink-0" /> <span>Goes only to {host ? <strong className="font-medium text-foreground">{host}</strong> : "this server"}. It is kept in this tab until you close or reload it, and nowhere else.</span></p>
            </Box>}
            {(["path", "query", "querystring", "header", "cookie"] as const).map((where) => {
              const some = op.params.filter((p) => p.in === where);
              return some.length > 0 && <Box key={where} title={placeWords(where)}>{some.map((p) => { const k = keyOf(p); const s = shapeOf(api.root, p.schema); return <One key={k} id={`try-${k}`} name={p.name} required={p.required} hint={typeWords(s)} note={s.kind === "list" ? `${p.note ? `${p.note} ` : ""}Put a comma between two values.` : p.note} long={s.kind === "object"} choices={choicesOf(api.root, p.schema)} value={params[k] ?? ""} set={(v) => setParams({ ...params, [k]: v })} error={err(k)} />; })}</Box>;
            })}
            {media && <Box title="What to send" aside={<span className="flex min-w-0 gap-1">
              {op.body!.media.length > 1 && <select aria-label="Form" className={`${field} h-8 w-auto max-w-44`} value={mediaAt} onChange={(e) => { const i = Number(e.target.value); setMediaAt(i); setExample(0); setText(textFor(op.body!.media[i], 0)); setFields(fieldsFor(op.body!.media[i], 0)); setFiles({}); }}>{op.body!.media.map((m, i) => <option key={m.type} value={i}>{m.type}</option>)}</select>}
              {samples.length > 1 && <select aria-label="Example" className={`${field} h-8 w-auto max-w-44`} value={example} onChange={(e) => { const i = Number(e.target.value); setExample(i); setText(textFor(media, i)); setFields(fieldsFor(media, i)); }}>{samples.map((s, i) => <option key={i} value={i}>{s.name}</option>)}</select>}
            </span>}>
              {props ? props.map((p) => isFile(p.schema) ? <label key={p.name} className="block text-sm"><span className="font-mono font-medium">{p.name}</span> {p.required && <span className="text-xs font-medium text-changed">required</span>}<input type="file" aria-invalid={!!err(`body ${p.name}`)} onChange={(e) => { const f = e.target.files?.[0]; const next = { ...files }; if (f) next[p.name] = f; else delete next[p.name]; setFiles(next); }} className="mt-1 block w-full text-sm file:mr-3 file:h-9 file:rounded-lg file:border file:bg-transparent file:px-3 file:text-foreground" /><span className={`mt-1 block text-xs ${err(`body ${p.name}`) ? "text-destructive" : "text-muted-foreground"}`}>{err(`body ${p.name}`) ?? shapeOf(api.root, p.schema).note}</span></label>
                : <One key={p.name} id={`try-body-${p.name}`} name={p.name} required={p.required} hint={typeWords(shapeOf(api.root, p.schema))} note={shapeOf(api.root, p.schema).note} choices={choicesOf(api.root, p.schema)} long={shapeOf(api.root, p.schema).kind === "object"} value={fields[p.name] ?? ""} set={(v) => setFields({ ...fields, [p.name]: v })} error={err(`body ${p.name}`)} />)
                : onlyFile ? <input type="file" aria-label="The file to send" aria-invalid={!!err("body")} onChange={(e) => { const f = e.target.files?.[0]; setFiles(f ? { "": f } : {}); }} className="block w-full text-sm file:mr-3 file:h-9 file:rounded-lg file:border file:bg-transparent file:px-3 file:text-foreground" />
                : <textarea aria-label="The body" aria-invalid={!!errors.body} spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} rows={Math.min(22, Math.max(6, text.split("\n").length + 1))} wrap="off" className={`${field} h-auto resize-y py-2.5 font-mono text-[13px] leading-[1.6]`} />}
              {errors.body && (asked || text) && <p role="alert" className="text-xs text-destructive">{errors.body}</p>}
            </Box>}
          </div>
          <div ref={result} aria-live="polite" className="relative flex min-h-60 min-w-0 flex-col border-t bg-card md:overflow-y-auto md:border-t-0 md:border-l">
            {reply ? <Result reply={reply} fits={fits} pick={practice && answers.length > 1 ? <select aria-label="Which answer" className={`${field} h-8 w-auto max-w-56`} value={practiceAt} onChange={(e) => show(Number(e.target.value))}>{answers.map((x, i) => <option key={i} value={i}>{x.a.status}{x.e && answers.filter((y) => y.a === x.a).length > 1 ? ` ${x.e.name}` : ` ${statusWords(x.a.status)}`}</option>)}</select> : undefined} practice={practice} />
              : failed ? <div role="alert" className="p-5 text-sm sm:p-6"><p className="text-base font-semibold">{failed === "cors" ? "The browser got no answer that it may show" : "It was not sent"}</p>{failed === "cors" ? <><p className="mt-2 text-muted-foreground">Either nobody answers at {host}, or this API does not allow other websites to call it. That is called CORS, and many APIs only allow their own website.</p><p className="mt-2 text-muted-foreground">If it is your API, let it answer with the header <code className="font-mono text-foreground">Access-Control-Allow-Origin: {location.origin}</code>. If not, copy the command and run it in a terminal, where this does not matter.</p><CopyButton type="button" variant="outline" className="mt-4" text={() => code(make(true), "curl")}>Copy as cURL</CopyButton></> : <p className="mt-2 text-muted-foreground">{failed}</p>}</div>
              : busy ? part ? <Pre><Code text={part} /></Pre> : <p className="p-6 text-sm text-muted-foreground">Waiting for {host}…</p>
              : <div className="p-5 sm:p-6"><p className="text-sm font-semibold">{practice ? "This would be sent" : "This will be sent"}</p><pre className="mt-3 font-mono text-[12.5px] leading-[1.6] [overflow-wrap:anywhere] whitespace-pre-wrap">{code(make(true), "http")}</pre></div>}
          </div>
        </div>
        <footer className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t px-4 py-3 sm:px-6">
          {busy ? <Button type="button" variant="outline" className="h-10 px-4" onClick={() => busy.abort()}><Square /> Stop</Button> : <Button type="submit" className="h-10 px-4" disabled={!!stop}><Play /> {practice ? "Show the answer" : "Send"}</Button>}
          <p className="min-w-0 flex-1 text-sm text-muted-foreground max-sm:order-first max-sm:basis-full">{asked && wrong ? <span role="alert" className="text-destructive">{wrong === 1 ? "One field is" : `${wrong} fields are`} not right yet.</span> : stop ? stop : practice ? `Nothing leaves ${program() ?? "your browser"}.` : <>To <strong className="font-medium text-foreground">{host}</strong>, straight from {program() ?? "your browser"}.{!/^(GET|HEAD|OPTIONS|QUERY)$/.test(op.method) && " It can change real data."}{cookies && !program() && " A browser does not let a page send cookies, so they are left out."}</>}</p>
          <CopyButton type="button" variant="ghost" title="With YOUR_TOKEN in the place of your token" text={() => code(make(true), "curl")}>Copy as cURL</CopyButton>
        </footer>
      </form>
    </dialog>
  );
}

function Result({ reply: r, fits, pick, practice }: { reply: Reply; fits?: string[]; pick?: ReactNode; practice: boolean }) {
  const [tab, setTab] = useState<"body" | "headers">("body");
  const [url, setUrl] = useState<string>();
  // Only pictures are shown. Anything else, such as SVG or HTML, could have a script in it.
  const picture = r.blob && /^image\/(png|jpe?g|gif|webp|avif)/i.test(r.type);
  useEffect(() => { if (!r.blob || !picture) return; const u = URL.createObjectURL(r.blob); setUrl(u); return () => URL.revokeObjectURL(u); }, [r, picture]);
  const text = useMemo(() => (r.text === undefined ? undefined : pretty(r.text, r.type)), [r]);
  const good = r.status < 400;
  return (
    <>
      <div className="flex min-h-12 flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-1.5 text-sm"><strong className={`font-mono font-semibold ${good ? "text-added" : "text-removed"}`}>{r.status}</strong><span className="text-muted-foreground">{r.words || statusWords(String(r.status))}{practice ? ", from the examples" : `, ${r.ms} ms, ${sizeWords(r.size)}`}</span><span className="ml-auto">{pick}</span></div>
      <div className="flex items-center gap-1 border-b px-2 py-1">{(["body", "headers"] as const).map((t) => <Button key={t} type="button" size="sm" variant="ghost" aria-pressed={tab === t} className={tab === t ? "bg-muted" : "text-muted-foreground"} onClick={() => setTab(t)}>{t === "body" ? "Answer" : `Headers (${r.headers.length})`}</Button>)}{text && tab === "body" && <CopyButton type="button" variant="ghost" size="sm" className="ml-auto text-muted-foreground" text={text}>Copy</CopyButton>}</div>
      {fits && (fits.length ? <details className="border-b bg-changed/10 text-sm"><summary className="cursor-pointer px-4 py-2 font-medium">The answer does not fit the file{fits.length > 1 && ` (${fits.length} things)`}</summary><ul className="space-y-1 px-4 pb-3 text-muted-foreground">{fits.map((f) => <li key={f} className="[overflow-wrap:anywhere]">{f}.</li>)}</ul></details> : <p className="flex items-center gap-1.5 border-b px-4 py-2 text-sm text-muted-foreground"><Check className="size-4 text-added" /> The answer fits the file</p>)}
      {r.from && <p className="border-b px-4 py-2 text-xs text-muted-foreground [overflow-wrap:anywhere]">It sent {program() ? "us" : "the browser"} on to {r.from}</p>}
      {tab === "headers" ? <dl className="divide-y px-4 text-sm">{r.headers.map(([k, v], i) => <div key={i} className="py-2"><dt className="font-mono font-medium">{k}</dt><dd className="font-mono text-muted-foreground [overflow-wrap:anywhere]">{v}</dd></div>)}{!practice && !program() && <p className="py-3 text-xs text-muted-foreground">A browser only shows the headers that the API allows it to show.</p>}</dl>
        : text !== undefined ? text ? <><Pre className="flex-1"><Code text={text} plain={!/json|event-stream/i.test(r.type)} /></Pre>{r.cut && <p className="border-t p-3 text-xs text-muted-foreground">Only the first part is shown, because it is so long.</p>}</> : <p className="p-5 text-sm text-muted-foreground">The answer has no body.</p>
        : <div className="p-5 text-sm">{url && <img src={url} alt="The answer" className="mb-4 max-h-96 max-w-full rounded-lg border" />}<p className="text-muted-foreground">{r.type}, {sizeWords(r.size)}</p>{r.blob && <Button type="button" variant="outline" className="mt-3" onClick={() => download(r.blob!, `answer.${r.type.split(/[/;+]/)[1] || "bin"}`)}>Save it</Button>}</div>}
    </>
  );
}

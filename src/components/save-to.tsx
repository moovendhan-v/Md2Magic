import { useEffect, useRef, useState } from "react";
import { useDark } from "@/components/theme";
import { Window } from "@/components/window";
import { forgetFiles, HUB, opened, setOpened } from "@/lib/repo";

/** Saves the text in the repository of all apps. The frame of Md2Magic does it, because it has the login; here nothing can write there. */
export function SaveTo({ name, text, extras, make, onClose }: { /** For a file that is not in the repository yet. */ name: string; text: string; /** What can be saved beside it, in words, and how it is made. */ extras?: string; make?: () => Promise<{ name: string; data: Blob }[]>; onClose: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [late, setLate] = useState(false);
  // What is saved is what was here when the button was pressed.
  const [what] = useState(() => ({ name, text, extras, path: opened()?.path, base: opened()?.base }));
  const does = useRef({ make, onClose });
  useEffect(() => { does.current = { make, onClose }; });
  const dark = useDark();
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), 25_000);
    const hear = (e: MessageEvent) => {
      const to = frame.current?.contentWindow;
      if (!to || e.source !== to || e.origin !== HUB) return;
      if (e.data?.type === "md2magic:ready") { clearTimeout(timer); setReady(true); }
      else if (e.data?.type === "md2magic:close") does.current.onClose();
      else if (e.data?.type === "md2magic:saved" && typeof e.data.path === "string") { setOpened(e.data.path, what.text); forgetFiles(); }
      else if (e.data?.type === "md2magic:extras") {
        (does.current.make?.() ?? Promise.reject(new Error("There is nothing more to save."))).then((files) => to.postMessage({ type: "md2magic:extras", files }, HUB), (why: Error) => to.postMessage({ type: "md2magic:extras", error: why.message }, HUB));
      }
    };
    window.addEventListener("message", hear);
    return () => { clearTimeout(timer); window.removeEventListener("message", hear); };
  }, [what]);
  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: "md2magic:shelf", mode: "save", dark, file: what }, HUB);
  }, [ready, dark, what]);
  return (
    <Window title="Save to GitHub" onClose={onClose}>
      <div className="relative -m-5 h-[27rem] max-h-[70dvh]">
        <iframe ref={frame} src={`${HUB}/shelf`} title="Save to GitHub, by Md2Magic" className={`size-full border-0 ${ready ? "" : "opacity-0"}`} />
        {!ready && <p role="status" className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">{late ? "Md2Magic doesn't answer. Are you online?" : "Opening your repository"}</p>}
      </div>
    </Window>
  );
}

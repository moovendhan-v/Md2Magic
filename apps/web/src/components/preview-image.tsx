import { Fragment } from "react";

const SIZES = [
  { name: "Story", shape: "aspect-[9/16]", box: "col-start-1 row-span-2", title: "text-[15cqw]", text: "text-[7cqw]" },
  { name: "Square post", shape: "aspect-square", box: "col-start-2", title: "text-[12.5cqw]", text: "text-[5.6cqw]" },
  { name: "Thumbnail", shape: "aspect-video", box: "col-start-2", title: "text-[9.6cqw]", text: "text-[4cqw]" },
];
const setting = (text: string, name: string) => new RegExp(`^${name}:\\s*"?([^"\\n]+)`, "m").exec(text)?.[1].trim();

/** The same words in three sizes. */
export function ImagePreview({ text }: { text: string }) {
  const body = text.replace(/^---\n[\s\S]*?\n---/, "").split("\n").map((l) => l.trim()).filter(Boolean);
  const title = body.find((l) => /^#+\s/.test(l))?.replace(/^#+\s+/, "") ?? "";
  const after = (name: string) => body.find((l) => l.startsWith(`@${name} `))?.slice(name.length + 2);
  const words = body.filter((l) => !/^[#@]/.test(l)).join(" ");
  const accent = setting(text, "accent");
  const color = accent && /^#[\da-f]{6}$/i.test(accent) ? accent : "#e879f9";
  const label = after("label"), button = after("button"), handle = setting(text, "handle");
  return (
    <div data-build="blocks" className="mx-auto grid w-full max-w-xl grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-3 sm:gap-4">
      {SIZES.map((s) => (
        <figure key={s.name} className={s.box}>
          <div className={`@container ${s.shape} overflow-hidden rounded-lg bg-zinc-950 text-white shadow-[0_24px_48px_-12px_rgb(0_0_0/.45)]`}>
            <div className="flex h-full flex-col justify-center gap-[4cqw] p-[8cqw]">
              {label && <p className={`${s.text} leading-none font-semibold`} style={{ color }}>{label}</p>}
              <p className={`${s.title} font-display leading-[1.02] font-extrabold tracking-tight text-balance`}>
                {title.split(/\*\*(.+?)\*\*/).map((part, i) => <Fragment key={i}>{i % 2 ? <span style={{ color }}>{part}</span> : part}</Fragment>)}
              </p>
              {words && <p className={`${s.text} leading-snug text-zinc-300`}>{words}</p>}
              {button && s.name !== "Thumbnail" && <p className={`${s.text} self-start rounded-[2.4cqw] px-[4.5cqw] py-[2.6cqw] leading-none font-semibold text-zinc-950`} style={{ background: color }}>{button}</p>}
              {handle && s.name === "Story" && <p className={`${s.text} text-zinc-400`}>{handle}</p>}
            </div>
          </div>
          <figcaption className="mt-1.5 text-sm font-medium">{s.name}</figcaption>
        </figure>
      ))}
    </div>
  );
}

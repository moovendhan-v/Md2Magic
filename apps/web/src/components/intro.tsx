import { Play } from "lucide-react";
import { useState } from "react";

const FILM = "NH10k1XXHZ4";

/** The film about Md2Magic, on YouTube. Nothing is asked of YouTube before someone presses Play. */
export function Intro() {
  const [plays, setPlays] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden rounded-xl border bg-zinc-950">
      {plays ? (
        <iframe
          ref={(frame) => frame?.focus()}
          src={`https://www.youtube-nocookie.com/embed/${FILM}?autoplay=1&rel=0`}
          title="The film about Md2Magic, with the spoken words on screen"
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          className="absolute inset-0 size-full"
        />
      ) : (
        <button type="button" onClick={() => setPlays(true)} className="group absolute inset-0 cursor-pointer text-left outline-none focus-visible:ring-3 focus-visible:ring-white focus-visible:ring-inset">
          <img src="/_md2magic/shots/intro.webp" alt="" width={1920} height={1080} loading="lazy" className="size-full" />
          <span className="absolute bottom-[8%] left-[7.3%] flex h-12 items-center gap-3 rounded-lg bg-white px-5 font-medium text-zinc-950 shadow-lg transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none sm:h-14 sm:px-6 sm:text-lg">
            <Play className="size-5 fill-current" aria-hidden /> Play the film, 1:48
          </span>
        </button>
      )}
    </div>
  );
}

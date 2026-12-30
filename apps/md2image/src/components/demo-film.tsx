import { Play } from "lucide-react";
import { useRef, useState } from "react";

/** A recording of the app with a voice. Nothing of it is loaded before someone presses Play, apart from its first picture. */
export function DemoFilm() {
  const film = useRef<HTMLVideoElement>(null);
  const [begun, setBegun] = useState(false);
  const play = () => { setBegun(true); film.current?.focus(); void film.current?.play().catch(() => {}); };
  return (
    <div className="relative overflow-hidden rounded-2xl bg-field p-2 sm:p-4">
      <video ref={film} poster="/film/demo.webp" preload="none" controls={begun} playsInline aria-label="A blog post becomes an infographic, a story and a thumbnail in the md2image app" className="block aspect-[12/7] w-full rounded-xl bg-zinc-950 outline-none focus-visible:ring-3 focus-visible:ring-white">
        <source src="/film/demo.mp4" type="video/mp4" />
        <track kind="captions" src="/film/demo.vtt" srcLang="en" label="English" default />
      </video>
      {!begun && (
        <button type="button" onClick={play} aria-label="Play the film" className="group absolute inset-0 grid place-items-center outline-none">
          <span className="grid size-20 place-items-center rounded-full bg-zinc-950 text-white shadow-2xl transition-transform duration-300 group-hover:scale-110 group-focus-visible:ring-4 group-focus-visible:ring-white motion-reduce:transition-none sm:size-24"><Play className="ml-1 size-8 fill-current sm:size-10" /></span>
        </button>
      )}
    </div>
  );
}

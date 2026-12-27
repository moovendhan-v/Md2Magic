/** Music below the voice. The three were made for Md2Magic, and anyone may use them in their videos. */
export const MUSIC = [["calm", "Calm"], ["focus", "Focus"], ["bright", "Bright"]] as const;
export const musicUrl = (id: string) => `/_md2magic/music/${id}.ogg`;

/** So that every word stays clear, and what it is when nobody speaks. */
const [BELOW, ALONE] = [0.13, 0.42];

/** It plays in this tab, so it is recorded together with the voice. */
export function playMusic(url: string, speaking: boolean) {
  const audio = Object.assign(new Audio(url), { loop: true, volume: 0 });
  let aim = speaking ? BELOW : ALONE;
  const timer = setInterval(() => {
    const next = audio.volume + (aim - audio.volume) * 0.12;
    audio.volume = Math.max(0, Math.min(1, Math.abs(next - aim) < 0.005 ? aim : next));
  }, 50);
  const playing = audio.play().then(() => true, () => false);
  return {
    /** Whether it can be played at all. */
    playing,
    speaking: (is: boolean) => void (aim = is ? BELOW : ALONE),
    fade: () => void (aim = 0),
    stop: () => {
      clearInterval(timer);
      audio.pause();
      audio.removeAttribute("src");
    },
  };
}

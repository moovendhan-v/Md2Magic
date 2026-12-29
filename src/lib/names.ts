/** What the settings are called, for people. */
export type Named = readonly (readonly [id: string, name: string])[];
/** The small model makes speech faster than it is said. The large one sounds best, and many computers need longer for a sentence than it lasts. */
export const FAST: Named = [["eleanor", "Eleanor, calm"], ["otis", "Otis, deep"], ["edith", "Edith, soft"], ["frank", "Frank, rough"]];
export const BEST: Named = [["af_heart", "Heart, American"], ["am_michael", "Michael, American"], ["bf_emma", "Emma, British"], ["bm_george", "George, British"]];
export const isFast = (voice: string) => FAST.some(([id]) => id === voice);
export const MUSIC: Named = [["none", "No music"], ["calm", "Calm"], ["focus", "Focus"], ["bright", "Bright"]];
export const FORMATS: Named = [["wide", "Wide 16:9"], ["square", "Square 1:1"], ["tall", "Tall 9:16"]];
export const THEMES: Named = [["light", "Light"], ["dark", "Dark"]];

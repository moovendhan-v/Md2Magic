/**
 * Loads a film as a whole, and gives an address that plays it. Safari only plays from a server that sends parts of a file,
 * which the place where the website's files are does not.
 */
export async function loadFilm(src: string, signal: AbortSignal): Promise<string> {
  const answer = await fetch(src, { signal });
  if (!answer.ok) throw new Error(`${src}: ${answer.status}`);
  return URL.createObjectURL(await answer.blob());
}

/* A text that the front page passes on to the app, which starts a document with it. */
let given = "";
export const handOver = (text: string) => { given = text; };
export const takeOver = () => { const text = given; given = ""; return text; };

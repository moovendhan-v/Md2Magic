/** Stands in for DOMPurify, which needs a page. The text that is checked is never shown. */
const same = (text: string) => text;
export default Object.assign(() => ({}), { sanitize: same, addHook: () => undefined, removeHook: () => undefined, isSupported: false });

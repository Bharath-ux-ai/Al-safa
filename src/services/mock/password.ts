/** Keeps typed passwords out of localStorage. NOT secure: real auth belongs on a server. */
export function hashPassword(input: string) {
  let h = 0x811c9dc5;
  for (const ch of `al-safa:${input}`) h = Math.imul(h ^ ch.codePointAt(0)!, 0x01000193) >>> 0;
  return h.toString(36);
}

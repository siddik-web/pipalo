const hex = (b: ArrayBuffer) => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');

export const newSalt = () => hex(crypto.getRandomValues(new Uint8Array(16)).buffer);

export async function hashPin(pin: string, salt: string): Promise<string> {
  if (crypto.subtle) return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + pin)));
  let h = 2166136261;
  for (const ch of salt + pin) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return 'f' + (h >>> 0).toString(16);
}

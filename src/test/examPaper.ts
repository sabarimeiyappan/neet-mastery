export interface PaperQ {
  n: number;                       // 1 to 180
  s: string;                       // subject
  c: string;                       // chapter
  t: string;                       // question text
  o: [string, string, string, string];
}

const fromBase64 = (s: string) => Uint8Array.from(atob(s.trim()), (c) => c.charCodeAt(0));

/** The encrypted paper is a normal static file. It is useless without the key, which Firestore releases only at the start time. */
export async function fetchEncryptedPaper(): Promise<ArrayBuffer> {
  const res = await fetch('/paper.enc', { cache: 'force-cache' });
  if (!res.ok) throw new Error('paper-missing');
  return res.arrayBuffer();
}

export async function decryptPaper(buf: ArrayBuffer, keyBase64: string): Promise<PaperQ[]> {
  const raw = new Uint8Array(buf);
  const iv = raw.slice(0, 12);
  const data = raw.slice(12); // ciphertext followed by the 16-byte GCM tag
  const key = await crypto.subtle.importKey('raw', fromBase64(keyBase64) as BufferSource, 'AES-GCM', false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, data as BufferSource);
  return (JSON.parse(new TextDecoder().decode(plain)) as { q: PaperQ[] }).q;
}

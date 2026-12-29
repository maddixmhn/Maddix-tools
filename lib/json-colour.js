// JSON as safe HTML with colours, in one pass: a second pass would paint inside the first one's tags.
const safe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function colourJson(json) {
  let out = '', last = 0;
  for (const m of json.matchAll(/("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/g)) {
    const tone = m[1] ? (m[2] ? 'ink' : 'ok') : m[3] ? 'no' : 'warn', word = m[1] || m[0];
    out += `${safe(json.slice(last, m.index))}<span style="color:var(--${tone})${m[2] ? ';font-weight:600' : ''}">${safe(word)}</span>${m[2] || ''}`;
    last = m.index + m[0].length;
  }
  return out + safe(json.slice(last));
}

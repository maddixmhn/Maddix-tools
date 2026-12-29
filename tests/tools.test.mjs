import assert from 'node:assert/strict';
import fs from 'node:fs';
import test, { afterEach } from 'node:test';
import { asnRanges, cdnRanges, esc, geo, whois } from '../lib/net.js';

const root = new URL('../', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, root), 'utf8');
const files = fs.readdirSync(new URL('tools/', root)).filter((f) => f.endsWith('.js'));
const real = globalThis.fetch;
afterEach(() => { globalThis.fetch = real; });
const answer = (body, status = 200) => {
  globalThis.fetch = async (url) => { answer.url = String(url); return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }); };
};

test('every listed tool has a file and draws itself in both languages', async () => {
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  const ids = [...new Set([...read('catalog.js').matchAll(/\bid: '([a-z0-9-]+)', cat:/g)].map((m) => m[1]))];
  assert.ok(ids.length > 80);
  for (const id of ids) {
    const { default: render } = await import(new URL(`tools/${id}.js`, root));
    for (const lang of ['en', 'fa']) assert.ok((await render(lang)).length > 50, `${id} ${lang}`);
  }
});

test('no tool calls a service that refuses browsers', () => {
  const dead = /https?:\/\/(ip-api\.com|ipapi\.co|api\.vercel\.pizza|ipverse\.net|www\.cloudflare\.com\/ips)/;
  assert.deepEqual(files.filter((f) => dead.test(read(`tools/${f}`))), []);
});

test('geo reads the address, network and time zone', async () => {
  answer({ success: true, ip: '1.1.1.1', country: 'Australia', country_code: 'AU', city: 'Brisbane', latitude: 0, longitude: 153, connection: { asn: 13335, isp: 'Cloudflare' }, timezone: { id: 'Australia/Brisbane' } });
  const d = await geo('1.1.1.1');
  assert.equal(d.asn, 'AS13335');
  assert.equal(d.coords, '0, 153');
  answer({ success: false, message: 'Invalid IP address' });
  await assert.rejects(geo('x'), /Invalid IP/);
});

test('geo asks the second service when the first is over its limit', async () => {
  globalThis.fetch = async (url) => (String(url).includes('ipwho.is')
    ? new Response('', { status: 429 })
    : Response.json({ ip: '1.1.1.1', country: 'Australia', country_code: 'AU', asn: 13335, organization_name: 'CLOUDFLARENET', latitude: '-33.4', longitude: '143.2', timezone: 'Australia/Sydney' }));
  assert.deepEqual(await geo('1.1.1.1'), { ip: '1.1.1.1', country: 'Australia', countryCode: 'AU', city: null, isp: 'CLOUDFLARENET', asn: 'AS13335', coords: '-33.4, 143.2', timezone: 'Australia/Sydney' });
});

test('geo leaves out a position the second service does not know', async () => {
  globalThis.fetch = async (url) => (String(url).includes('ipwho.is') ? new Response('', { status: 429 }) : Response.json({ ip: '1.1.1.1', asn: 13335, latitude: 'nil', longitude: 'nil' }));
  assert.equal((await geo('1.1.1.1')).coords, null);
});

test('whois accepts a pasted link and explains missing registries', async () => {
  answer({ ldhName: 'EXAMPLE.COM', status: ['active'], events: [{ eventAction: 'registration', eventDate: '1995-08-14' }], entities: [{ roles: ['registrar'], vcardArray: ['vcard', [['fn', {}, 'text', 'IANA']]] }], nameservers: [{ ldhName: 'A.NS' }] });
  const text = await whois(' https://www.Example.com/page ');
  assert.equal(answer.url, 'https://rdap.org/domain/example.com');
  assert.match(text, /Registration: 1995-08-14\nregistrar: IANA\nName server: A\.NS/);
  answer({}, 404);
  await assert.rejects(whois('maddix.ir'), /whois\.nic\.ir/);
  await assert.rejects(whois('hello'), /Enter a domain/);
});

test('range lists keep only IPv4 ranges', async () => {
  answer({ ipv4: ['1.1.1.0/24', '<html/>'] });
  assert.deepEqual(await cdnRanges('cloudflare'), ['1.1.1.0/24']);
  answer('# AS1\n1.0.0.0/24\n\n<a href="/x">');
  assert.deepEqual(await asnRanges('AS13335'), ['1.0.0.0/24']);
  assert.match(answer.url, /\/13335\//);
});

test('esc makes text from a service safe in HTML', () => assert.equal(esc('<img onerror="x">'), '&#60;img onerror=&#34;x&#34;&#62;'));

test('every colour a tool names exists', () => {
  const css = read('styles.css');
  const known = new Set([...css.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  const lost = files.flatMap((f) => { const s = read(`tools/${f}`); return [...s.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((m) => m[1]).filter((v) => !known.has(v) && !s.includes(`${v}:`)).map((v) => `${f} ${v}`); });
  assert.deepEqual([...new Set(lost)], []);
});

test('Persian texts are chosen, not skipped by a comma', () => {
  assert.deepEqual(files.filter((f) => /(?<![\w$.\])])\((f|fa|isFa), ?['"`]/.test(read(`tools/${f}`))), []);
});

test('coloured JSON is the same JSON, and a tag in it stays text', async () => {
  const { colourJson } = await import('../lib/json-colour.js');
  const src = JSON.stringify({ a: 1.5, b: '<img onerror=1>', c: [true, null], 'd 2': '"x": 3' }, null, 2);
  const html = colourJson(src);
  assert.ok(!html.includes('<img'));
  assert.equal(html.replace(/<\/?span[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), src);
});

test('the subdomain finder asks for every name once', async () => {
  const s = read('tools/subdomain-finder.js');
  assert.match(s, /\}\)\(next\+\+\)/);
});

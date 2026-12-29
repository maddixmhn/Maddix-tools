// Lookups shared by the tools. Each service answers over HTTPS and allows calls from a browser.
export const CDN_LIST = 'https://raw.githubusercontent.com/seramo/cdn-ip-ranges/main/';
export const ASN_LIST = 'https://raw.githubusercontent.com/ipverse/asn-ip/master/as/';

export const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function get(url, options) {
  const r = await fetch(url, { signal: AbortSignal.timeout(12000), ...options });
  if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
  return r;
}

async function fromIpwho(ip) {
  const d = await (await get(`https://ipwho.is/${encodeURIComponent(ip)}`)).json();
  if (!d.success) throw new Error(d.message || 'Lookup failed');
  const c = d.connection || {};
  return [d.ip, d.country, d.country_code, d.city, c.isp || c.org, c.asn, d.latitude, d.longitude, d.timezone?.id];
}

async function fromGeojs(ip) {
  const d = await (await get(`https://get.geojs.io/v1/ip/geo${ip && `/${encodeURIComponent(ip)}`}.json`)).json();
  if (!d.ip) throw new Error('Lookup failed');
  return [d.ip, d.country, d.country_code, d.city, d.organization_name, d.asn, d.latitude, d.longitude, d.timezone];
}

/** Location and network of an address; without one, of the visitor. The second service answers when the first is over its limit. */
export async function geo(ip = '') {
  const [address, country, countryCode, city, isp, asn, lat, lon, timezone] =
    await fromIpwho(ip).catch((first) => fromGeojs(ip).catch(() => { throw first; }));
  return {
    ip: address, country, countryCode, city: city || null, isp: isp || null, asn: asn ? `AS${asn}` : null,
    coords: lat != null && Number.isFinite(Number(lat)) ? `${lat}, ${lon}` : null, timezone: timezone || null,
  };
}

/** Registration data of a domain as readable text, from the registry itself (RDAP). */
export async function whois(input) {
  const domain = input.trim().toLowerCase().replace(/^[a-z]+:\/\//, '').replace(/[/?#:].*$/, '').replace(/^www\./, '');
  if (!/^[^\s.]+(\.[^\s.]+)+$/.test(domain)) throw new Error('Enter a domain, such as example.com');
  let d;
  try {
    d = await (await get(`https://rdap.org/domain/${encodeURIComponent(domain)}`)).json();
  } catch (e) {
    if (e.status !== 404) throw e;
    const tld = domain.split('.').pop();
    throw new Error(tld === 'ir'
      ? '.ir has no open lookup service. Search at https://whois.nic.ir'
      : `${domain} is not registered, or .${tld} has no open lookup service`);
  }
  const lines = [['Domain', d.ldhName || domain], ['Status', (d.status || []).join(', ')]];
  for (const e of d.events || []) lines.push([e.eventAction[0].toUpperCase() + e.eventAction.slice(1), e.eventDate]);
  for (const e of d.entities || []) {
    const name = e.vcardArray?.[1]?.find((f) => f[0] === 'fn')?.[3];
    if (name) lines.push([(e.roles || ['contact']).join(', '), name]);
  }
  for (const n of d.nameservers || []) lines.push(['Name server', n.ldhName]);
  if (d.secureDNS) lines.push(['DNSSEC', d.secureDNS.delegationSigned ? 'signed' : 'not signed']);
  return lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
}

const isRange = (l) => /^\d{1,3}(\.\d{1,3}){3}\/\d{1,2}$/.test(l);

/** IPv4 ranges a CDN publishes: cloudflare, gcore or fastly. */
export const cdnRanges = async (name) => ((await (await get(`${CDN_LIST}${name}.json`)).json()).ipv4 || []).filter(isRange);

/** IPv4 ranges a network announces, for example AS13335. */
export const asnRanges = async (asn) =>
  (await (await get(`${ASN_LIST}${asn.replace(/\D/g, '')}/ipv4-aggregated.txt`)).text()).split('\n').map((l) => l.trim()).filter(isRange);

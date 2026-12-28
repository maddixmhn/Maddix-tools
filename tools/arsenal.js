// Arsenal: a catalogue of the world's open security tools, each with its GitHub link, live star count and clone command.
// The curated list is the backbone and works offline; the "Newest" tab asks GitHub for what is trending right now, so it never goes stale.
// Nothing runs here: it points at tools, it does not attack anything. Use them only on systems you own or are allowed to test.

// cat keys: recon, web, exploit, redteam, c2, pwn, osint, network, wifi, mobile, cloud, forensics, malware, crypto, defense, lists, frameworks
const CATS = [
  ['recon', '🔎', 'Recon & scanning', 'شناسایی و اسکن'],
  ['web', '🕸️', 'Web & API', 'وب و API'],
  ['exploit', '💥', 'Exploitation', 'بهره‌برداری'],
  ['redteam', '🎯', 'Red team', 'تیم قرمز'],
  ['c2', '📡', 'C2 & implants', 'C2 و ایمپلنت'],
  ['pwn', '🧩', 'Binary & RE', 'باینری و مهندسی معکوس'],
  ['osint', '🌐', 'OSINT', 'اوسینت'],
  ['network', '🔌', 'Network', 'شبکه'],
  ['wifi', '📶', 'Wireless', 'بی‌سیم'],
  ['mobile', '📱', 'Mobile', 'موبایل'],
  ['cloud', '☁️', 'Cloud & container', 'ابر و کانتینر'],
  ['forensics', '🔬', 'Forensics & IR', 'فارنزیک و واکنش'],
  ['malware', '🦠', 'Malware analysis', 'تحلیل بدافزار'],
  ['crypto', '🔐', 'Crypto & passwords', 'رمز و پسورد'],
  ['defense', '🛡️', 'Defence & detection', 'دفاع و شناسایی'],
  ['frameworks', '🤖', 'AI & frameworks', 'هوش مصنوعی و فریم‌ورک'],
  ['skills', '🧠', 'Agent skills', 'اسکیل ایجنت'],
  ['lists', '📚', 'Lists & learning', 'فهرست و یادگیری'],
];

// [owner/repo, category, one-line]. Grounded in GitHub (stars read live), kept to the field's well-known, maintained tools.
const A = [
  // recon
  ['projectdiscovery/nuclei','recon','Fast template-driven vulnerability scanner'],
  ['projectdiscovery/subfinder','recon','Passive subdomain discovery'],
  ['projectdiscovery/httpx','recon','Fast multi-purpose HTTP toolkit'],
  ['projectdiscovery/naabu','recon','Fast port scanner'],
  ['projectdiscovery/katana','recon','Next-generation crawling and spidering'],
  ['owasp-amass/amass','recon','In-depth attack-surface mapping and asset discovery'],
  ['maurosoria/dirsearch','recon','Web path scanner'],
  ['ffuf/ffuf','recon','Fast web fuzzer written in Go'],
  ['OJ/gobuster','recon','Directory, DNS and vhost brute-forcer'],
  ['robertdavidgraham/masscan','recon','Internet-scale port scanner'],
  ['nmap/nmap','recon','The network mapper'],
  ['six2dez/reconftw','recon','Automated recon on a target domain'],
  ['yogeshojha/rengine','recon','Automated reconnaissance framework for the web'],
  ['tomnomnom/waybackurls','recon','Fetch URLs a domain had from the Wayback Machine'],
  ['s0md3v/Arjun','recon','HTTP parameter discovery'],
  // web
  ['sqlmapproject/sqlmap','web','Automatic SQL injection and database takeover'],
  ['commixproject/commix','web','Automated OS command-injection exploitation'],
  ['wpscanteam/wpscan','web','WordPress security scanner'],
  ['OWASP/Nettacker','web','Automated penetration-testing framework'],
  ['chaitin/xray','web','Web security assessment with custom PoCs'],
  ['sullo/nikto','web','Web server scanner'],
  ['zaproxy/zaproxy','web','OWASP ZAP web app security scanner'],
  ['xmendez/wfuzz','web','Web application fuzzer'],
  ['defparam/smuggler','web','HTTP request-smuggling detector'],
  ['epsylon/xsser','web','Automated XSS finder and exploiter'],
  ['s0md3v/XSStrike','web','Advanced XSS detection suite'],
  ['lissy93/web-check','web','All-in-one OSINT of any website'],
  // exploit
  ['swisskyrepo/PayloadsAllTheThings','exploit','Payloads and bypasses for web app security'],
  ['danielmiessler/SecLists','exploit','The security tester word-list companion'],
  ['frohoff/ysoserial','exploit','Java deserialization payloads'],
  ['frohoff/ysoserial','exploit','Java deserialization payload generator'],
  ['SecWiki/windows-kernel-exploits','exploit','Windows privilege-escalation exploits'],
  ['SecWiki/linux-kernel-exploits','exploit','Linux privilege-escalation exploits'],
  ['The-Art-of-Hacking/h4cker','exploit','Huge collection of exploits and references'],
  ['nomi-sec/PoC-in-GitHub','exploit','CVE proof-of-concept index'],
  // red team
  ['A-poc/RedTeam-Tools','redteam','Tools and techniques for red teaming'],
  ['infosecn1nja/Red-Teaming-Toolkit','redteam','Cutting-edge open-source offensive tools'],
  ['samratashok/nishang','redteam','Offensive PowerShell for red teams'],
  ['S1ckB0y1337/Active-Directory-Exploitation-Cheat-Sheet','redteam','AD enumeration and attack methods'],
  ['SpecterOps/BloodHound','redteam','Six degrees of Active Directory attack paths'],
  ['Pennyw0rth/NetExec','redteam','Network execution tool (CrackMapExec successor)'],
  ['fortra/impacket','redteam','Python classes for network protocols'],
  ['GhostPack/Seatbelt','redteam','Host survey for security-relevant settings'],
  ['liamg/traitor','redteam','Automatic Linux privilege escalation'],
  ['carlospolop/PEASS-ng','redteam','Privilege-escalation awesome scripts (linPEAS/winPEAS)'],
  // c2
  ['BishopFox/sliver','c2','Adversary-emulation / C2 framework'],
  ['cobbr/Covenant','c2','.NET command-and-control framework'],
  ['Ne0nd0g/merlin','c2','Cross-platform HTTP/2 C2'],
  ['its-a-feature/Mythic','c2','Collaborative, multi-agent C2 framework'],
  ['n1nj4sec/pupy','c2','Cross-platform remote administration tool'],
  // pwn / RE
  ['NationalSecurityAgency/ghidra','pwn','Software reverse-engineering framework'],
  ['radareorg/radare2','pwn','UNIX-like reverse-engineering toolset'],
  ['rizinorg/cutter','pwn','Free reverse-engineering GUI on rizin'],
  ['x64dbg/x64dbg','pwn','Open-source Windows debugger'],
  ['WerWolv/ImHex','pwn','Hex editor for reverse engineers'],
  ['Gallopsled/pwntools','pwn','CTF framework and exploit-dev library'],
  ['pwndbg/pwndbg','pwn','Exploit development with GDB and LLDB'],
  ['hugsy/gef','pwn','GDB enhanced features for exploit devs'],
  ['iBotPeaches/Apktool','pwn','Reverse engineer Android APK files'],
  ['horsicq/Detect-It-Easy','pwn','Determine file types and packers'],
  // osint
  ['sherlock-project/sherlock','osint','Hunt usernames across social networks'],
  ['soxoj/maigret','osint','Collect a dossier on a username from 3000+ sites'],
  ['smicallef/spiderfoot','osint','Automated OSINT for threat intel and attack surface'],
  ['laramies/theHarvester','osint','Emails, subdomains and names from public sources'],
  ['megadose/holehe','osint','Check which sites an email is registered on'],
  ['sundowndev/phoneinfoga','osint','Information gathering on phone numbers'],
  ['jivoi/awesome-osint','osint','Curated OSINT resources'],
  ['edoardottt/awesome-hacker-search-engines','osint','Search engines for pentesters and bug hunters'],
  ['jofpin/trape','osint','People tracker on the internet: OSINT analysis'],
  ['HunxByts/GhostTrack','osint','Track location or a mobile number'],
  ['sham00n/buster','osint','Find accounts and data from an email address'],
  ['p1ngul1n0/blackbird','osint','Search usernames and emails across sites'],
  ['WebBreacher/WhatsMyName','osint','Username enumeration across many sites'],
  ['koala73/worldmonitor','osint','Real-time global intelligence dashboard'],
  // network
  ['secdev/scapy','network','Python packet manipulation'],
  ['vanhauser-thc/thc-hydra','network','Fast network login cracker'],
  ['gojue/ecapture','network','Capture SSL/TLS plaintext with eBPF'],
  ['kubeshark/kubeshark','network','eBPF network observability for Kubernetes'],
  ['bettercap/bettercap','network','Swiss-army knife for network attacks and monitoring'],
  ['rsmusllp/termshark','network','Terminal UI for tshark'],
  ['mitmproxy/mitmproxy','network','Interactive HTTPS proxy'],
  // wifi
  ['aircrack-ng/aircrack-ng','wifi','Wi-Fi security auditing suite'],
  ['ZerBea/hcxdumptool','wifi','Capture WPA handshakes and PMKIDs'],
  ['v1s1t0r1sh3r3/airgeddon','wifi','Multi-use wireless auditing script'],
  ['s0lst1c3/eaphammer','wifi','Evil-twin attacks against WPA2-Enterprise'],
  // mobile
  ['MobSF/Mobile-Security-Framework-MobSF','mobile','Automated mobile app security testing'],
  ['frida/frida','mobile','Dynamic instrumentation toolkit'],
  ['sensepost/objection','mobile','Runtime mobile exploration on Frida'],
  ['mvt-project/mvt','mobile','Mobile Verification Toolkit for spyware forensics'],
  // cloud
  ['aquasecurity/trivy','cloud','Vulnerabilities, misconfig and secrets in containers and IaC'],
  ['prowler-cloud/prowler','cloud','Cloud security posture (AWS/Azure/GCP/K8s)'],
  ['cdk-team/CDK','cloud','Zero-dependency K8s/Docker penetration toolkit'],
  ['aquasecurity/kube-hunter','cloud','Hunt for security weaknesses in Kubernetes'],
  ['nccgroup/ScoutSuite','cloud','Multi-cloud security auditing'],
  ['projectdiscovery/cloudlist','cloud','List assets from multiple cloud providers'],
  // forensics
  ['volatilityfoundation/volatility3','forensics','Memory forensics framework'],
  ['sleuthkit/autopsy','forensics','Digital forensics platform'],
  ['Velocidex/velociraptor','forensics','Endpoint visibility and digital forensics'],
  ['google/grr','forensics','Live remote forensics at scale'],
  ['ReFirmLabs/binwalk','forensics','Firmware analysis and extraction'],
  // malware
  ['volatilityfoundation/volatility3','malware','Analyse malware in memory'],
  ['mandiant/capa','malware','Identify capabilities in programs'],
  ['hasherezade/pe-sieve','malware','Detect and dump in-memory implants'],
  ['Neo23x0/Loki','malware','IOC and YARA based scanner'],
  ['VirusTotal/yara','malware','Pattern matching for malware researchers'],
  ['cuckoosandbox/cuckoo','malware','Automated malware analysis sandbox'],
  // crypto / passwords
  ['hashcat/hashcat','crypto','World\u2019s fastest password recovery'],
  ['openwall/john','crypto','John the Ripper password cracker'],
  ['bee-san/Ciphey','crypto','Automatically decrypt without the key'],
  ['gchq/CyberChef','crypto','The cyber Swiss-army knife for data'],
  ['digininja/CeWL','crypto','Custom word-list generator from a site'],
  ['sc0tfree/mentalist','crypto','GUI word-list generator'],
  // defense
  ['gitleaks/gitleaks','defense','Find secrets in git repos'],
  ['trufflesecurity/trufflehog','defense','Find and verify leaked credentials'],
  ['wazuh/wazuh','defense','Open-source XDR and SIEM'],
  ['crowdsecurity/crowdsec','defense','Collaborative IPS, WAF and bot detection'],
  ['chaitin/SafeLine','defense','Self-hosted web application firewall'],
  ['Yelp/detect-secrets','defense','Stop secrets reaching your codebase'],
  ['telekom-security/tpotce','defense','All-in-one honeypot platform'],
  ['ossec/ossec-hids','defense','Host-based intrusion detection'],
  // AI & frameworks (autonomous red/blue team)
  ['usestrix/strix','frameworks','Open-source AI penetration-testing agent'],
  ['vxcontrol/pentagi','frameworks','Autonomous AI agents for penetration testing'],
  ['0x4m4/hexstrike-ai','frameworks','MCP server that lets AI agents drive security tools'],
  ['BaaRai/ARTEX','frameworks','ARTEX: autonomous AI penetration-testing system'],
  ['BitterSecurity/Decepticon','frameworks','Autonomous hacking agent for red team'],
  ['CyberStrikeus/CyberStrike','frameworks','AI-powered offensive security harness'],
  ['KeygraphHQ/shannon','frameworks','AI pentester for web apps and APIs'],
  ['promptfoo/promptfoo','frameworks','Red-team and test prompts, agents and RAGs'],
  ['rapid7/metasploit-framework','frameworks','The world\u2019s most used penetration-testing framework'],
  ['Z4nzu/hackingtool','frameworks','All-in-one hacking tool menu'],
  // Agent skills (for Claude Code and other AI agents)
  ['elementalsouls/Claude-BugHunter','skills','Claude Code skill bundle for bug hunting and red team'],
  ['mukul975/Anthropic-Cybersecurity-Skills','skills','817 cybersecurity skills for AI agents, mapped to frameworks'],
  ['ljagiello/ctf-skills','skills','Agent skills for solving CTF challenges'],
  ['awarexone/Agentic-Bug-Hunter','skills','AI bug-bounty toolkit that works with or without a subscription'],
  ['lintsinghua/DeepAudit','skills','AI code-audit team with sandbox PoC validation'],
  // lists & learning
  ['Hack-with-Github/Awesome-Hacking','lists','A collection of awesome lists for hackers'],
  ['sundowndev/hacker-roadmap','lists','Hacking tools, resources and a practice roadmap'],
  ['enaqx/awesome-pentest','lists','Curated penetration-testing resources'],
  ['The-Art-of-Hacking/h4cker','lists','Thousands of resources on security and hacking'],
  ['Hacker0x01/hacker101','lists','Free web and mobile security class'],
  ['rmusser01/Infosec_Reference','lists','A big information-security reference'],
  ['infoslack/awesome-web-hacking','lists','A list of web application security'],
  ['nahamsec/Resources-for-Beginner-Bug-Bounty-Hunters','lists','Getting started in bug bounty'],
];
// drop the one accidental duplicate line while keeping data readable above
const SEEN = new Set(), ITEMS = A.filter(([r]) => (SEEN.has(r) ? false : SEEN.add(r)));

const TOPICS = ['hacking-tool','pentesting','osint','red-team','bug-bounty','reverse-engineering','exploit','vulnerability-scanner','web-security','network-security','forensics','malware-analysis'];

function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function human(n){ return n >= 1000 ? (n/1000).toFixed(n >= 10000 ? 0 : 1) + 'k' : String(n); }

export default function(lang){
  const f = lang === 'fa';
  const cats = CATS.map(([k,e,en,fa]) => `<button class="chip" data-arcat="${k}">${e} ${esc(f?fa:en)}</button>`).join('');
  const topics = TOPICS.map(t => `<option value="${t}">${t.replace(/-/g,' ')}</option>`).join('');
  return `<div style="padding:16px;max-width:1100px;margin:0 auto">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">
      <span style="font-size:2rem">🗄️</span>
      <div><h2 style="margin:0;font-size:1.25rem;font-weight:600">${f?'زرادخانه':'Arsenal'}</h2>
      <p style="margin:4px 0 0;color:var(--muted-foreground);font-size:.875rem">${f?'ابزارهای امنیتی متن‌باز دنیا، با لینک گیت‌هاب، ستاره‌ها و دستور کلون. تب «جدیدترین‌ها» مستقیم از گیت‌هاب می‌خواند.':'The world\u2019s open security tools, with GitHub links, live stars and a clone command. The "Newest" tab reads straight from GitHub.'}</p></div>
    </div>
    <p style="font-size:.78rem;color:var(--muted-foreground);margin:0 0 14px">${f?'فقط روی سامانه‌هایی که مال خودتان است یا اجازهٔ آزمایش دارید استفاده کنید.':'Use these only on systems you own or are authorised to test.'}</p>
    <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap">
      <button class="chip" data-artab="browse" style="font-weight:600">${f?'مجموعه':'Catalogue'}</button>
      <button class="chip" data-artab="new">${f?'جدیدترین‌های گیت‌هاب':'Newest on GitHub'}</button>
      <span style="flex:1"></span>
      <span id="ar-count" style="font-size:.8rem;color:var(--muted-foreground);align-self:center"></span>
    </div>
    <input id="ar-q" placeholder="${f?'جستجو در نام یا توضیح…':'Search a name or description…'}" style="width:100%;padding:10px 14px;border:1px solid var(--input);border-radius:var(--radius);background:var(--card);color:var(--foreground);font-size:.875rem;outline:none;margin-bottom:10px">
    <div id="ar-browse">
      <div class="chip-row" style="margin-bottom:12px"><button class="chip" data-arcat="" style="font-weight:600">${f?'همه':'All'}</button>${cats}</div>
      <div id="ar-list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px"></div>
    </div>
    <div id="ar-new" style="display:none">
      <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;align-items:center">
        <select id="ar-topic" style="padding:8px 10px;border:1px solid var(--input);border-radius:var(--radius);background:var(--card);color:var(--foreground)">${topics}</select>
        <select id="ar-sort" style="padding:8px 10px;border:1px solid var(--input);border-radius:var(--radius);background:var(--card);color:var(--foreground)"><option value="stars">${f?'پرستاره‌ترین':'Most stars'}</option><option value="updated">${f?'تازه‌ترین تغییر':'Recently updated'}</option></select>
        <button class="primary-btn" id="ar-load">${f?'بیاور':'Load'}</button>
      </div>
      <div id="ar-newlist" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px"></div>
    </div>
  </div>`;
}

export function init(lang){
  const f = lang === 'fa';
  const q = document.getElementById('ar-q'), list = document.getElementById('ar-list'), count = document.getElementById('ar-count');
  if (!list) return;
  let cat = '', stars = {};
  try { stars = JSON.parse(localStorage.getItem('ar-stars') || '{}'); } catch {}
  const fresh = (r) => stars[r] && Date.now() - stars[r].at < 864e5;

  const card = (repo, desc, star, upd) => {
    const s = star != null ? star : (fresh(repo) ? stars[repo].s : null);
    return `<div style="border:1px solid var(--border);border-radius:var(--radius);padding:12px;background:var(--card);display:flex;flex-direction:column;gap:6px">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline">
        <a href="https://github.com/${esc(repo)}" target="_blank" rel="noopener" style="font-weight:600;color:var(--accent);text-decoration:none;direction:ltr;word-break:break-all">${esc(repo)}</a>
        <span class="ar-star" data-repo="${esc(repo)}" style="font-size:.8rem;color:var(--muted-foreground);white-space:nowrap">${s != null ? '★ ' + human(s) : ''}</span>
      </div>
      <div style="font-size:.82rem;color:var(--muted-foreground);line-height:1.5">${esc(desc)}</div>
      ${upd ? `<div style="font-size:.72rem;color:var(--muted-foreground)">${f?'آخرین تغییر':'updated'} ${esc(upd)}</div>` : ''}
      <div style="display:flex;gap:6px;margin-top:2px">
        <code style="flex:1;font-size:.72rem;background:var(--muted);padding:5px 8px;border-radius:6px;direction:ltr;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">git clone https://github.com/${esc(repo)}</code>
        <button class="chip ar-copy" data-cmd="git clone https://github.com/${esc(repo)}">${f?'رونوشت':'Copy'}</button>
      </div>
    </div>`;
  };

  function paint(){
    const term = q.value.trim().toLowerCase();
    const rows = ITEMS.filter(([r,c,d]) => (!cat || c === cat) && (!term || (r+' '+d).toLowerCase().includes(term)));
    list.innerHTML = rows.map(([r,,d]) => card(r, d)).join('') || `<p style="color:var(--muted-foreground)">${f?'چیزی پیدا نشد.':'Nothing found.'}</p>`;
    count.textContent = `${rows.length} / ${ITEMS.length} ${f?'ابزار':'tools'}`;
    liveStars(rows.map(([r]) => r));
  }

  // Stars, lazily and gently: GitHub allows ~60 calls an hour without a key, so cache for a day and stop on a limit.
  let budget = 50;
  async function liveStars(repos){
    for (const r of repos){
      if (budget <= 0) return;
      if (fresh(r)) { setStar(r, stars[r].s); continue; }
      budget--;
      try {
        const res = await fetch('https://api.github.com/repos/' + r, { headers: { accept: 'application/vnd.github+json' } });
        if (res.status === 403) { budget = 0; return; }
        if (!res.ok) continue;
        const j = await res.json(); stars[r] = { s: j.stargazers_count, at: Date.now() }; setStar(r, j.stargazers_count);
        try { localStorage.setItem('ar-stars', JSON.stringify(stars)); } catch {}
      } catch { return; }
    }
  }
  function setStar(r, s){ document.querySelectorAll('.ar-star[data-repo="'+CSS.escape(r)+'"]').forEach(e => e.textContent = '★ ' + human(s)); }

  q.addEventListener('input', paint);
  document.querySelectorAll('[data-arcat]').forEach(b => b.addEventListener('click', () => {
    cat = b.dataset.arcat; document.querySelectorAll('[data-arcat]').forEach(x => x.style.fontWeight = x === b ? '600' : '');
    document.querySelectorAll('[data-arcat]').forEach(x => x.style.background = x === b ? 'var(--accent)' : ''); paint();
  }));
  document.addEventListener('click', (e) => {
    const c = e.target.closest('.ar-copy'); if (!c) return;
    navigator.clipboard?.writeText(c.dataset.cmd); const t = c.textContent; c.textContent = f?'شد':'Copied'; setTimeout(() => c.textContent = t, 1200);
  });

  // Tabs
  const browse = document.getElementById('ar-browse'), tnew = document.getElementById('ar-new');
  document.querySelectorAll('[data-artab]').forEach(b => b.addEventListener('click', () => {
    const n = b.dataset.artab === 'new'; document.querySelectorAll('[data-artab]').forEach(x => x.style.fontWeight = x === b ? '600' : '');
    browse.style.display = n ? 'none' : ''; tnew.style.display = n ? '' : 'none'; q.style.display = n ? 'none' : '';
  }));

  // Newest: one GitHub search call, grounded and current.
  const nl = document.getElementById('ar-newlist');
  document.getElementById('ar-load').addEventListener('click', async () => {
    const topic = document.getElementById('ar-topic').value, sort = document.getElementById('ar-sort').value;
    nl.innerHTML = `<p style="color:var(--muted-foreground)">${f?'در حال آوردن…':'Loading…'}</p>`;
    try {
      const u = `https://api.github.com/search/repositories?q=topic:${topic}+stars:%3E500&sort=${sort}&order=desc&per_page=30`;
      const res = await fetch(u, { headers: { accept: 'application/vnd.github+json' } });
      if (!res.ok) { nl.innerHTML = `<p style="color:var(--destructive,#e55)">${f?'گیت‌هاب الان جواب نداد (محدودیت نرخ). کمی بعد دوباره امتحان کنید.':'GitHub did not answer now (rate limit). Try again in a while.'}</p>`; return; }
      const items = (await res.json()).items || [];
      nl.innerHTML = items.map(x => card(x.full_name, x.description || '', x.stargazers_count, (x.pushed_at||'').slice(0,10))).join('');
    } catch { nl.innerHTML = `<p style="color:var(--destructive,#e55)">${f?'خطای شبکه.':'Network error.'}</p>`; }
  });

  paint();
}

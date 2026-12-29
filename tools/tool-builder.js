// Tool builder: write a new Darknet tool from the browser. Describe it, get a working tool file, see it run, copy or download it.
// Every tool here is one file in tools/ that exports default(lang) -> HTML and init(lang). This writes exactly that.
function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

export default function(lang){
  const f = lang === 'fa';
  const cats = ['recon','web','redteam','crypto','network','utility','osint'].map(c => `<option value="${c}">${c}</option>`).join('');
  return `<div style="padding:16px;max-width:1000px;margin:0 auto">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:6px">
      <span style="font-size:2rem">🛠️</span>
      <div><h2 style="margin:0;font-size:1.25rem;font-weight:600">${f?'ابزارساز':'Tool Builder'}</h2>
      <p style="margin:4px 0 0;color:var(--muted-foreground);font-size:.875rem">${f?'یک ابزار تازه برای Darknet بنویس: توضیح بده، فایل آماده را بگیر، همین‌جا اجرایش را ببین.':'Write a new Darknet tool: describe it, get the file, watch it run here.'}</p></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:14px 0">
      <div><label class="label">${f?'شناسه (انگلیسی، با خط تیره)':'id (kebab-case)'}</label><input id="tb-id" class="field" placeholder="my-tool" style="width:100%;padding:8px 10px;border:1px solid var(--input);border-radius:var(--radius);background:var(--card);color:var(--foreground)"></div>
      <div><label class="label">${f?'نام':'Title'}</label><input id="tb-name" class="field" placeholder="My Tool" style="width:100%;padding:8px 10px;border:1px solid var(--input);border-radius:var(--radius);background:var(--card);color:var(--foreground)"></div>
      <div><label class="label">Emoji</label><input id="tb-emoji" class="field" value="🔧" style="width:100%;padding:8px 10px;border:1px solid var(--input);border-radius:var(--radius);background:var(--card);color:var(--foreground)"></div>
      <div><label class="label">${f?'دسته':'Category'}</label><select id="tb-cat" style="width:100%;padding:8px 10px;border:1px solid var(--input);border-radius:var(--radius);background:var(--card);color:var(--foreground)">${cats}</select></div>
      <div style="grid-column:1/3"><label class="label">${f?'توضیح یک‌خطی':'One-line description'}</label><input id="tb-desc" class="field" placeholder="What it does" style="width:100%;padding:8px 10px;border:1px solid var(--input);border-radius:var(--radius);background:var(--card);color:var(--foreground)"></div>
      <div style="grid-column:1/3"><label class="label">${f?'کاری که روی ورودی انجام می‌دهد (JavaScript؛ از input بخوان، خروجی را return کن)':'What it does to the input (JavaScript; read `input`, return the output)'}</label>
        <textarea id="tb-logic" rows="5" style="width:100%;padding:10px;border:1px solid var(--input);border-radius:var(--radius);background:var(--card);color:var(--foreground);font-family:monospace;font-size:.92rem;direction:ltr">// 'input' is the text the user typed. Return a string.
return input.split('').reverse().join('');</textarea></div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="primary-btn" id="tb-make">${f?'بساز و اجرا کن':'Build & run'}</button><button class="chip" id="tb-copy">${f?'رونوشت کد':'Copy code'}</button><button class="chip" id="tb-dl">${f?'دانلود فایل':'Download file'}</button></div>
    <div id="tb-preview" style="margin-top:16px;border:1px solid var(--border);border-radius:var(--radius);display:none"><div style="padding:6px 12px;background:var(--muted);font-size:.86rem;color:var(--muted-foreground)">${f?'پیش‌نمایش زنده':'Live preview'}</div><div id="tb-run" style="padding:4px"></div></div>
    <details style="margin-top:14px"><summary style="cursor:pointer;font-size:.85rem">${f?'کد ابزار و نحوهٔ افزودن':'Tool code and how to add it'}</summary>
      <p style="font-size:.92rem;color:var(--muted-foreground)">${f?'فایل را در پوشهٔ tools بگذارید و این خط را به آرایهٔ TOOLS در app.js اضافه کنید:':'Drop the file in tools/ and add this line to the TOOLS array in app.js:'}</p>
      <pre id="tb-reg" style="background:var(--muted);padding:10px;border-radius:8px;font-size:.86rem;direction:ltr;overflow:auto"></pre>
      <pre id="tb-code" style="background:var(--muted);padding:10px;border-radius:8px;font-size:.86rem;direction:ltr;overflow:auto;max-height:340px"></pre>
    </details>
  </div>`;
}

function gen(v){
  // Build a real tools/<id>.js file as text.
  const body = v.logic;
  return `// ${v.name}: ${v.desc}
export default function(lang){
  var f = lang === 'fa';
  return '<div style="padding:16px;max-width:760px;margin:0 auto">'+
    '<div style="display:flex;align-items:center;gap:12px;margin-bottom:16px"><span style="font-size:2rem">${v.emoji}</span>'+
    '<div><h2 style="margin:0;font-size:1.25rem;font-weight:600">${v.name.replace(/'/g,"\\'")}</h2>'+
    '<p style="margin:4px 0 0;color:var(--muted-foreground);font-size:.875rem">${v.desc.replace(/'/g,"\\'")}</p></div></div>'+
    '<textarea id="${v.id}-in" rows="4" placeholder="'+(f?'ورودی…':'Input…')+'" style="width:100%;padding:10px;border:1px solid var(--input);border-radius:var(--radius);background:var(--card);color:var(--foreground);font-family:monospace;direction:ltr"></textarea>'+
    '<button class="primary-btn" id="${v.id}-go" style="margin-top:10px">'+(f?'اجرا':'Run')+'</button>'+
    '<pre id="${v.id}-out" style="margin-top:12px;padding:12px;background:var(--muted);border-radius:var(--radius);white-space:pre-wrap;word-break:break-word;direction:ltr;min-height:40px"></pre>'+
  '</div>';
}
export function init(lang){
  var inp = document.getElementById('${v.id}-in'), out = document.getElementById('${v.id}-out'), go = document.getElementById('${v.id}-go');
  if (!go) return;
  function run(input){
    try {
${body.split('\n').map(l => '      ' + l).join('\n')}
    } catch (e) { return 'Error: ' + e.message; }
  }
  go.addEventListener('click', function(){ var r = run(inp.value); out.textContent = (r == null ? '' : (typeof r === 'string' ? r : JSON.stringify(r, null, 2))); });
}
`;
}

export function init(lang){
  const f = lang === 'fa', $ = id => document.getElementById(id);
  const make = $('tb-make'); if (!make) return;
  const read = () => ({ id: ($('tb-id').value.trim() || 'my-tool').replace(/[^a-z0-9-]/gi,'-').toLowerCase(), name: $('tb-name').value.trim() || 'My Tool', emoji: $('tb-emoji').value.trim() || '🔧', cat: $('tb-cat').value, desc: $('tb-desc').value.trim() || '', logic: $('tb-logic').value });
  let code = '';
  function build(){
    const v = read(); code = gen(v);
    $('tb-code').textContent = code;
    $('tb-reg').textContent = `{ id:'${v.id}', cat:'${v.cat}' },`;
    // Live preview: run the generated default()+init() in place, isolated to the preview node.
    const box = $('tb-run'); $('tb-preview').style.display = 'block';
    try {
      const mod = {}; new Function('exports', code.replace(/export default function/, 'exports.render = function').replace(/export function init/, 'exports.init = function'))(mod);
      box.innerHTML = mod.render(lang); mod.init && mod.init(lang);
    } catch (e) { box.innerHTML = '<p style="color:var(--destructive,#e55);padding:10px">' + (f?'خطا در کد: ':'Code error: ') + e.message + '</p>'; }
  }
  make.addEventListener('click', build);
  $('tb-copy').addEventListener('click', () => { if (!code) build(); navigator.clipboard?.writeText(code); });
  $('tb-dl').addEventListener('click', () => { if (!code) build(); const v = read(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code], {type:'text/javascript'})); a.download = v.id + '.js'; a.click(); });
  build();
}

const hashes = { sh: '19c199b71d5eee00eae484eb2ecf482daf57ea9d1227f4a5b76378231cd0ca3a', ps1: '3fdd3ee0581acfc5a40c73aefe2c39cd0141fdee40d03b32f8d80a34a20a5274' };

export default function render(lang) {
  const fa = lang === 'fa';
  const t = (en, local) => fa ? local : en;
  const line = code => `<pre dir="ltr" style="white-space:pre-wrap;overflow-wrap:anywhere;text-align:left;font:14px/1.65 monospace;margin:8px 0 20px">${code}</pre>`;
  return `<section style="background:#101010;color:white;padding:clamp(16px,4vw,36px);line-height:1.75">
    <strong dir="ltr">ARX &nbsp; / &nbsp; Maddix Suite</strong>
    <p>${t('Save the file in an empty folder. Read it there. Run it only if the SHA-256 matches.', 'فایل را در پوشه‌ای خالی ذخیره کنید و همان‌جا بخوانید. فقط اگر هش SHA-256 یکسان بود آن را اجرا کنید.')}</p>
    ${['sh','ps1'].map(ext => {
      const file = 'maddix.' + ext;
      const sh = ext === 'sh';
      const run = (sh ? 'sh ' : '.\\') + file + (fa ? ' --fa' : '');
      return `<hr><h2 dir="ltr">${sh ? 'Linux' : 'Windows · PowerShell 5.1 / 7'}</h2>
      <a style="color:white;text-decoration:underline" download href="suite/${file}">${t('Save','ذخیرهٔ')} ${file}</a>
      ${line(sh ? 'less maddix.sh\nsha256sum maddix.sh' : 'Get-Content .\\maddix.ps1 | more\nGet-FileHash .\\maddix.ps1 -Algorithm SHA256')}
      SHA-256 ${line(hashes[ext])}
      ${t('Open the menu or preview hardening','نمایش منو یا پیش‌نمایش ایمن‌سازی')}
      ${line(run+'\n'+run+' --dry-run harden')}`;
    }).join('')}
    ${t('Append look --json to save a private report, or undo to reverse the latest hardening or firewall change. Changes require administrator rights.', 'برای ذخیرهٔ گزارش خصوصی، look --json و برای بازگردانی آخرین تغییر امنیتی یا دیوارهٔ آتش، undo را به فرمان اضافه کنید. تغییرات به دسترسی مدیر نیاز دارند.')}
  </section>`;
}

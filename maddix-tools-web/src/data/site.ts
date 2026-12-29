export type Language = "en" | "fa";

export const DEFAULT_LANGUAGE: Language = "fa";

export const sections = [
  { id: "scanner", label: { en: "Scanner", fa: "اسکنر" } },
  { id: "v2ray", label: { en: "V2Ray", fa: "V2Ray" } },
  { id: "about", label: { en: "About", fa: "درباره" } },
];

export const locales = {
  en: {
    title: "Maddix Tools",
    subtitle: "Extract addresses from text or edit a configuration locally.",
    theme: "Theme",
    language: "Language",
    scanner: {
      label: "Paste text, IPs, or domains below and click Scan.",
      button: "Scan",
      ips: "Detected IPs",
      domains: "Detected domains",
      count: "Total extracted",
      note: "This scanner performs local extraction and validation in the browser.",
    },
    v2ray: {
      label: "Paste a VMESS/VLESS/WireGuard/Trojan config and a list of replacement IPs.",
      button: "Generate configs",
      generated: "Generated configs",
      placeholderConfig: "vmess://... or vless://... or wireguard://... or trojan://...",
      ipListPlaceholder: "One IP per line",
      portLabel: "Optional port override",
      missing: "Enter a configuration and at least one address.",
      invalidPort: "Enter a port from 1 to 65535.",
      unchanged: "The address did not change. Check the configuration and input format.",
    },
    about: {
      deploy: "Open site",
      repo: "Source code",
      thanks: "Maddix Tools processes the pasted text in this browser.",
      existing: "The extractor lists unique IPv4 addresses and domains. It does not contact those hosts.",
    },
  },
  fa: {
    title: "ماددیکس تولز",
    subtitle: "نشانی‌ها را از متن جدا کنید یا کانفیگ را در مرورگر ویرایش کنید.",
    theme: "پوسته",
    language: "زبان",
    scanner: {
      label: "متن، IP یا دامنه را بچسبانید و روی اسکن کلیک کنید.",
      button: "اسکن",
      ips: "IPهای شناسایی‌شده",
      domains: "دامنه‌های شناسایی‌شده",
      count: "تعداد کل",
      note: "این اسکنر استخراج و بررسی را در مرورگر انجام می‌دهد.",
    },
    v2ray: {
      label: "کانفیگ VMESS/VLESS/WireGuard/Trojan را بچسبانید و IPهای جایگزین را وارد کنید.",
      button: "تولید کانفیگ",
      generated: "کانفیگ‌های تولید شده",
      placeholderConfig: "vmess://... یا vless://... یا wireguard://... یا trojan://...",
      ipListPlaceholder: "هر IP در یک خط",
      portLabel: "پورت اختیاری",
      missing: "یک کانفیگ و حداقل یک نشانی وارد کنید.",
      invalidPort: "شماره پورت باید بین ۱ و ۶۵۵۳۵ باشد.",
      unchanged: "نشانی تغییر نکرد. قالب کانفیگ و ورودی را بررسی کنید.",
    },
    about: {
      deploy: "باز کردن سایت",
      repo: "کد منبع",
      thanks: "پردازش متن ورودی در همین مرورگر انجام می‌شود.",
      existing: "این ابزار نشانی‌های IPv4 و دامنه‌های تکراری را حذف می‌کند و به مقصدها متصل نمی‌شود.",
    },
  },
};

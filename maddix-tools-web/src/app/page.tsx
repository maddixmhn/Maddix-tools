"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_LANGUAGE,
  locales,
  sections,
} from "@/data/site";

type SectionId = (typeof sections)[number]["id"];
type Theme = "light" | "dark";

type ParseResult = {
  ips: string[];
  domains: string[];
};

function joinUnique(items: string[]) {
  return Array.from(new Set(items.filter(Boolean))).sort();
}

function extractIpsAndDomains(value: string): ParseResult {
  const ipRegex = /\b(?:(?:25[0-5]|2[0-4]\d|1?\d{1,2})\.){3}(?:25[0-5]|2[0-4]\d|1?\d{1,2})\b/g;
  const domainRegex = /\b((?!-)(?:[A-Za-z0-9-]{1,63}\.)+[A-Za-z]{2,63})\b/g;

  const rawIps = value.match(ipRegex) ?? [];
  const rawDomains = (value.match(domainRegex) ?? []).filter((domain) => !ipRegex.test(domain));

  return {
    ips: joinUnique(rawIps),
    domains: joinUnique(rawDomains),
  };
}

function configType(value: string) {
  if (value.startsWith("vmess://")) return "vmess";
  if (value.startsWith("vless://")) return "vless";
  if (value.startsWith("wireguard://")) return "wireguard";
  if (value.startsWith("trojan://")) return "trojan";
  return "unknown";
}

function replaceConfigWithIp(value: string, ip: string, portOverride?: string) {
  const type = configType(value);

  if (type === "vmess") {
    try {
      const payload = value.slice(8);
      const decoded = JSON.parse(atob(payload));
      decoded.add = ip;
      if (portOverride) decoded.port = Number(portOverride);
      return `vmess://${btoa(JSON.stringify(decoded))}`;
    } catch {
      return value;
    }
  }

  if (type === "vless") {
    return value.replace(/^(vless:\/\/[^@]+@)([^:]+)(:\d+)(.*)$/i, (_match, prefix, _host, port, suffix) => {
      return portOverride ? `${prefix}${ip}:${portOverride}${suffix}` : `${prefix}${ip}${port}${suffix}`;
    });
  }

  if (type === "wireguard") {
    return value.replace(/^(wireguard:\/\/[^@]+@)([^:]+)(:\d+)(.*)$/i, (_match, prefix, _host, port, suffix) => {
      return portOverride ? `${prefix}${ip}:${portOverride}${suffix}` : `${prefix}${ip}${port}${suffix}`;
    });
  }

  if (type === "trojan") {
    return value.replace(/^(trojan:\/\/[^@]+@)([^:]+)(:\d+)(.*)$/i, (_match, prefix, _host, port, suffix) => {
      return portOverride ? `${prefix}${ip}:${portOverride}${suffix}` : `${prefix}${ip}${port}${suffix}`;
    });
  }

  return value;
}

export default function Home() {
  const [section, setSection] = useState<SectionId>("scanner");
  const [language, setLanguage] = useState<typeof DEFAULT_LANGUAGE>(DEFAULT_LANGUAGE);
  const [theme, setTheme] = useState<Theme>("light");
  const [scannerInput, setScannerInput] = useState("");
  const [scannerResult, setScannerResult] = useState<ParseResult>({ ips: [], domains: [] });
  const [configInput, setConfigInput] = useState("");
  const [configIPs, setConfigIPs] = useState("");
  const [configPort, setConfigPort] = useState("");
  const [generatedConfig, setGeneratedConfig] = useState("");
  const locale = locales[language];

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  const handleScan = () => {
    setScannerResult(extractIpsAndDomains(scannerInput));
  };

  const handleGenerate = () => {
    const ipLines = configIPs.split(/[\r\n]+/).map((line) => line.trim()).filter(Boolean);
    if (!configInput.trim() || ipLines.length === 0) {
      setGeneratedConfig(locale.v2ray.missing);
      return;
    }

    if (configPort && (!/^\d{1,5}$/.test(configPort) || Number(configPort) < 1 || Number(configPort) > 65535)) {
      setGeneratedConfig(locale.v2ray.invalidPort);
      return;
    }
    const results = ipLines.map((ip) => replaceConfigWithIp(configInput.trim(), ip, configPort.trim()));
    setGeneratedConfig(results.includes(configInput.trim()) ? locale.v2ray.unchanged : results.join("\n\n"));
  };

  return (
    <div dir={language === "fa" ? "rtl" : "ltr"} lang={language} className="min-h-screen overflow-x-clip bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-6 rounded-lg border border-slate-200 bg-white/90 p-6 shadow-sm shadow-slate-200/40 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">{locale.title}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-300">{locale.subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              <button
                type="button"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="rounded-full border border-slate-300 bg-white px-4 py-2 transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800"
              >
                {theme === "dark" ? "🌙" : "☀️"} {locale.theme}
              </button>
              <select
                aria-label={locale.language}
                value={language}
                onChange={(event) => setLanguage(event.target.value as typeof language)}
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-slate-900 outline-none transition hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="en">English</option>
                <option value="fa">فارسی</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">{sections.map((item) => (
            <button
              key={item.id}
              aria-pressed={section === item.id}
              onClick={() => setSection(item.id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${section === item.id ? "bg-slate-900 text-white shadow-lg" : "bg-white/80 text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-200"}`}
            >
              {item.label[language]}
            </button>
          ))}</div>
        </header>

        <main className="min-w-0 break-words">
          <section aria-live="polite">
            {section === "scanner" && (
              <div className="space-y-6 rounded-lg border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                <div>
                  <h2 className="text-2xl font-semibold">{sections.find((item) => item.id === "scanner")?.label[language]}</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{locale.scanner.label}</p>
                </div>
                <textarea
                  dir="ltr" aria-label={locale.scanner.label} value={scannerInput}
                  onChange={(event) => setScannerInput(event.target.value)}
                  placeholder={"192.0.2.1\nexample.com"}
                  className="min-h-[160px] w-full rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                />
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button type="button" onClick={handleScan} className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
                    {locale.scanner.button}
                  </button>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{locale.scanner.note}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{locale.scanner.ips}</p>
                    <p className="mt-3 text-2xl font-semibold text-slate-900 dark:text-slate-100">{scannerResult.ips.length}</p>
                    <div className="mt-4 space-y-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {scannerResult.ips.length ? scannerResult.ips.map((ip) => (
                        <div key={ip} className="rounded-2xl bg-white/80 px-3 py-2 dark:bg-slate-900/90">{ip}</div>
                      )) : <div className="rounded-2xl bg-white/80 px-3 py-2 dark:bg-slate-900/90 text-slate-500">—</div>}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{locale.scanner.domains}</p>
                    <p className="mt-3 text-2xl font-semibold text-slate-900 dark:text-slate-100">{scannerResult.domains.length}</p>
                    <div className="mt-4 space-y-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {scannerResult.domains.length ? scannerResult.domains.map((domain) => (
                        <div key={domain} className="rounded-2xl bg-white/80 px-3 py-2 dark:bg-slate-900/90">{domain}</div>
                      )) : <div className="rounded-2xl bg-white/80 px-3 py-2 dark:bg-slate-900/90 text-slate-500">—</div>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {section === "v2ray" && (
              <div className="space-y-6 rounded-lg border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                <div>
                  <h2 className="text-2xl font-semibold">{sections.find((item) => item.id === "v2ray")?.label[language]}</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{locale.v2ray.label}</p>
                </div>
                <textarea
                  dir="ltr" aria-label={locale.v2ray.label} value={configInput}
                  onChange={(event) => setConfigInput(event.target.value)}
                  placeholder={locale.v2ray.placeholderConfig}
                  className="min-h-[140px] w-full rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                />
                <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
                  <textarea
                    dir="ltr" aria-label={locale.v2ray.ipListPlaceholder} value={configIPs}
                    onChange={(event) => setConfigIPs(event.target.value)}
                    placeholder={locale.v2ray.ipListPlaceholder}
                    className="min-h-[140px] w-full rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                  />
                  <div className="space-y-4">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">{locale.v2ray.portLabel}</label>
                    <input
                      dir="ltr" aria-label={locale.v2ray.portLabel} value={configPort}
                      onChange={(event) => setConfigPort(event.target.value)}
                      type="text"
                      placeholder="443"
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                    />
                    <button type="button" onClick={handleGenerate} className="inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700">
                      {locale.v2ray.button}
                    </button>
                  </div>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                  <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{locale.v2ray.generated}</p>
                  <pre className="mt-4 whitespace-pre-wrap break-words text-sm text-slate-900 dark:text-slate-100">{generatedConfig || "..."}</pre>
                </div>
              </div>
            )}

            {section === "about" && (
              <div className="space-y-6 rounded-lg border border-slate-200 bg-white/90 p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
                <div>
                  <h2 className="text-2xl font-semibold">{sections.find((item) => item.id === "about")?.label[language]}</h2>
                  <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">{locale.about.thanks}</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <a href="https://maddixtools.vercel.app" target="_blank" rel="noreferrer" className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-left transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950">
                    <p className="text-sm uppercase tracking-[0.18em] text-slate-500">{locale.about.deploy}</p>
                    <p className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">https://maddixtools.vercel.app</p>
                  </a>
                  <a href="https://github.com/maddixmhn/Maddix-tools" target="_blank" rel="noreferrer" className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-left transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950">
                    <p className="text-sm uppercase tracking-[0.18em] text-slate-500">{locale.about.repo}</p>
                    <p className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">maddixmhn/Maddix-tools</p>
                  </a>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
                  <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{locale.about.existing}</p>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}


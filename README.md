# Maddix Tools

[فارسی](README.fa.md) · [Live](https://maddixtools.vercel.app)

A bilingual (Persian and English) toolbox for network checks, security labs and everyday developer work. It is one page of plain JavaScript; each tool is a file in `tools/`.

![The page: 92 tools in groups, with search](docs/home.png)

| Group | Examples |
|---|---|
| Recon | DNS and WHOIS lookup, subdomain finder, HTTP headers, URL analyser |
| Defence | Password tools, hash identifier, network diagnostics |
| Labs and payloads | Reverse shell, XSS, SQLi and LFI references for authorised practice |
| Crypto | AES, hashes, ciphers, JWT decoder, encoders |
| Nova Proxy and V2Ray | Worker, set-up wizard, clean-IP radar, configuration editor |
| Everyday | JSON, YAML, regex, time zones, QR codes, text and image tools |

Use the security tools only on systems you own or have written permission to test.

## Run it

```bash
npm install
node server.js       # http://localhost:3000, with the terminal and WebSocket tools
```

Without Node.js, `python server.py` serves the page alone. The terminal tool runs commands on the computer that runs `server.js`, so keep the server on your own machine.

## Add a tool

Create `tools/<name>.js` (the default export returns the HTML, `init` starts it) and add one line to `catalog.js`.

## Licence

[MIT](LICENSE) for this project's own code. The folder `sourse/` holds other people's projects under their own terms: see [NOTICE.md](NOTICE.md).

## Maddix Suite

The small suite below changes only what it can undo. The larger toolkit with more than 100 Windows and Linux tools lives in [`suite/kit`](suite/kit/README.md); it was the repository MaddixSuite until 30 December 2026.

Open **System → Maddix Suite** for the files and SHA-256 checks. Read the script before running it. Run from a private folder. Use administrator rights for changes. PowerShell 5.1 and 7 use the same file.

Use `sh suite/maddix.sh` or `.\suite\maddix.ps1`. Append `--fa` for Persian, then optionally `--dry-run` before a change. With no command the menu opens.

- `look` uses local data. Update lists can be stale. Missing permissions hide some processes and events. Linux checks UID zero and common admin groups, not all sudo policies. `look --json` creates a sensitive local file named `maddix.json` and needs Python 3 on Linux.
- `update` uses the native package manager. On Windows choose `update winget` or `update windows`. Updates contact configured sources and have no Suite undo.
- `harden` increases OpenSSH logging on Linux with systemd. On Windows it disables drive AutoRun through machine policy.
- `firewall` lists rules. Use `firewall open 8080` or `firewall close 8080` for inbound TCP. Management ports are reserved. Firewalld uses the default zone. Its rules and nftables changes are temporary. nftables needs an existing inet filter input chain. Other policies can override a rule.
- `undo` reverses the latest hardening or firewall change. Run one instance at a time. Avoid intervening manual edits. Linux backups live under `/var/lib/maddix-suite`. Windows stores previous values under `HKLM\SOFTWARE\MaddixSuite`.

Run `node --test tests/*.test.mjs` and, on Windows, `.\tests\suite.windows.ps1` in both shells.

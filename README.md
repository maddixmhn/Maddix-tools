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

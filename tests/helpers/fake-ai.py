# A stand-in AI: checks the request, asks one question, then answers with a script.
import http.server,json,os,tempfile
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def out(self,c,o): b=json.dumps(o,ensure_ascii=False).encode(); self.send_response(c); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self): self.out(200,{'data':[{'id':'m-one'},{'id':'m-two'}]})
    def do_POST(self):
        r=json.loads(self.rfile.read(int(self.headers['Content-Length']))); open(os.path.join(tempfile.gettempdir(),'last.json'),'w').write(json.dumps(r))
        if self.headers.get('Authorization')!='Bearer test-key-123': return self.out(401,{'error':{'message':'bad key'}})
        t=r['messages'][-1]['content']; F='```'
        a={'file':f'Makes a file.\n{F}bash\nset -euo pipefail\necho hi > /root/maddix-test\nid -u\necho "password=hunter2secret"\n{F}','wall':f'Blocks all.\n{F}bash\nset -e\niptables -P INPUT DROP\niptables -F INPUT\n{F}','bad':f'x\n{F}bash\nrm -rf /\n{F}','broken':f'x\n{F}bash\nif true; then\n{F}',
           'ps-file':f'x\n{F}powershell\nWrite-Output "password=hunter2secret"\n{F}','ps-broken':f'x\n{F}powershell\nif ($true) {{\n{F}',
           'ps-wall':f'x\n{F}powershell\nNew-NetFirewallRule -DisplayName maddix-test -Direction Inbound -Action Block -Protocol TCP -LocalPort 4444 | Out-Null\n{F}'}.get(t.strip())
        self.out(200,{'choices':[{'message':{'content':a or 'Which domain? '+t[-40:]}}]})
http.server.HTTPServer(('localhost',20128),H).serve_forever()

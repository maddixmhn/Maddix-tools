import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, writeFileSync, readFileSync, symlinkSync, rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import render from '../tools/maddix-suite.js';

function sandbox(t) {
  const dir = mkdtempSync(join(tmpdir(),'suite-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const read = name => readFileSync(join(dir,name),'utf8');
  const put = (name,data) => writeFileSync(join(dir,name),data,{mode:0o700});
  const mock = (name,body=':') => put(name,'#!/bin/sh\necho "'+name+' $*" >> calls\n'+body+'\n');
  for(const name of ['cat','cmp','cp','mv','mkdir','rmdir','grep','awk','mktemp','python3','cut']) {
    const path = spawnSync('/bin/sh',['-c','command -v '+name],{encoding:'utf8'}).stdout.trim();
    if(path) symlinkSync(path,join(dir,name));
  }
  put('config','Port 2222\n');
  put('suite',readFileSync('suite/maddix.sh','utf8').replace('/var/lib/maddix-suite',dir+'/state').replace('/etc/ssh/sshd_config',dir+'/config').replace('/etc/xrdp/xrdp.ini',dir+'/rdp'));
  const run = (args,input='yes\n',ok=true)=>{
    const r=spawnSync('/bin/sh',['suite',...args.split(' ').filter(Boolean)],{input,cwd:dir,env:{PATH:dir},encoding:'utf8'});
    assert.equal(r.status===0,ok,args+' '+r.stderr);
    return r.stdout;
  };
  return {run,mock,read};
}

test('SSH preview, refusal, invalid candidate, reload and undo',t=>{
  const {run,mock,read}=sandbox(t);
  run('harden','',false);
  mock('systemctl'); mock('sshd','[ "$2" != -f ]');
  run('--dry-run harden');
  run('harden','no\n',false);
  run('harden','yes\n',false);
  assert.equal(read('config'),'Port 2222\n');
  assert.doesNotMatch(read('calls'),/reload/);
  mock('sshd');
  run('harden');
  assert.equal(read('config'),'LogLevel VERBOSE\nPort 2222\n');
  run('undo');
  assert.equal(read('config'),'Port 2222\n');
  assert.equal(read('calls').match(/reload/g).length,2);
});
test('failed reload restores original',t=>{
  const {run,mock,read}=sandbox(t);
  mock('sshd');mock('systemctl','[ "$1" != reload ]');
  run('harden','yes\n',false);
  assert.equal(read('config'),'Port 2222\n');
});
for (const backend of ['ufw','firewall-cmd','nft']) {
  test(backend+' validates, protects active sessions and reverses rules',t=>{
    const {run,mock,read}=sandbox(t);
    mock('ss','echo connected');
    mock(backend, {
      ufw:'echo "Status: active"; if [ -f made ]; then echo "8080/tcp ALLOW Anywhere # MaddixSuite1"; fi; if [ "$1" = insert ]; then echo yes > made; fi',
      'firewall-cmd':'case "$1" in --query*) exit 1;; esac',
      nft:'if [ -f made ]; then echo \'tcp dport 8080 accept comment "MaddixSuite1" # handle 42\'; fi; if [ "$1" = insert ]; then echo yes > made; fi'
    }[backend]);
    for(const arg of ['close 2222','close 22','open 65536','open -1','open 1x','bad 80']) run('firewall '+arg,'yes\n',false);
    run('firewall open 8080');
    run('undo','yes\n',false);
    mock('ss');
    run('undo');
    assert.match(read('calls'),/delete allow 8080|remove-rich-rule=.*8080|delete rule inet filter input handle 42/);
  });
}
for(const [tool,cmd] of Object.entries({'apt-get':'upgrade',dnf:'upgrade',pacman:'-Syu',zypper:'update'})){
  test(tool+' uses cached look and confirmed update',t=>{
    const {mock,run,read}=sandbox(t);
    mock(tool);mock('ss','echo LISTENER');
    run('--fa look --json');
    assert.match(JSON.parse(read('maddix.json')).report.join(' '),/پورت‌ها.*LISTENER/);
    run('update','no\n',false);
    assert.ok(!read('calls').includes(tool+' '+cmd+'\n'));
    run('update');
    assert.ok(read('calls').includes(tool+' '+cmd+'\n'));
  });
}
test('both languages link the exact reviewed bytes',()=>{
  for(const lang of ['en','fa']) for(const ext of ['sh','ps1']){
    const file='suite/maddix.'+ext;
    const html=render(lang);
    assert.ok(html.includes('href="'+file+'"'));
    assert.ok(html.includes(createHash('sha256').update(readFileSync(file)).digest('hex')));
    assert.ok(html.includes(lang==='fa'?'--fa --dry-run harden':' --dry-run harden'));
  }
});
test('protect custom SSH and restore nested changes in order',t=>{
  const {mock,run,read}=sandbox(t);
  mock('sshd','echo "port 2222"');mock('ss');mock('systemctl');
  mock('firewall-cmd','case "$1" in --query*) exit 1;; --get-default-zone) echo public;; esac');
  run('firewall close 2222','yes\n',false);
  run('harden');
  run('','4\n2\n8080\nyes\n');
  run('undo');
  assert.match(read('calls'),/--zone=public --remove-rich-rule=.*8080.*drop/);
  run('undo');
  assert.equal(read('config'),'Port 2222\n');
  run('undo','',false);
});

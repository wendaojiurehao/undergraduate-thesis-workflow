import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const src = ['data','content','zip','app'].map(f=>fs.readFileSync('site/'+f+'.js','utf8')).join('\n');
const ctx = vm.createContext({
  Blob, TextEncoder, setInterval:()=>{}, document:{addEventListener(){}},
  window:{addEventListener(){}}, localStorage:{getItem:()=>null}
});
vm.runInContext(src.trimEnd().replace(/changePage\(\);$/,''),ctx);
const get = expr=>vm.runInContext(expr,ctx);
for(let major=0;major<9;major++){
  for(let kind=0;kind<6;kind++){
    for(let stage=0;stage<10;stage++){
      get(`Object.assign(state,{major:${major},kind:${kind},stage:${stage}})`);
      assert.ok(get('suggested().every(([s,r])=>s && r.length)'));
      assert.ok(get('autoTeam().every(id=>DB.roles[id])'));
      assert.ok(get('DB.templates[steps[state.stage][6]+".md"]'));
    }
  }
}
get('state.team=Object.keys(roleEN)');
for(const client of ['codex','claude-code','opencode']){
  get(`state.client="${client}"`);
  assert.equal(get('Object.keys(teamFiles()).filter(x=>x.includes("thesis-")&&!x.endsWith("SKILL.md")).length'),19);
}
const result = get('archive(projectFiles())');
fs.writeFileSync(path.join(os.tmpdir(),'thesis-desk-test.zip'),new Uint8Array(await result.arrayBuffer()));
assert.equal(get('DB.skills.length'),62);
assert.equal(get('Object.keys(DB.templates).length'),11);
assert.equal(get('titlesEN.length'),62);
assert.equal(get('skillNotes.length'),62);
get('installRows=DB.skills');
assert.equal(get('commandText()').split('\n').filter(s=>/^npx skills add [\w./-]+@[a-f0-9]{40} --skill [a-z0-9-]+ --agent opencode$/.test(s)).length,62);
assert.ok(get('Object.values(DB.roles).every(x=>x.includes("tools: Read"))'));
console.log('Passed 540 recommendation combinations, 3 team formats and project generation.');

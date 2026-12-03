import {readFile,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const required=[
'README.md','PLAN.md','AGENTS.md','BACKLOG.md','STATUS.md','.gitignore','.node-version',
'docs/01-PRODUCT.md','docs/02-DESIGN.md','docs/03-ARCHITECTURE.md','docs/04-DATABASE.md',
'docs/05-SUPABASE-MCP.md','docs/06-DEPLOY-VERCEL.md','docs/07-CONTENT.md','docs/08-ACCEPTANCE.md',
'docs/09-SOURCES.md','docs/10-REFERENCE-REUSE.md','docs/11-MOTION.md',
'toolkit/PROMPTS.md','toolkit/SKILLS.md','toolkit/event-content.example.json',
'toolkit/assets.example.json','toolkit/source-references.json','toolkit/Initialize-Web.ps1',
'toolkit/templates/env.example','toolkit/templates/vercel.example.json',
'toolkit/templates/supabase-mcp.example.json','toolkit/templates/tokens.css'
];
for(const name of required) assert((await stat(path.join(root,name))).isFile(),'Missing '+name);
let all=[];
async function walk(relative){
 for(const entry of await readdir(path.join(root,relative),{withFileTypes:true})){
  const name=path.join(relative,entry.name);
  if(entry.isDirectory()) await walk(name);
  else if(entry.isFile()) all.push(name);
 }
}
await walk('docs');await walk('toolkit');await walk('.agents');
all.push(...required.filter(x=>!x.includes('/')&&x.endsWith('.md')));
let jsonCount=0,linkCount=0;
for(const name of all){
 const full=path.join(root,name);
 if(name.endsWith('.json')){JSON.parse(await readFile(full,'utf8'));jsonCount++;}
 if(!name.endsWith('.md'))continue;
 const md=await readFile(full,'utf8');
 for(const match of md.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)){
  let target=match[1].replace(/^<|>$/g,'');
  if(/^[a-z][a-z0-9+.-]*:/i.test(target)||target.startsWith('#'))continue;
  target=decodeURIComponent(target.split('#')[0]);
  const resolved=path.resolve(path.dirname(full),target);
  const relative=path.relative(root,resolved);
  assert(!relative.startsWith('..')&&!path.isAbsolute(relative),'Link outside root in '+name);
  await stat(resolved);linkCount++;
 }
}
const fixture=JSON.parse(await readFile(path.join(root,'toolkit/event-content.example.json'),'utf8'));
assert.equal(fixture.graduate.name,'Nguyễn Trọng Tín');
assert.equal(new Date(fixture.event.startsAt).toISOString(),'2026-12-20T01:00:00.000Z');
assert.equal(fixture.event.timezone,'Asia/Ho_Chi_Minh');
assert.equal(fixture.event.mapsUrl,null);
assert.equal(fixture.event.endsAt,null);
assert.equal(fixture.graduate.university,null);
assert.equal(fixture.graduate.major,null);
assert.equal(fixture.journey.length,0);
const config=JSON.parse(await readFile(path.join(root,'toolkit/templates/vercel.example.json'),'utf8'));
assert.equal(config.framework,'nextjs');assert(!config.outputDirectory);assert(!config.rewrites);
const mcp=JSON.parse(await readFile(path.join(root,'toolkit/templates/supabase-mcp.example.json'),'utf8'));
const url=new URL(mcp.mcpServers.supabase.url);
assert.equal(url.searchParams.get('read_only'),'true');assert(url.searchParams.get('project_ref'));
for(const skill of ['ui-design','scroll-storytelling','web-3d-scenes']){
 const dir=path.join(root,'.agents/skills',skill);
 const record=JSON.parse(await readFile(path.join(dir,'.ui-motion-skills.manifest.json'),'utf8'));
 assert.equal(record.version,2);assert.equal(record.skill,skill);
 for(const [name,digest]of Object.entries(record.files)){
  const data=await readFile(path.join(dir,name));
  assert.equal(createHash('sha256').update(data).digest('hex'),digest,'Hash mismatch: '+skill);
 }
}
console.log('PASS: '+required.length+' required files; '+jsonCount+' JSON; '+linkCount+' local links; event/config invariants; 3 skill SHA256 manifests.');
console.log('Application, database/RLS, API and deployment checks: NOT RUN (planning toolkit).');

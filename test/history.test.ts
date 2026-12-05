import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseHistory, generateHistoryTsx, buildHistory } from '../scripts/history.mjs'

const source=await readFile('docs/history/integrated-history.md','utf8')
test('all locales share section and evidence/numeric structure',()=>{
  const parsed=parseHistory(source)
  assert.deepEqual(Object.keys(parsed.pages),['ko','en','ja'])
  assert.equal(parsed.pages.ko.length,parsed.pages.en.length)
  assert.equal(parsed.pages.ko.length,parsed.pages.ja.length)
  assert.equal(parsed.evidence.length,14)
  assert.throws(()=>parseHistory(source.replace('## ja','## en')),/locale/)
  assert.throws(()=>parseHistory(source.replace('[E1] [E2]','[E99] [E2]')),/evidence/)
  assert.throws(()=>parseHistory(source.replace('2–4 workers','2–5 workers')),/numeric mismatch/)
  for (const digit of ['５','٥','𝟝','Ⅴ','⑤']) {
    assert.throws(()=>parseHistory(source.replace('2–4 workers','2–'+digit+' workers')),/numeric mismatch/)
    assert.throws(()=>parseHistory(source.replace('2–4 workers','2–4 workers '+digit)),/numeric mismatch/)
  }
  const shared=source.replace('2~4개 워커','２~４개 워커').replace('2–4 workers','２–４ workers').replace('2～4 個','２～４ 個')
  assert.doesNotThrow(()=>parseHistory(shared))
  assert.throws(()=>parseHistory(source.replace('https://github.com/hslcrb/theswitcher/','javascript:')),/Invalid evidence/)
  assert.throws(()=>parseHistory(source.replace('/docs/DEVLOG.ko.md','/../DEVLOG.ko.md')),/Invalid evidence/)
})
test('deterministic TSX; Markdown is string data, not executable JSX',()=>{
  const original=generateHistoryTsx(source)
  assert.equal(original,generateHistoryTsx(source))
  const updated=generateHistoryTsx(source.replace('폰트 변환을 기기 안으로','새 제목 <script>alert(1)</script>'))
  assert.notEqual(updated,original)
  assert.ok(updated.includes(JSON.stringify('새 제목 <script>alert(1)</script>')))
  for(const locale of ['en','ja']){
    const segment=(s:string)=>s.split('"'+locale+'": <main')[1].split('\n')[0]
    assert.equal(segment(updated),segment(original))
  }
})
test('actual TSX compilation and static HTML; hostile text escaped',async()=>{
  const {transform}=await import('esbuild')
  const outdir=await mkdtemp(join(tmpdir(),'switcher-history-'))
  try{
    const result=await buildHistory({transform,outdir})
    assert.equal(result.routes.length,3)
    assert.equal(await readFile(join(outdir,'index.html'),'utf8'),await readFile(join(outdir,'ko','index.html'),'utf8'))
    assert.ok(!result.tsx.includes('\u2014'))
    for(const locale of ['ko','en','ja']){
      const html=await readFile(join(outdir,locale,'index.html'),'utf8')
      assert.ok(html.includes('<html lang="'+locale+'">'))
      assert.ok(html.includes('aria-current="page"'))
      assert.ok(!html.includes('<script'))
    }
    const {code}=await transform(generateHistoryTsx(source.replace('폰트 변환을 기기 안으로','<script>alert(1)</script>')),{loader:'tsx',jsxFactory:'h',format:'esm',target:'es2022'})
    const {pages}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
    assert.ok(pages.ko.html.includes('&lt;script&gt;'))
    assert.ok(!pages.ko.html.includes('<script>'))
  }finally{await rm(outdir,{recursive:true,force:true})}
})

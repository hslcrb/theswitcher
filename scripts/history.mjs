import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

export const locales = ['ko', 'en', 'ja']
const titles = {ko:'통합 개발기',en:'Development history',ja:'統合開発記録'}
const names = {ko:'한국어',en:'English',ja:'日本語'}

// A deliberately narrow Markdown grammar: headings, prose, and a shared evidence list.
// 원천을 JSX 코드나 raw HTML로 실행하지 않는다.
export function parseHistory(source) {
  const pages = Object.create(null), evidence = []
  let locale = '', section, title = ''
  for (const raw of source.replace(/\r\n/g,'\n').split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (!title && /^# [^#]/.test(line)) { title=line.slice(2); continue }
    const match = /^## (ko|en|ja|evidence)$/.exec(line)
    if (match) {
      locale=match[1]; section=undefined
      if (locale==='evidence') {
        if (Object.keys(pages).length!==3 || evidence.length) throw Error('Evidence must follow all locales')
      } else {
        if (locale!==locales[Object.keys(pages).length] || evidence.length) throw Error('Missing, duplicate or out-of-order locale')
        pages[locale]=[]
      }
      continue
    }
    if (locale==='evidence') {
      const link=/^- \[(E[1-9]\d*) ([^\]\r\n]+)\]\((https:\/\/github\.com\/hslcrb\/theswitcher\/(?:blob|tree|commit)\/[a-f0-9]{40}(?:\/[A-Za-z0-9._/-]+)?)\)$/.exec(line)
      if(!link || evidence.some(e=>e.id===link[1]) || new URL(link[3]).pathname.split('/').some(p=>p==='..')) throw Error('Invalid evidence link')
      evidence.push({id:link[1],label:link[2],href:link[3]}); continue
    }
    if (!pages[locale]) throw Error('Expected locale heading')
    if (/^### [^#]/.test(line)) { section={heading:line.slice(4),paragraphs:[]};pages[locale].push(section);continue }
    if (!section || /^#/.test(line)) throw Error('Expected section heading')
    section.paragraphs.push(line)
  }
  if(!title || !evidence.length || locales.some(l=>!pages[l]?.length)) throw Error('Incomplete history')
  const signature = section => {
    const body=section.paragraphs.join(' ')
    const refs=[...body.matchAll(/\[(E\d+)\]/g)].map(m=>m[1])
    if(!section.paragraphs.length || !refs.length || refs.some(id=>!evidence.some(e=>e.id===id))) throw Error('Empty section or unknown evidence')
    return refs.join(',')+'|'+(body.match(/\d+/g)??[]).join(',')
  }
  const baseline=pages.ko.map(signature).join(';')
  for(const l of locales) if(pages[l].map(signature).join(';')!==baseline) throw Error('Locale section/evidence/numeric mismatch: '+l)
  return {title,pages,evidence}
}

// Only fixed JSX elements/attributes are emitted; all document strings are JSON literals.
// A small build-time JSX factory preserves escaped text and does not add a browser runtime.
const factory = `
const escape = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function h(tag, props, ...children) {
  const attrs=Object.entries(props??{}).map(([k,v])=>' '+k+'="'+escape(v)+'"').join('');
  return {html:'<'+tag+attrs+'>'+children.flat(Infinity).map(c=>c && typeof c==='object'?c.html:escape(c??'')).join('')+'</'+tag+'>'};
}
`
export function generateHistoryTsx(source) {
  const {title,pages,evidence}=parseHistory(source)
  const q=value=>JSON.stringify(value)
  const entries=locales.map(l=>{
    const navigation=locales.map(other=>'<a href={'+q('/history/'+other+'/')+'} hreflang={'+q(other)+'} lang={'+q(other)+'}'+(l===other?' aria-current="page"':'')+'>{'+q(names[other])+'}</a>').join('')
    const sections=pages[l].map(section=>'<section><h2>{'+q(section.heading)+'}</h2>'+section.paragraphs.map(p=>'<p>{'+q(p)+'}</p>').join('')+'</section>').join('')
    const sources=evidence.map(e=>'<li><a href={'+q(e.href)+'} rel="noreferrer noopener">{'+q(e.id+' '+e.label)+'}</a></li>').join('')
    return q(l)+': <main class="page history"><header class="top"><h1>{'+q(titles[l])+'}</h1><a href="/">The Switcher</a></header><nav aria-label="Language" class="history-nav">'+navigation+'</nav><article><p class="history-kicker">{'+q(title)+'}</p>'+sections+'<section><h2>{'+q({ko:'근거',en:'Evidence',ja:'根拠'}[l])+'}</h2><ul>'+sources+'</ul></section></article></main>'
  })
  return '// Generated from integrated-history.md; do not edit.\n'+factory+'\nexport const pages = {\n'+entries.join(',\n')+'\n};\n'
}
export function renderDocument(locale, markup) {
  if(!locales.includes(locale)) throw Error('Unknown locale')
  return '<!doctype html>\n<html lang="'+locale+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>'+titles[locale]+' | The Switcher</title><link rel="stylesheet" href="/assets/app.css"><link rel="stylesheet" href="/history.css"></head><body>'+markup+'</body></html>\n'
}
export async function buildHistory({transform, sourcePath='docs/history/integrated-history.md', outdir='dist/history'}){
  const source=await readFile(sourcePath,'utf8')
  const tsx=generateHistoryTsx(source)
  // Compile with the already pinned esbuild dependency; TSX is regenerated on every build.
  const {code}=await transform(tsx,{loader:'tsx',jsxFactory:'h',format:'esm',target:'es2022'})
  const {pages}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
  const html=Object.fromEntries(locales.map(l=>[l,renderDocument(l,pages[l].html)]))
  // Validate and compile before writing any route.
  for(const l of locales){
    await mkdir(join(outdir,l),{recursive:true})
    await writeFile(join(outdir,l,'index.html'),html[l])
  }
  await writeFile(join(outdir,'index.html'),html.ko)
  return {tsx, routes:locales.map(l=>'/history/'+l+'/')}
}

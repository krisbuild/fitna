/**
 * Builds the Zuri Cookbook as a print-ready A4 PDF from the same recipe data the app uses
 * (data/cookbook.ts), so the book and the Cookbook tab never drift apart.
 *
 *   npm run cookbook:pdf                 -> "The Zuri Cookbook (draft).pdf" in the repo root
 *   npm run cookbook:pdf -- out/book.pdf -> custom output path
 *
 * Needs Playwright with Chromium, and Python 3 with pypdf for the contents page numbers
 * (without pypdf the book is still built, just without page numbers in the contents).
 * Two passes: the first finds the page each chapter and recipe starts on, the second
 * prints the contents with those numbers.
 */
/* eslint-disable @typescript-eslint/no-var-requires */
import fs from "fs";
import os from "os";
import path from "path";
import { execFileSync } from "child_process";
import { COOKBOOK } from "../../data/cookbook";
import { SPICES } from "../../data/cookbook-spices";
import type { Recipe } from "../../lib/types";

const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "../..");
const PUB = path.join(ROOT, "public");
const FONT = path.join(__dirname, "fonts", "Fraunces-latin.woff2");
const C: Recipe[] = COOKBOOK;
const out = path.resolve(process.argv[2] || path.join(ROOT, "The Zuri Cookbook (draft).pdf"));

const esc = (t: unknown) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const src = (p: string) => 'file://' + PUB + p;
const shelf = (r: Recipe) => (r.tags.includes('smoothie') ? 'Smoothie' : r.seasons.map((s) => s[0].toUpperCase() + s.slice(1)).join(' · '));

// "Title. Rest of step" -> bold lead-in
const stepText = (t: string) => {
  const m = t.match(/^([^.]{2,40})\.\s+(.*)$/);
  return m ? `<b>${esc(m[1])}.</b> ${esc(m[2])}` : esc(t);
};

const CHAPTERS = [
  { title: 'Mains', kicker: 'Chapter one', blurb: 'Hearty Nigerian plates for lunch and dinner.', color: '#C2401A', match: (r: Recipe) => !r.tags.includes('smoothie') },
  { title: 'Smoothies for Weight Gain', kicker: 'Chapter two', blurb: 'Thick, filling smoothies to add healthy calories.', color: '#6B4FB8', match: (r: Recipe) => r.tags.includes('smoothie') },
];

// The spice rack: a photo of each spice the recipe uses, with its amount.
const rackHTML = (r: Recipe) =>
  r.spices && r.spices.length
    ? `<div class="rack"><h3 class="rack-t">Spice rack</h3><div class="tiles">${r.spices
        .map(({ key, amount }) => `<div class="tile"><div class="ph"><img src="${src(SPICES[key].image)}"></div><div class="nm">${esc(SPICES[key].name)}</div><div class="am">${esc(amount)}</div></div>`)
        .join('')}</div></div>`
    : '';

function recipeHTML(r: Recipe, n: number) {
  const ing = r.ingredients
    .map((t: string) => (t.startsWith('## ') ? `<li class="h">${esc(t.slice(3))}</li>` : `<li>${esc(t.replace(/^Optional:\s*/i, ''))}${/^Optional:/i.test(t) ? ' <i>(optional)</i>' : ''}</li>`))
    .join('');
  const groups: Record<number, string> = {};
  (r.stepGroups || []).forEach((g) => (groups[g.start] = g.title));
  // The cooking journey: every step in order, each with its photo beside it where there is one.
  let side = 0;
  const steps = r.steps
    .map((t, k) => {
      const si = r.stepImages && r.stepImages[k];
      const head = groups[k] ? `<div class="stage"><span>${esc(groups[k])}</span></div>` : '';
      if (!si) return `${head}<div class="jstep text"><div class="num">${k + 1}</div><p>${stepText(t)}</p></div>`;
      const flip = side++ % 2 === 1;
      return `${head}<div class="jstep photo${flip ? ' flip' : ''}"><img src="${src(si)}"><div class="txt"><div class="num big">${k + 1}</div><p>${stepText(t)}</p></div></div>`;
    })
    .join('');
  const more = (r.moreNutrition || []).map((x) => `<tr class="${x.indent ? 'in' : ''}"><td>${esc(x.label)}</td><td>${esc(x.value)}</td></tr>`).join('');
  const brk = (r.ingredientBreakdown || []).map((b) => `<tr><td>${esc(b.item)}</td><td>${b.kcal}</td><td>${b.proteinG}g</td></tr>`).join('');

  return `
  <section class="opener" id="recipe-${n}">
    <div class="photo" style="background-image:url('${r.image ? src(r.image) : ''}')"></div>
    <div class="cap">
      <div class="eyebrow">No. ${n} &nbsp;·&nbsp; ${shelf(r)} &nbsp;·&nbsp; ${esc(r.region)}</div>
      <h2>${esc(r.title)}</h2>
      <p class="desc">${esc(r.description)}</p>
      <div class="facts">
        <div><span>Prep</span>${r.prepMinutes} min</div>
        ${r.cookMinutes ? `<div><span>Cook</span>${r.cookMinutes} min</div>` : `<div><span>Cook</span>None</div>`}
        <div><span>Serves</span>${r.servings}</div>
        <div><span>Per serving</span>${r.caloriesPerServing} kcal</div>
      </div>
    </div>
    <span class="marker">ZURI-RECIPE-${n}</span>
  </section>
  <section class="body">
    ${rackHTML(r)}
    ${r.history ? `<aside class="hist"><h3 class="kick">A little history</h3><p>${esc(r.history)}</p></aside>` : ''}
    <div class="ing"><div class="ing-head"><h3>Ingredients</h3><span class="serves">Serves ${r.servings}</span></div><ul>${ing}</ul></div>
    <div class="macros-strip"><span class="lbl">Per serving</span><div><b>${r.caloriesPerServing}</b>kcal</div><div><b>${r.proteinG}g</b>protein</div><div><b>${r.carbsG}g</b>carbs</div><div><b>${r.fatG}g</b>fat</div></div>
  </section>
  <section class="journey">
    <div class="kick">From start to finish</div>
    <h2 class="jtitle">How to cook it</h2>
    ${steps}
    <div class="done">Enjoy your ${esc(r.title)}.</div>
    ${more || brk ? `<div class="nut"><h3 class="kick">Full nutrition per serving</h3>${more ? `<table class="more">${more}</table>` : ''}${brk ? `<h4>What each ingredient adds</h4><table class="brk"><tr><th>Ingredient</th><th>Kcal</th><th>Protein</th></tr>${brk}</table>` : ''}</div>` : ''}
  </section>`;
}

function bookHTML(toc: Record<string, number>): string {
let n = 0;
const chaptersHTML = CHAPTERS.map((ch, ci) => {
  const rs = C.filter(ch.match);
  const recs = rs.map((r) => recipeHTML(r, ++n)).join('');
  return `<section class="divider" style="background:${ch.color}"><div class="kicker">${ch.kicker}</div><h1>${esc(ch.title)}</h1><p>${esc(ch.blurb)}</p><span class="marker">ZURI-CHAPTER-${ci + 1}</span></section>${recs}`;
}).join('');

n = 0;
const contents = CHAPTERS.map((ch, ci) => {
  const rs = C.filter(ch.match);
  return `<div class="tc-ch"><span>${esc(ch.title)}</span><span>${toc['ZURI-CHAPTER-' + (ci + 1)] || ''}</span></div>${rs
    .map((r) => {
      n++;
      return `<div class="tc-r"><span class="no">${n}</span><span class="t">${esc(r.title)}</span><span class="dots"></span><span class="pg">${toc['ZURI-RECIPE-' + n] || ''}</span></div>`;
    })
    .join('')}`;
}).join('');

const hero = C[0].image;
return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Fraunces';src:url('file://${FONT}') format('woff2');font-weight:100 900;}
@page{size:A4;margin:16mm 17mm 20mm;background:#FBF6EE}
@page bleed{margin:0}
:root{--paper:#FBF6EE;--ink:#2B211B;--soft:#7A6A5C;--line:#E7DCCB;--pepper:#C2401A;--palm:#D99A12;--tint:#F3EADB}
*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:var(--paper);color:var(--ink);font:10.5pt/1.55 Inter,sans-serif}
h1,h2,h3{font-family:Fraunces,serif;font-weight:600;margin:0}
.marker{position:absolute;left:4mm;bottom:2mm;font-size:3pt;color:rgba(128,128,128,.02)}
.kick{font:600 8pt Inter,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:var(--pepper);margin-bottom:6pt}

.cover,.opener,.divider,.back{page:bleed;break-before:page;width:210mm;height:297mm;position:relative;overflow:hidden}
.cover{background:#1A120D url('${src(hero || '')}') center/cover;color:#fff}
.cover::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,12,8,.15) 30%,rgba(20,12,8,.88) 78%)}
.cover .in{position:absolute;left:18mm;right:18mm;bottom:24mm;z-index:1}
.cover .tag{font:600 9pt Inter;letter-spacing:.3em;text-transform:uppercase;color:#FFC531}
.cover h1{font-size:58pt;line-height:1;margin:8pt 0 10pt}
.cover p{font-size:13pt;max-width:120mm;color:#F1E6D6;margin:0}
.cover .ed{margin-top:16pt;font-size:9pt;letter-spacing:.18em;text-transform:uppercase;color:#D9C7B2}

.front{break-before:page}
.front h2{font-size:30pt;margin-bottom:6pt}
.note{border:1px dashed #C9B79F;background:var(--tint);padding:10pt 12pt;border-radius:6pt;color:var(--soft);font-style:italic;margin:14pt 0}
.tc-ch{display:flex;justify-content:space-between;font:600 15pt Fraunces,serif;border-bottom:2px solid var(--ink);padding:18pt 0 4pt;margin-bottom:4pt}
.tc-r{display:flex;align-items:baseline;gap:8pt;padding:5pt 0;font-size:11.5pt}
.tc-r .no{width:18pt;color:var(--pepper);font:600 11pt Fraunces}.tc-r .dots{flex:1;border-bottom:1px dotted #BCA98F;transform:translateY(-3pt)}
.tc-r .pg{font-variant-numeric:tabular-nums;min-width:18pt;text-align:right}

.divider{color:#fff;display:flex;flex-direction:column;justify-content:center;padding:0 22mm}
.divider .kicker{font:600 10pt Inter;letter-spacing:.3em;text-transform:uppercase;opacity:.85}
.divider h1{font-size:50pt;line-height:1.05;margin:10pt 0}
.divider p{font-size:14pt;max-width:120mm;opacity:.92}

.opener{background:var(--paper)}
.opener .photo{height:63%;background:#ddd center/cover}
.opener .cap{padding:12mm 18mm 0}
.eyebrow{font:600 8.5pt Inter;letter-spacing:.22em;text-transform:uppercase;color:var(--pepper)}
.opener h2{font-size:31pt;line-height:1.08;margin:6pt 0 8pt}
.desc{font-size:12pt;color:var(--soft);margin:0 0 12pt;max-width:160mm}
.facts{display:flex;gap:0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.facts div{flex:1;padding:7pt 0;font:600 13pt Fraunces;text-align:center;border-right:1px solid var(--line)}.facts div:last-child{border-right:0}
.facts span{display:block;font:600 7pt Inter;letter-spacing:.2em;text-transform:uppercase;color:var(--soft);margin-bottom:2pt}

.body{break-before:page}
.rack{margin-bottom:14pt}
.rack-t{font-size:20pt;margin:0 0 9pt}
.tiles{display:flex;gap:4mm}
.tile{width:21mm;text-align:center}
.tile .ph{width:21mm;height:21mm;border-radius:6pt;border:1px solid var(--line);overflow:hidden;position:relative}
.tile .ph img{position:absolute;width:160%;height:160%;left:-30%;top:-30%;display:block}
.tile .nm{font-size:8pt;line-height:1.2;margin-top:4pt}
.tile .am{font:600 8.5pt Inter;color:var(--pepper);margin-top:1pt}
.hist{border-left:3px solid var(--palm);background:var(--tint);padding:10pt 14pt;margin-bottom:16pt}
.hist p{margin:0;font:italic 11.5pt/1.6 Fraunces,serif}
.ing{background:var(--tint);border-radius:8pt;padding:13pt 15pt 10pt}
.ing-head{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:4pt}
.ing h3{font-size:20pt}.serves{color:var(--soft);font-size:9pt}
.ing ul{list-style:none;margin:0;padding:0;font-size:9.6pt;columns:2;column-gap:10mm}
.ing li{padding:3.4pt 0;border-bottom:1px solid #E5D8C4;break-inside:avoid}.ing li i{color:var(--soft)}
.ing li.h{border:0;padding:9pt 0 2pt;font:600 7pt Inter;letter-spacing:.2em;text-transform:uppercase;color:var(--pepper);break-after:avoid}
.macros-strip{display:flex;align-items:center;margin-top:12pt;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:8pt 0}
.macros-strip .lbl{font:600 7pt Inter;letter-spacing:.2em;text-transform:uppercase;color:var(--pepper);width:30mm}
.macros-strip div{flex:1;text-align:center;font-size:7.5pt;letter-spacing:.12em;text-transform:uppercase;color:var(--soft)}
.macros-strip b{display:block;font:600 16pt Fraunces;letter-spacing:0;text-transform:none;color:var(--ink)}

.journey{break-before:page}
.jtitle{font-size:26pt;margin:2pt 0 10pt}
.stage{margin:16pt 0 8pt;border-bottom:2px solid var(--ink);padding-bottom:3pt;break-after:avoid}
.stage span{font:600 15pt Fraunces}
.jstep{break-inside:avoid}
.jstep.text{display:flex;gap:10pt;margin:8pt 0 8pt 2pt}
.jstep .num{font:600 16pt/1 Fraunces;color:var(--pepper);min-width:18pt;padding-top:1pt}
.jstep p{margin:0}
.jstep.photo{display:grid;grid-template-columns:78mm 1fr;gap:8mm;align-items:center;margin:12pt 0;padding:8pt;background:#fff;border:1px solid var(--line);border-radius:8pt}
.jstep.photo.flip{grid-template-columns:1fr 78mm}.jstep.photo.flip img{order:2}
.jstep.photo img{width:78mm;height:97.5mm;object-fit:cover;border-radius:5pt;display:block}
.jstep.photo .txt{padding:0 4pt}.jstep .num.big{font-size:38pt;margin-bottom:6pt}
.jstep.photo p{font-size:11.2pt;line-height:1.6}
.done{margin:18pt 0 0;text-align:center;font:italic 13pt Fraunces;color:var(--soft)}
.nut{margin-top:16pt;border:1px solid var(--line);border-radius:6pt;padding:11pt 12pt;break-inside:avoid}
table{width:100%;border-collapse:collapse;font-size:8.6pt;margin-top:8pt}td,th{padding:2.4pt 0;border-bottom:1px solid #EFE5D6;text-align:right}
td:first-child,th:first-child{text-align:left}tr.in td:first-child{padding-left:9pt;color:var(--soft)}
th{font-size:6.8pt;letter-spacing:.14em;text-transform:uppercase;color:var(--soft)}
.nut h4{font:600 7pt Inter;letter-spacing:.2em;text-transform:uppercase;color:var(--soft);margin:12pt 0 0}

.back{background:#1A120D;color:#E9DCCB;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
.back h2{font-size:34pt;color:#fff}.back p{color:#B8A691;font-size:10pt;margin:6pt}
</style></head><body>

<section class="cover"><div class="in">
  <div class="tag">Nigerian home cooking</div>
  <h1>The Zuri<br>Cookbook</h1>
  <p>Jollof, ofada, asun and more, written and photographed one recipe at a time.</p>
  <div class="ed">Volume one &nbsp;·&nbsp; Draft</div>
</div></section>

<section class="front">
  <div class="kick">Welcome</div>
  <h2>About this book</h2>
  <div class="note">Introduction to be written together. This page is a placeholder showing where the book's welcome note will sit.</div>
  <div class="kick" style="margin-top:26pt">Contents</div>
  <h2>What's inside</h2>
  ${contents}
</section>

${chaptersHTML}

<section class="back"><h2>The Zuri Cookbook</h2><p>Volume one &nbsp;·&nbsp; Draft edition</p><p>© ${new Date().getFullYear()} Zuri. All rights reserved.</p></section>
</body></html>`;

}

async function render(file: string, toc: Record<string, number>) {
  const html = bookHTML(toc);
  const tmpHtml = path.join(os.tmpdir(), `zuri-cookbook-${process.pid}.html`);
  fs.writeFileSync(tmpHtml, html);
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto("file://" + tmpHtml, { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({
    path: file,
    preferCSSPageSize: true,
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate:
      '<div style="width:100%;font:7pt Inter,sans-serif;color:#9A8B7D;padding:0 17mm;display:flex;justify-content:space-between"><span>The Zuri Cookbook</span><span class="pageNumber"></span></div>',
  });
  await b.close();
  fs.unlinkSync(tmpHtml);
}

// Finds the page each chapter divider and recipe opener lands on.
function findPages(file: string): Record<string, number> {
  const py = `
import json, re, sys
from pypdf import PdfReader
toc, ch = {}, 0
for i, p in enumerate(PdfReader(sys.argv[1]).pages):
    t = p.extract_text() or ""
    m = re.match(r"\\s*NO\\.\\s*(\\d+)\\s", t)
    if m: toc.setdefault("ZURI-RECIPE-" + m.group(1), i + 1)
    if re.search(r"CHAPTER (ONE|TWO|THREE|FOUR|FIVE|SIX)", t[:80]):
        ch += 1; toc["ZURI-CHAPTER-%d" % ch] = i + 1
print(json.dumps(toc))
`;
  try {
    return JSON.parse(execFileSync("python3", ["-c", py, file], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  } catch {
    console.warn("pypdf not available: the contents page will have no page numbers.");
    return {};
  }
}

(async () => {
  const draft = path.join(os.tmpdir(), `zuri-cookbook-pass1-${process.pid}.pdf`);
  await render(draft, {});
  const toc = findPages(draft);
  fs.unlinkSync(draft);
  await render(out, toc);
  console.log("Wrote", out);
})();

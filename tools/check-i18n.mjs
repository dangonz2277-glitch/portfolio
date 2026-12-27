#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = resolve(root, 'index.html');
const esPath = resolve(root, 'lang/es.js');
const enPath = resolve(root, 'lang/en.js');

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

function normalize(str) {
  return String(str)
    .replace(/<br\s*\/?>/gi, '<br>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractHtmlI18n(html) {
  const map = new Map();
  const duplicates = [];
  const openRe = /<([a-z][a-z0-9-]*)\b([^>]*\bdata-i18n\s*=\s*(?:"([^"]+)"|'([^']+)')[^>]*)>/gi;

  let m;
  while ((m = openRe.exec(html)) !== null) {
    const tag = m[1].toLowerCase();
    const key = m[3] ?? m[4];
    const contentStart = openRe.lastIndex;

    let value = '';
    if (!VOID_TAGS.has(tag) && !m[2].trim().endsWith('/')) {
      const tagRe = new RegExp(`<(\\/)?${tag}\\b[^>]*>`, 'gi');
      tagRe.lastIndex = contentStart;
      let depth = 1;
      let tm;
      while ((tm = tagRe.exec(html)) !== null) {
        if (tm[1]) depth--;
        else if (!tm[0].endsWith('/>')) depth++;
        if (depth === 0) {
          value = html.slice(contentStart, tm.index);
          break;
        }
      }
    }

    if (map.has(key)) duplicates.push(key);
    map.set(key, value);
  }

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  if (titleMatch) map.set('title', titleMatch[1]);

  return { map, duplicates };
}

function loadLang(filePath, code) {
  if (!existsSync(filePath)) return null;
  const src = readFileSync(filePath, 'utf8');
  const ctx = {};
  ctx.window = ctx;
  vm.runInNewContext(src, ctx, { filename: filePath });
  return (ctx.LANG && ctx.LANG[code]) || null;
}

const html = readFileSync(htmlPath, 'utf8');
const { map: htmlMap, duplicates } = extractHtmlI18n(html);
const es = loadLang(esPath, 'es');
const en = loadLang(enPath, 'en');

if (!es) {
  console.error('Error: no se pudo cargar LANG.es desde lang/es.js');
  process.exit(1);
}

const isSpecialKey = k => k === 'title' || k.startsWith('ui_');

const missingInEs = [...htmlMap.keys()].filter(k => !(k in es));
const orphanInEs = Object.keys(es).filter(k => !htmlMap.has(k) && !isSpecialKey(k));
const diffEs = [];

for (const [k, htmlVal] of htmlMap.entries()) {
  if (!(k in es)) continue;
  const a = normalize(htmlVal);
  const b = normalize(es[k]);
  if (a !== b) diffEs.push({ key: k, html: a, es: b });
}

const missingInEn = en ? Object.keys(es).filter(k => !(k in en)) : [];
const orphanInEn = en ? Object.keys(en).filter(k => !(k in es) && !isSpecialKey(k)) : [];

function printList(title, items) {
  console.log(`\n${title} (${items.length}):`);
  if (!items.length) {
    console.log('  ninguna');
    return;
  }
  for (const item of items) console.log(`  - ${item}`);
}

console.log(`Claves analizadas: index.html=${htmlMap.size}, lang/es.js=${Object.keys(es).length}${en ? `, lang/en.js=${Object.keys(en).length}` : ' (sin lang/en.js)'}`);

if (duplicates.length) printList('Claves duplicadas en index.html', duplicates);
printList('Claves sin traducir en lang/es.js (faltan respecto a index.html)', missingInEs);
printList('Claves huérfanas en lang/es.js (no están en index.html)', orphanInEs);

console.log(`\nTextos que difieren entre index.html y lang/es.js (${diffEs.length}):`);
if (!diffEs.length) {
  console.log('  ninguno');
} else {
  for (const d of diffEs) {
    console.log(`  - ${d.key}`);
    console.log(`      index.html: ${d.html}`);
    console.log(`      lang/es.js: ${d.es}`);
  }
}

if (en) {
  printList('Claves sin traducir en lang/en.js (faltan respecto a lang/es.js)', missingInEn);
  printList('Claves huérfanas en lang/en.js (no están en lang/es.js)', orphanInEn);
}

const hasErrors = duplicates.length > 0 || missingInEs.length > 0 || orphanInEs.length > 0 || diffEs.length > 0 || orphanInEn.length > 0;
if (hasErrors) process.exit(1);

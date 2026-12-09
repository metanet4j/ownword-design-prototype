import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const session = process.env.OWNWORD_BROWSER_SESSION || `ownword-button-matrix-${Date.now()}`;
const origin = process.env.OWNWORD_BROWSER_ORIGIN || 'http://127.0.0.1:4315/';
const target = path.resolve('evidence/R14-button-contract');
fs.mkdirSync(target, {recursive: true});
const results = [];
const screens = [];

function browser(...args) {
  const value = JSON.parse(execFileSync('agent-browser', ['--session', session, '--json', ...args], {encoding: 'utf8', maxBuffer: 8e6}));
  assert.equal(value.success, true, JSON.stringify(value));
  return value.data;
}
const evaluate = code => browser('eval', code).result;
async function waitFor(code, label) {
  for (let attempt = 0; attempt < 80; attempt++) {
    if (evaluate(code)) return;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error(`等待超时：${label}`);
}
async function setContext(width, locale, theme) {
  browser('set', 'viewport', String(width), '1000');
  evaluate(`localStorage.setItem('ownword-astra-locale',${JSON.stringify(locale)});localStorage.setItem('ownword-astra-theme',${JSON.stringify(theme)});true`);
  browser('reload');
  await waitFor(`document.querySelector('[data-button-matrix-ready]')&&document.documentElement.lang===${JSON.stringify(locale === 'zh' ? 'zh-CN' : 'en')}&&document.documentElement.dataset.colorScheme===${JSON.stringify(theme)}`, `${width}/${locale}/${theme}`);
  await waitFor(`document.fonts.status==='loaded'`, `${width}/${locale}/${theme} fonts`);
}
function geometry() {
  return evaluate(`JSON.stringify([...document.querySelectorAll('[data-button-matrix]')].map(button=>{
    const rect=button.getBoundingClientRect();
    const content=button.querySelector('.ownword-button-content');
    const contentRect=content?.getBoundingClientRect();
    const variant=button.dataset.buttonVariant;
    return {variant,text:button.innerText.trim(),height:rect.height,width:rect.width,xOffset:contentRect?contentRect.left+contentRect.width/2-(rect.left+rect.width/2):null,yOffset:contentRect?contentRect.top+contentRect.height/2-(rect.top+rect.height/2):null,align:getComputedStyle(button).alignItems,overflow:button.scrollWidth>button.clientWidth+1||button.scrollHeight>button.clientHeight+1,outside:rect.left<-1||rect.right>innerWidth+1};
  }))`);
}
function verifyGeometry(width, locale, theme) {
  const rows = JSON.parse(geometry());
  assert.ok(rows.length >= 14, `${width}/${locale}/${theme} 按钮矩阵数量不足`);
  for (const row of rows) {
    assert.ok(row.height >= 44, `${row.variant}/${row.text} 高度 ${row.height} < 44`);
    assert.ok(Math.abs(row.xOffset) <= 1, `${row.variant}/${row.text} 水平中心偏移 ${row.xOffset}`);
    assert.ok(Math.abs(row.yOffset) <= 1, `${row.variant}/${row.text} 垂直中心偏移 ${row.yOffset}`);
    assert.equal(row.align, 'center', `${row.variant}/${row.text} align-items 非 center`);
    assert.equal(row.overflow, false, `${row.variant}/${row.text} 内容溢出`);
    assert.equal(row.outside, false, `${row.variant}/${row.text} 超出视口`);
    if (row.variant === 'style-forward') assert.ok(row.height >= 48, 'style 未正确转发');
    if (row.variant === 'unsafe-style-forward') assert.ok(row.height >= 52, 'UNSAFE_style 未正确转发');
  }
  const page = JSON.parse(evaluate(`JSON.stringify({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})`));
  assert.ok(page.scrollWidth <= page.width + 1, `${width}/${locale}/${theme} 页面横向溢出`);
  results.push({width, locale, theme, buttons: rows.length, page});
  return rows;
}

try {
  browser('open', `${origin}?verify=button-matrix-${Date.now()}#/button-matrix`);
  await waitFor(`!!document.querySelector('[data-button-matrix-ready]')`, 'button matrix route');
  for (const width of [320, 390, 1440]) {
    for (const locale of ['en', 'zh']) {
      for (const theme of ['light', 'dark']) {
        await setContext(width, locale, theme);
        verifyGeometry(width, locale, theme);
        if ((width === 1440 && locale === 'en' && theme === 'light') || (width === 320 && locale === 'zh' && theme === 'dark') || (width === 390 && locale === 'en' && theme === 'light')) {
          const name = `matrix-${width}-${locale}-${theme}.png`;
          browser('screenshot', path.join(target, name));
          screens.push(name);
        }
      }
    }
  }
  const errors = browser('errors').errors;
  assert.deepEqual(errors, [], '按钮矩阵浏览器运行错误');
  fs.writeFileSync(path.join(target, 'matrix-verification.json'), JSON.stringify({session, checkedAt: new Date().toISOString(), contexts: results, screens, errors, scope: '按钮矩阵 3 视口 × 2 语言 × 2 主题；中心偏差 ≤1px、高度 ≥44px、style 转发、无溢出。'}, null, 2) + '\n');
  console.log(`按钮矩阵通过：${results.length} 个上下文，${screens.length} 张截图。`);
} finally {
  try { browser('close'); } catch {}
}

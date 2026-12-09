const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const pageCss = ['app.css', 'content.css', 'artifact.css', 'welcome.css', 'homepage.css'];
const adapterCss = 'official-layout.css';
const adapterSelectors = ['.ow-control', '.ownword-button-content', '.ownword-button-label'];
const alignmentProperties = new Set(['align-items', 'justify-content', 'text-align']);
const sizeProperties = new Set(['height', 'min-height']);

function inspectCss(css, file) {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const stack = [];
  const violations = [];
  let buffer = '';
  let start = 0;
  const lineAt = index => source.slice(0, index).split('\n').length;
  const selectorText = () => stack.map(item => item.selector).join(' ');
  const isAdapterFile = file === adapterCss;
  const hasAdapterSelector = selector => adapterSelectors.some(token => selector.includes(token));
  const hasOfficialButton = selector => selector.includes('.s2d-button') || /\[role\s*=\s*["']?button["']?\]/i.test(selector);
  const hasOfficialTab = selector => /\[role\s*=\s*["']?tab["']?\]/i.test(selector);
  function declaration(selector, text, index) {
    const colon = text.indexOf(':');
    if (colon < 0) return;
    const property = text.slice(0, colon).trim().toLowerCase();
    if (!property) return;
    if (!isAdapterFile && hasAdapterSelector(selector)) {
      violations.push({file, line: lineAt(index), selector, property, reason: '页面 CSS 不得选择按钮适配层内部类'});
      return;
    }
    if (isAdapterFile || (!hasOfficialButton(selector) && !hasOfficialTab(selector))) return;
    const alignment = alignmentProperties.has(property);
    const size = sizeProperties.has(property) && hasOfficialButton(selector);
    if (alignment || size) violations.push({file, line: lineAt(index), selector, property, reason: '官方按钮布局由 Button 封装统一维护'});
  }
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (char === '{') {
      stack.push({selector: buffer.trim(), index: start});
      buffer = '';
      start = index + 1;
    } else if (char === ';') {
      declaration(selectorText(), buffer, start);
      buffer = '';
      start = index + 1;
    } else if (char === '}') {
      declaration(selectorText(), buffer, start);
      stack.pop();
      buffer = '';
      start = index + 1;
    } else {
      if (!buffer.trim()) start = index;
      buffer += char;
    }
  }
  return violations;
}

const cases = [
  {name: '页面选择适配层类', file: 'homepage.css', css: '.homepage-actions .ow-control{min-height:44px}', blocked: true},
  {name: '页面选择按钮内容类', file: 'app.css', css: '.ownword-button-content{justify-content:center}', blocked: true},
  {name: '页面覆盖官方按钮对齐', file: 'app.css', css: '.app .s2d-button{align-items:center}', blocked: true},
  {name: '页面覆盖官方按钮尺寸', file: 'app.css', css: '.welcome-action>.s2d-button{min-height:48px}', blocked: true},
  {name: '页面使用语义位置类', file: 'artifact.css', css: '.artifact-current-action{justify-self:start}', blocked: false},
  {name: '适配层维护内部布局', file: adapterCss, css: '.ow-control{flex-shrink:0}', blocked: false},
  {name: 'Tabs 保留自身尺寸契约', file: 'homepage.css', css: '.homepage-tabs [role=tab]{min-height:44px}', blocked: false}
];
for (const item of cases) assert.equal(inspectCss(item.css, item.file).length > 0, item.blocked, item.name);

const violations = pageCss.flatMap(file => inspectCss(fs.readFileSync(path.join(__dirname, file), 'utf8'), file));
if (violations.length) {
  for (const item of violations) console.error(`${item.file}:${item.line}: ${item.selector} { ${item.property} } — ${item.reason}`);
  console.error(`组件边界检查失败：${violations.length} 处。`);
  process.exit(1);
}
console.log(`组件边界检查通过：${cases.length} 个自测场景，${pageCss.length} 个页面 CSS。`);

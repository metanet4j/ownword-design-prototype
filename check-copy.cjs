// Copy contract check. Run: node check-copy.cjs
// Verifies the bilingual dictionary stays complete and free of forbidden terms
// (核心认知 §2.3), so copy edits cannot silently drop a string or a language.
const assert = require('node:assert/strict');
const {writeFileSync, readFileSync} = require('node:fs');
const {join} = require('node:path');
const copy = require('./copy.js');

const FORBIDDEN = [
  '注册', '登录', 'sign up', 'log in', 'register', 'verified identity',
  'BAP NFT', 'create BAP NFT', 'broadcast', 'push'
];
const results = [];
const en = Object.keys(copy.en);
const zh = Object.keys(copy.zh);

assert.deepEqual(en.slice().sort(), zh.slice().sort(), 'en and zh must define the same keys');
results.push(`${en.length} keys defined in both languages`);

for (const key of ['BAP_SIGNATURE_REQUIRED', 'BAP_ADDRESS_UNAVAILABLE', 'artifactOwnerBap', 'artifactCurrentOutpoint', 'artifactBapArtifactAddress', 'artifactSpendSignature']) {
  assert.ok(copy.en[key] && copy.zh[key], `missing BAP transfer copy: ${key}`);
}
results.push('BAP ownership and transfer keys present');

assert.match(copy.en.artifactSignatureScope, /BAP identity signature/i);
assert.match(copy.en.artifactSignatureScope, /owner spending signature/i);
for (const key of ['artifactTransferIntro', 'artifactImpact-transfer', 'artifactTransferPending', 'artifactTransferVerified']) {
  assert(!/ownership pending|recipient address|being verified/i.test(copy.en[key]), `stale transfer copy: ${key}`);
}
for (const key of ['artifactTransferIntro', 'artifactImpact-transfer', 'artifactTransferPending', 'artifactTransferVerified']) {
  assert(!/归属待确认|所有权待核实|接收地址/.test(copy.zh[key]), `stale transfer copy: ${key}`);
}
results.push('transfer copy describes BAP ownership and required signatures');

const empty = [...en, ...zh].filter(key => !String(copy.en[key] || copy.zh[key] || '').trim());
assert.deepEqual(empty, [], `empty strings: ${empty.join(', ')}`);
results.push('no empty strings');

for (const key of en) {
  for (const locale of copy.locales) {
    const value = copy[locale][key];
    assert.equal(typeof value, 'string', `${locale}.${key} must be a string`);
    const lower = value.toLowerCase();
    for (const term of FORBIDDEN) {
      assert(!lower.includes(term.toLowerCase()), `forbidden term "${term}" in ${locale}.${key}: ${value}`);
    }
  }
}
results.push(`${FORBIDDEN.length} forbidden terms absent from both languages`);

const FORBIDDEN_CASE = ['Connect Wallet', '连接 Wallet'];
for (const key of en) {
  for (const locale of copy.locales) {
    const value = copy[locale][key];
    for (const term of FORBIDDEN_CASE) {
      assert(!value.includes(term), `forbidden phrase "${term}" in ${locale}.${key}: ${value}`);
    }
  }
}
results.push(`${FORBIDDEN_CASE.length} case-sensitive forbidden phrases absent from both languages`);

const matrixSource = readFileSync(join(__dirname, 'button-matrix.jsx'), 'utf8');
for (const term of ['R14 ·', 'UNSAFE_style forward']) {
  assert(!matrixSource.includes(term), `internal implementation label "${term}" visible in button-matrix.jsx`);
}
results.push('button matrix internal labels absent');

const sentences = new Map();
for (const locale of copy.locales) {
  for (const key of en) {
    const value = copy[locale][key].trim();
    if (value.length < 24) continue;
    const seen = sentences.get(`${locale}:${value}`);
    assert(!seen, `duplicate copy in ${locale}: ${key} repeats ${seen}`);
    sentences.set(`${locale}:${value}`, key);
  }
}
results.push('no duplicated long sentences');

writeFileSync(join(__dirname, 'evidence', 'copy-contract.json'),
  JSON.stringify({passed: results.length, checks: results, keys: en.length}, null, 2));

// Copy-length audit: informational, not a gate. It ranks the longest strings so
// a rewrite decision can start from data instead of impressions.
const lengths = en.map(key => ({
  key,
  en: copy.en[key],
  zh: copy.zh[key],
  enLength: copy.en[key].length,
  zhLength: copy.zh[key].length
})).sort((a, b) => b.enLength - a.enLength);
const LONG_EN = 100;
const LONG_ZH = 40;
const long = lengths.filter(item => item.enLength > LONG_EN || item.zhLength > LONG_ZH);
writeFileSync(join(__dirname, 'evidence', 'copy-length.json'),
  JSON.stringify({thresholds: {en: LONG_EN, zh: LONG_ZH}, longCount: long.length, longest: lengths.slice(0, 20), long}, null, 2));
console.log(`${results.length} copy contract checks passed (${en.length} keys)`);
console.log(`${long.length} strings exceed the length thresholds (en > ${LONG_EN} or zh > ${LONG_ZH} chars)`);
for (const item of long.slice(0, 10)) {
  console.log(`  ${item.enLength}/${item.zhLength}  ${item.key}: ${item.en.slice(0, 70)}${item.en.length > 70 ? '…' : ''}`);
}

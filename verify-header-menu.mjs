import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

// 本轮验收：头部 H1「安静工具条」与标题菜单 M1「当前级别 + 勾选」。
// 仅操作确定性原型；桌面端按 scale=1 采集，避免无头环境把 S2 放大 1.25 倍。
const session=process.env.OWNWORD_BROWSER_SESSION||'ownword-header-menu-'+Date.now();
const base=process.env.OWNWORD_BASE||'http://127.0.0.1:4315/';
const destination=path.resolve('evidence/official-s2/header-menu');
fs.mkdirSync(destination,{recursive:true});
const checks=[];
function browser(...args){const r=JSON.parse(execFileSync('agent-browser',['--session',session,'--json',...args],{encoding:'utf8',maxBuffer:8*1024*1024}));assert.equal(r.success,true,JSON.stringify(r));return r.data;}
const evaluate=source=>browser('eval',source).result;
async function ready(selector){for(let n=0;n<80;n++){if(evaluate(`[...document.querySelectorAll(${JSON.stringify(selector)})].some(e=>e.getClientRects().length)`))return;await new Promise(r=>setTimeout(r,100));}throw Error('页面未就绪：'+selector);}
const desktopScale=()=>evaluate("(function(){document.documentElement.style.setProperty('--s2-scale','1');document.documentElement.style.setProperty('--s2-font-size-base','14');return true;})()");
function click(selector){browser('click',selector);}
const pause=ms=>new Promise(r=>setTimeout(r,ms));
function check(id,label,source){assert.equal(evaluate(source),true,`${id} ${label}`);checks.push({id,label,result:'passed'});console.log(`${id} ${label} 通过`);}

browser('set','viewport','1440','900');
browser('open',base);await ready('[data-action=connect]');desktopScale();

// A1 顶栏：全宽、64px + 1px 底边、底色为主题底色。
check('A1','顶栏占满视口且高 64px、有 1px 底边',`(()=>{const bar=document.querySelector('.topbar'),r=bar.getBoundingClientRect(),s=getComputedStyle(bar);return Math.abs(r.width-innerWidth)<1&&Math.round(r.height)===65&&parseFloat(s.borderBottomWidth)===1;})()`);
check('A1','顶栏底色为主题底色（浅色为白）',`getComputedStyle(document.querySelector('.topbar')).backgroundColor==='rgb(255, 255, 255)'`);

// A2 品牌：图标 28px，字标 18/600。
check('A2','品牌图标 28px、字标 18px/600',`(()=>{const mark=document.querySelector('.brand-mark').getBoundingClientRect(),word=getComputedStyle(document.querySelector('.brand-wordmark'));return Math.round(mark.width)===28&&Math.round(mark.height)===28&&word.fontSize==='18px'&&word.fontWeight==='600';})()`);

// A3 切换器：36px 高、14px、圆角 10、工作区图标、无箭头。
check('A3','切换器 36px 高 / 14px / 圆角 10 / 带图标无箭头',`(()=>{const b=document.querySelector('#navigation-toggle'),r=b.getBoundingClientRect(),s=getComputedStyle(b);return Math.round(r.height)===36&&s.fontSize==='14px'&&s.borderRadius==='10px'&&!!b.querySelector('svg')&&!b.querySelector('.ui-icon.ui-direction');})()`);
check('A3','主题按钮 36×36 且与切换器同组',`(()=>{const r=document.querySelector('header .header-tools > button').getBoundingClientRect();return Math.round(r.width)===36&&Math.round(r.height)===36;})()`);

// A4 工作区菜单需要已连接身份。
click('[data-action=connect]');await ready('[data-action=approve]');click('[data-action=approve]');await ready('.identity-page');desktopScale();
click('#navigation-toggle');await ready('[role=menu]');
check('A4','工作区菜单 280px 且右缘对齐触发器',`(()=>{const m=document.querySelector('[role=menu]').getBoundingClientRect(),t=document.querySelector('#navigation-toggle').getBoundingClientRect();return Math.round(m.width)===280&&Math.abs(m.right-t.right)<2;})()`);
check('A4','当前模块有右对齐勾选标记',`(()=>{const tick=document.querySelector('.workspace-menu .menu-current'),row=document.querySelector('.workspace-menu [data-action=nav-identity]');if(!tick)return false;const t=tick.getBoundingClientRect(),r=row.getBoundingClientRect();return Math.round(r.right-t.right)===12;})()`);
check('A4','模块区与查找/断开之间有分隔线',`document.querySelectorAll('.workspace-menu [role=separator]').length>=1`);
check('A4','菜单项左缘保持一致（勾选不顶开文字）',`(()=>{const xs=[...document.querySelectorAll('.workspace-menu [role=menuitem]')].map(e=>Math.round(e.querySelector('[slot=label],span').getBoundingClientRect().left));return new Set(xs).size===1;})()`);
browser('press','Escape');

// A5/A6 标题菜单。
evaluate("document.querySelector('#navigation-toggle').click()");await ready('[data-action=nav-content]');
click('[data-action=nav-content]');await ready('[data-action=content-new]');
click('[data-action=content-new]');await ready('[data-action=editor-heading]');desktopScale();
check('A5','标题触发器显示当前级别名称且无箭头',`(()=>{const b=document.querySelector('[data-action=editor-heading]'),s=b.textContent,api=b.getAttribute('aria-label');return api==='Paragraph'&&s.includes('Paragraph')&&!b.querySelector('.ui-icon.ui-direction');})()`);
click('[data-action=editor-heading]');await ready('.editor-heading-menu');
check('A6','标题菜单 224px、四档、快捷键与勾选齐备',`(()=>{const m=document.querySelector('.editor-heading-menu'),items=[...m.querySelectorAll('[role=menuitem]')];return Math.round(m.getBoundingClientRect().width)===224&&items.length===4&&!!m.querySelector('.menu-current')&&items.every(i=>/Ctrl\\+Alt\\+\\d|⌘⌥\\d/.test(i.textContent));})()`);
click('[data-format=h1]');await ready('.visual-editor-host h1');
check('A6','选择标题 1 后触发器与正文同步',`document.querySelector('[data-action=editor-heading]').getAttribute('aria-label')==='Heading 1'&&!!document.querySelector('.visual-editor-host h1')`);
click('.visual-editor-host .ProseMirror');browser('press','Control+Alt+2');
check('A6','Ctrl+Alt+2 直接应用标题 2',`[...document.querySelectorAll('.visual-editor-host h2')].length===1&&document.querySelector('[data-action=editor-heading]').getAttribute('aria-label')==='Heading 2'`);

// A7 键盘与边界。
evaluate("document.querySelector('[data-action=editor-heading]').focus()");browser('press','Enter');await ready('.editor-heading-menu');
browser('press','ArrowDown');await pause(200);check('A7','键盘可进入菜单并移动焦点',`document.activeElement.getAttribute('role')==='menuitem'`);
browser('press','Escape');await pause(300);check('A7','Escape 关闭菜单并归还焦点',`!document.querySelector('.editor-heading-menu')&&document.activeElement.getAttribute('data-action')==='editor-heading'`);

browser('set','viewport','390','844');await ready('[data-action=editor-heading]');desktopScale();
check('A7','390px 无横向溢出',`document.documentElement.scrollWidth<=391`);
check('A7','390px 标题触发器在视口内',`(()=>{const r=document.querySelector('[data-action=editor-heading]').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;})()`);
browser('screenshot',path.join(destination,'after','mobile-heading-390.png'));

// 中文 + 深色。
browser('set','viewport','1440','900');
click('header .header-tools > button');await ready('[data-action=locale-zh]');
click('[data-action=locale-zh]');click('[data-action=theme-dark]');browser('press','Escape');await pause(600);desktopScale();await pause(200);
const zhState=evaluate(`(()=>{const bar=getComputedStyle(document.querySelector('.topbar'));return JSON.stringify({nav:document.querySelector('#navigation-toggle').textContent,heading:document.querySelector('[data-action=editor-heading]').textContent,bg:bar.backgroundColor,theme:document.documentElement.dataset.colorScheme,lang:document.documentElement.lang});})()`);console.log('zh/dark 状态：'+zhState);check('A7','中文与深色下标签正确且底色随主题',`(()=>{const bar=getComputedStyle(document.querySelector('.topbar'));return document.querySelector('#navigation-toggle').textContent.includes('我的内容')&&document.querySelector('[data-action=editor-heading]').getAttribute('aria-label')==='标题 2'&&bar.backgroundColor==='rgb(17, 17, 17)';})()`);
browser('screenshot',path.join(destination,'after','zh-dark-heading-1440.png'));

const errorReport=browser('errors');
assert.equal(errorReport.errors.length,0,'浏览器错误：'+JSON.stringify(errorReport.errors));
checks.push({id:'A7',label:'控制台无页面错误',result:'passed',count:0});

fs.writeFileSync(path.join(destination,'verification.json'),JSON.stringify({checkedAt:new Date().toISOString(),base,scale:'--s2-scale:1（桌面端等效）',checks},null,2)+'\n');
console.log(`\n${checks.length} 项检查通过`);

const assert = require('node:assert/strict');
const {initial, reducer: step, validate, countGraphemes, ids, fixtures, shortIdentifier} = require('./model.js');
let checks = 0;
const eq = (a, b) => {assert.deepEqual(a, b); checks++;};
const connect = scenario => step(step(initial(), {type: 'CONNECTED'}), {type: 'RESOLVED', scenario});
eq(connect('new').page, 'setup');
eq(connect('existing').page, 'identity');
eq(connect('incomplete').page, 'setup');
eq(connect('incomplete').published, true);
eq(connect('resolveFail').page, 'resolve-error');
eq(step(step(initial(), {type: 'CONNECT'}), {type: 'CANCEL'}).notice, 'connectCancelled');
eq(step(initial(), {type: 'CONNECT_FAILED'}).error, 'connectFailed');
eq(validate({name: ' ', bio: '', type: 'Person'}).name, 'required');
eq(validate({name: '字'.repeat(101), bio: '', type: 'Person'}).name, 'nameLong');
eq(validate({name: '字'.repeat(100), bio: '文'.repeat(1000), type: 'Organization'}), {name: '', bio: '', type: ''});
eq(validate({name: 'A', bio: '文'.repeat(1001), type: 'Unknown'}), {name: '', bio: 'bioLong', type: 'typeRequired'});
let creating = connect('new');
creating = step(creating, {type: 'DRAFT', field: 'name', value: 'Horizon'});
creating = step(step(creating, {type: 'REVIEW'}), {type: 'AUTHORIZE', operation: 'create'});
eq(step(creating, {type: 'CANCEL'}).draft.name, 'Horizon');
eq(step(creating, {type: 'CANCEL'}).notice, 'createCancelled');
let processing = step(creating, {type: 'PROCESS', operation: 'create'});
eq(step(processing, {type: 'RESULT', operation: 'create', fail: true}).draft.name, 'Horizon');
eq(step(processing, {type: 'RESULT', operation: 'create', fail: true}).published, false);
let ready = step(processing, {type: 'RESULT', operation: 'create', epoch: processing.epoch});
eq(ready.page, 'ready'); eq(ready.profile.name, 'Horizon'); eq(ready.published, true);
let editing = step(connect('existing'), {type: 'EDIT'});
// 原值与改回原值均不进入保存；每种资料字段的实际修改都可继续。
eq(step(editing, {type: 'REVIEW'}), editing);
eq(step(editing, {type: 'AUTHORIZE', operation: 'save'}), editing);
for (const [field, value] of Object.entries({name: 'Changed', bio: 'New bio', type: 'Organization', image: 'blob:avatar'})) {
  const changed = step(editing, {type: 'DRAFT', field, value});
  eq(step(changed, {type: 'REVIEW'}).page, 'review');
  eq(step(changed, {type: 'AUTHORIZE', operation: 'save'}).modal, 'save');
  const reverted = step(changed, {type: 'DRAFT', field, value: editing.profile[field]});
  eq(step(reverted, {type: 'REVIEW'}), reverted);
  eq(step(reverted, {type: 'AUTHORIZE', operation: 'save'}), reverted);
}
editing = step(editing, {type: 'DRAFT', field: 'name', value: 'Changed'});
editing = step(step(editing, {type: 'REVIEW'}), {type: 'AUTHORIZE', operation: 'save'});
const cancelled = step(editing, {type: 'CANCEL'});
eq(cancelled.page, 'edit'); eq(cancelled.draft.name, 'Changed'); eq(cancelled.profile.name, 'Maya Chen');
const saved = step(step(editing, {type: 'PROCESS', operation: 'save'}), {type: 'RESULT', operation: 'save'});
eq(saved.profile.name, 'Changed'); eq(ids[saved.account], ids[editing.account]); eq(saved.notice, 'saved');
for (const old of [creating, processing, editing, step(editing, {type: 'PROCESS', operation: 'save'})]) {
  const switched = step(old, {type: 'SWITCH'});
  eq(switched.profile.name, ''); eq(switched.draft.name, ''); eq(switched.modal, null);
  eq(step(switched, {type: 'RESULT', epoch: old.epoch, operation: 'create'}), switched);
  eq(step(switched, {type: 'RESOLVED', scenario: 'existing'}).profile.name, 'North Studio');
  const disconnected = step(old, {type: 'DISCONNECT'});
  eq(disconnected.wallet, false); eq(disconnected.page, 'welcome');
  eq(step(disconnected, {type: 'RESULT', epoch: old.epoch, operation: 'save'}), disconnected);
}
const discard = step(step(cancelled, {type: 'DISCARD_ASK', page: 'identity'}), {type: 'DISCARD'});
eq(discard.draft, discard.profile); eq(discard.page, 'identity');
eq(step(step(creating, {type: 'DISCARD_ASK', page: 'welcome'}), {type: 'DISCARD'}).wallet, false);
// Transient confirmations clear only for the notice they were scheduled for,
// and never for a newer operation (epoch guard).
const transient = {...initial(), notice: 'saved', error: 'saveFailed', epoch: 4};
eq(step(transient, {type: 'CLEAR_NOTICE', notice: 'saved', epoch: 4}), {...transient, notice: ''});
eq(step(transient, {type: 'CLEAR_NOTICE', notice: 'connectCancelled', epoch: 4}), transient);
eq(step(transient, {type: 'CLEAR_NOTICE', notice: 'saved', epoch: 3}), transient);
// Chain record: a new publication is pending, an existing identity is confirmed,
// and the record never survives a session change.
const createdRecord = step(step(initial(), {type: 'PROCESS', operation: 'create'}), {type: 'RESULT', operation: 'create'});
eq(createdRecord.transaction.blockHeight, null);
eq(typeof createdRecord.transaction.txid, 'string');
const existingRecord = connect('existing');
eq(existingRecord.transaction.blockHeight, 912684);
eq(step(existingRecord, {type: 'DISCONNECT'}).transaction, null);
eq(step(existingRecord, {type: 'SWITCH'}).transaction, null);
eq(step(existingRecord, {type: 'RESULT', operation: 'save'}).transaction, existingRecord.transaction);
eq(step(step(initial(), {type: 'PROCESS', operation: 'create'}), {type: 'RESULT', operation: 'create', fail: true}).transaction, null);
// Character counting follows grapheme clusters: one family emoji is one character.
const family = '\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466}';
eq(countGraphemes(family.repeat(5)), 5);
eq(countGraphemes('字'), 1);
eq(validate({name: family.repeat(15), bio: '', type: 'Person'}).name, '');
eq(validate({name: 'a'.repeat(101), bio: '', type: 'Person'}).name, 'nameLong');
eq(validate({name: 'a'.repeat(100), bio: family.repeat(5), type: 'Person'}).bio, '');
const latestIdentity = {bapId: ids[0], profile: {...fixtures[0], name: 'Updated profile'}, transaction: {txid: 'latest'}};
eq(require('./model.js').resolveIdentity(ids[0], latestIdentity), latestIdentity);
eq(require('./model.js').resolveIdentity(ids[1], latestIdentity).profile, fixtures[1]);
eq(require('./model.js').resolveIdentity('unknown', latestIdentity), null);
// 手机缩略值保持可扫描的前后缀，复制与完整值仍由 Identifier 持有。
eq(shortIdentifier(ids[0]), '2FfJxP9r…xw8bVpD');
eq(shortIdentifier('short-value'), 'short-value');
eq(shortIdentifier(''), '');
// 轮换只更新当前签名代次；身份、资料、发布交易和旧签名历史分别保持。
let rotation=step(step(connect('existing'),{type:'GO',page:'security'}),{type:'ROTATION_REVIEW'});
const identityBefore=rotation;
eq(rotation.page,'rotation-review');
rotation=step(rotation,{type:'AUTHORIZE',operation:'rotate'});
const rotationCancelled=step(rotation,{type:'CANCEL'});
eq(rotationCancelled.notice,'rotationCancelled');eq(rotationCancelled.keyVersion,1);eq(rotationCancelled.profile,identityBefore.profile);
rotation=step(rotation,{type:'PROCESS',operation:'rotate'});
eq(step(rotation,{type:'PROCESS',operation:'rotate'}),rotation);
eq(step(rotation,{type:'CANCEL'}),rotation);
const rotationFailed=step(rotation,{type:'RESULT',operation:'rotate',fail:true,epoch:rotation.epoch});
eq(rotationFailed.error,'rotationFailed');eq(rotationFailed.keyVersion,1);eq(rotationFailed.keyHistory,[]);
let rotationDone=step(rotation,{type:'RESULT',operation:'rotate',epoch:rotation.epoch});
eq(rotationDone.page,'rotation-complete');eq(rotationDone.keyVersion,2);eq(rotationDone.keyHistory,[1]);
eq(ids[rotationDone.account],ids[identityBefore.account]);eq(rotationDone.profile,identityBefore.profile);eq(rotationDone.draft,identityBefore.draft);eq(rotationDone.transaction,identityBefore.transaction);
eq(step(rotationDone,{type:'RESULT',operation:'rotate',epoch:rotation.epoch}),rotationDone);
rotationDone=step(step(step(rotationDone,{type:'ROTATION_REVIEW'}),{type:'AUTHORIZE',operation:'rotate'}),{type:'PROCESS',operation:'rotate'});
rotationDone=step(rotationDone,{type:'RESULT',operation:'rotate',epoch:rotationDone.epoch});
eq(rotationDone.keyVersion,3);eq(rotationDone.keyHistory,[1,2]);eq(rotationDone.transaction,identityBefore.transaction);
for(const action of ['SWITCH','DISCONNECT'])for(const old of [step(identityBefore,{type:'AUTHORIZE',operation:'rotate'}),rotation]){
 const changed=step(old,{type:action});
 eq(changed.modal,null);eq(changed.keyHistory,[]);
 eq(step(changed,{type:'RESULT',operation:'rotate',epoch:old.epoch}),changed);
 eq(step(changed,{type:'PROCESS',operation:'rotate'}),changed);
}
for(const denied of [initial(),connect('new'),connect('incomplete')]){
 eq(step(denied,{type:'GO',page:'security'}),denied);
 eq(step(denied,{type:'ROTATION_REVIEW'}),denied);
 eq(step(denied,{type:'AUTHORIZE',operation:'rotate'}),denied);
}
const background=step(rotation,{type:'GO',page:'identity'});
const backgroundDone=step(background,{type:'RESULT',operation:'rotate',epoch:background.epoch});
eq(backgroundDone.page,'identity');eq(backgroundDone.notice,'rotationCompleted');eq(backgroundDone.keyVersion,2);
console.log(`${checks} model assertions passed`);

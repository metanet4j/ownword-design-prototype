const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('./artifact-model.js');
const checks=[];
function check(id,run){run();checks.push(id);console.log(id+' passed');}
check('A01 current, BAP ownership and fixed routes',()=>{const d=M.seed();assert.equal(M.current(d,M.identities[0]).assetId,d.assets[0].id);assert.equal(d.assets[0].ownerBapId,M.identities[0]);assert.equal(M.eligible(d.assets[1],M.identities[0]),'');assert.equal(M.eligible(d.assets[2],M.identities[0]),'not-owned');assert.equal(M.eligible({...d.assets[1],owner:M.addresses[1]},M.identities[0]),'');assert.equal(M.parseRoute('#/artifact/%ZZ').id,'invalid');});
check('A02 name, formats and author-isolated storage',()=>{
  assert.equal(M.validateDraft({name:'  '}),'artifactNameError');assert.equal(M.validateDraft({name:'😀'.repeat(100)}),'');assert.equal(M.validateDraft({name:'😀'.repeat(101)}),'artifactNameError');
  const png=fs.readFileSync('evidence/artifact-v030/A01-gate.png');assert.ok(M.validImageHeader(png,'image/png'));assert.ok(!M.validImageHeader(Buffer.from('<svg/>'),'image/png'));assert.ok(!M.validImageHeader(png,'image/jpeg'));
  let raw;const disk={getItem:()=>raw,setItem:(k,v)=>raw=v};const data=M.seed();data.drafts[M.identities[0]]={name:'A',content:{kind:'upload',blobId:'saved-image'}};M.save(data,disk);assert.equal(M.load(disk).drafts[M.identities[0]].content.blobId,'saved-image');assert.equal(M.load(disk).drafts[M.identities[1]],undefined);assert.throws(()=>M.save(data,{setItem:()=>{throw Error('quota');}}));
});
check('A03 identity signatures, durable intent, recovery and separate association',()=>{
  let d=M.seed();const bap=M.identities[0],draft={name:'Created once',content:{kind:'brand',type:'image/svg+xml'}};d.drafts[bap]=draft;
  const review={kind:'create',bapId:bap,draft};d=M.begin(d,review,'create-one');let op=d.operations[0];
  assert.throws(()=>M.begin(d,review,'duplicate'),/artifactUnresolved/);
  assert.equal(M.signatureResult({...op,outcome:'missing'},bap),'BAP_SIGNATURE_REQUIRED');assert.equal(M.signatureResult({...op,outcome:'spend-only'},bap),'BAP_SIGNATURE_REQUIRED');for(const outcome of ['invalid','mismatch'])assert.notEqual(M.signatureResult({...op,outcome},bap),'');
  assert.equal(M.signatureResult(op,M.identities[1]),'artifactSignatureMismatch');
  assert.equal(M.recover(d).operations[0].phase,'cancelled');
  op={...op,phase:'submitting',signature:'valid',spendSignature:'valid',signerBapId:bap,signer:M.signerFor(bap),keyEpoch:'effective-at-signing'};
  d=M.replaceOperation(d,op);assert.equal(M.recover(d).operations[0].phase,'unknown');assert.throws(()=>M.begin(M.recover(d),review,'duplicate2'),/artifactUnresolved/);
  d=M.accept(d,op);const created=d.assets[0];assert.equal(created.number,null);assert.equal(created.confirmations,0);assert.equal(created.ownerBapId,bap);assert.equal(created.creator,bap);assert.equal(M.eligible(created,bap),'');assert.notEqual(M.current(d,bap).assetId,created.id);assert.equal(M.accept(d,op).assets.length,d.assets.length);
  const bind={kind:'bind',bapId:bap,assetId:created.id,outpoint:created.outpoint,bindingVersion:M.bindingVersion(d,bap)};
  assert.ok(M.begin(d,bind,'before-number'));assert.equal(M.current(d,bap).assetId,M.seed().assets[0].id);
  d={...d,assets:d.assets.map(a=>a.id===created.id?{...a,number:'100000',confirmations:1}:a)};
  const bound=M.begin(d,bind,'bind-one','reject');assert.equal(M.current(bound,bap).assetId,M.seed().assets[0].id);
  const failed=M.replaceOperation(bound,{...bound.operations[0],phase:'failed'});let retried=M.begin(failed,bind,'bind-retry');const bindingOp={...retried.operations[0],signature:'valid',spendSignature:'valid',signerBapId:bap,signer:M.signerFor(bap)};retried=M.accept(retried,bindingOp);
  assert.equal(retried.assets.length,d.assets.length);assert.equal(M.current(retried,bap).assetId,created.id);assert.equal(retried.bindings.filter(b=>b.state==='current'&&b.bapId===bap).length,1);
  const changed={...d,drafts:{[bap]:{...draft,name:'changed'}}};assert.equal(M.reviewIssue(changed,review),'artifactReviewExpired');
  assert.throws(()=>M.accept(d,{...op,id:'bad-signature',signature:'invalid'}),/artifactSignatureMismatch/);
  assert.throws(()=>M.accept(d,{...op,id:'bad-spend',spendSignature:'missing'}),/artifactSpendSignatureInvalid/);
});
check('A04 safe preview and independent proof roles',()=>{
  const d=M.seed(),a=d.assets[0],b=M.binding(d,a.id);
  assert.equal(new Set([a.creator,a.owner,a.ownerBapId,a.transactions[0].signer,b.bapId]).size,4);assert.notEqual(a.ownerBapId,a.owner);
  for(const mode of ['html','svg'])assert.equal(M.previewSafe(M.previewFixture(a,mode).content),false);
  assert.equal(M.previewFixture(a,'metadata').mapName,'<script>alert(1)</script>');
  assert.equal(a.transactions[0].keyEpoch,'historical-key-at-creation');
  assert.equal(M.binding(d,d.assets[1].id),undefined);
});
check('A05 confirmation boundary, resolving, reorg and stale evidence',()=>{
 const a=M.seed().assets[0],five=M.numberObservation(a,'five'),six=M.numberObservation(five,'six');
 assert.equal(M.numberState(five),'assigned');assert.equal(M.numberState(six),'stable');assert.equal(six.number,five.number);assert.deepEqual(six.transactions,a.transactions);
 assert.equal(M.numberState(M.numberObservation(a,'pending')),'pending');assert.equal(M.numberState(M.numberObservation(a,'resolving')),'resolving');
 const reorg=M.numberObservation(six,'reorg'),changed=M.numberObservation(reorg,'changed');assert.equal(M.numberState(reorg),'reorg');assert.equal(changed.id,a.id);assert.equal(changed.number,'166');assert.equal(M.numberState(changed),'assigned');
 const failed=M.numberObservation(six,'error');assert.equal(M.numberState(failed),'unverified');assert.equal(failed.observedAt,six.observedAt);
 assert.equal(M.numberState({...six,transactions:[{kind:'transfer',confirmations:0}]}),'stable');
});
check('A06 Current uniqueness, eligibility and stale Review',()=>{
 let d=M.seed(),bap=M.identities[0],a=d.assets[1],review={kind:'bind',bapId:bap,assetId:a.id,outpoint:a.outpoint,bindingVersion:M.bindingVersion(d,bap)};
 assert.equal(M.reviewIssue(M.factScenario(d,a.id,'concurrent'),review),'artifactReviewExpired');
  assert.equal(M.reviewIssue(M.factScenario(d,a.id,'unknown'),review),'');
 const first=d.assets[0];assert.equal(M.reviewIssue(d,{...review,assetId:first.id,outpoint:first.outpoint}),'artifactAlreadyCurrent');
  d=M.begin(d,review,'switch');d=M.accept(d,{...d.operations[0],signature:'valid',spendSignature:'valid',signerBapId:bap});assert.equal(M.current(d,bap).assetId,a.id);assert.equal(M.binding(d,first.id),undefined);assert.equal(d.bindings.filter(x=>x.state==='current'&&x.bapId===bap).length,1);assert.equal(d.assets.find(x=>x.id===a.id).ownerBapId,bap);
 const alias={...a,id:'alias'};d.assets.push(alias);d.bindings.push({id:'duplicate',assetId:alias.id,bapId:M.identities[1],state:'current',validity:'valid'});assert.equal(M.binding(d,a.id),undefined);
});
check('A08 invalid versus unverified association, safe removal',()=>{
 const initial=M.seed(),a=initial.assets[0],bap=M.identities[0];
  for(const [scenario,state] of [['owner','not-owned'],['origin','origin-invalid'],['duplicate','duplicate']]){const d=M.factScenario(initial,a.id,scenario);assert.equal(M.bindingState(d,M.current(d,bap)),state);assert.equal(M.binding(d,a.id),undefined);}
  const rotated={...initial,assets:initial.assets.map(x=>x.id===a.id?{...x,owner:M.addresses[1]}:x)};assert.equal(M.bindingState(rotated,M.current(rotated,bap)),'valid');
  assert.equal(M.factScenario(rotated,a.id,'normal').assets[0].ownerBapId,bap);assert.equal(M.bindingState(M.factScenario(rotated,a.id,'normal'),M.current(rotated,bap)),'valid');
  let d=M.seed(),review={kind:'remove',assetId:a.id,bapId:bap,bindingVersion:M.bindingVersion(d,bap)};d=M.begin(d,review,'remove-one');assert.throws(()=>M.begin(d,review,'remove-duplicate'),/artifactUnresolved/);d=M.accept(d,{...d.operations[0],signature:'valid',spendSignature:'valid',signerBapId:bap});assert.equal(M.current(d,bap),undefined);assert.equal(d.assets.length,initial.assets.length);assert.equal(d.assets[0].id,a.id);assert.equal(d.assets[0].ownerBapId,initial.assets[0].ownerBapId);assert.equal(d.bindings.find(b=>b.assetId===a.id).state,'history');
});
check('A07 BAP-to-BAP transfer is immediate and invalidates Current',()=>{
  let d=M.seed(),a=d.assets[0],bap=M.identities[0],toBapId=M.identities[1],review={kind:'transfer',bapId:bap,assetId:a.id,outpoint:a.outpoint,bindingVersion:M.bindingVersion(d,bap),toBapId,toAddress:M.artifactAddressFor(toBapId)};
  assert.equal(M.recipientIssue(toBapId),'');for(const invalid of [M.addresses[1],'#165',''])assert.ok(M.recipientIssue(invalid));assert.equal(M.reviewIssue(d,{...review,toAddress:M.addresses[0]}),'BAP_ADDRESS_UNAVAILABLE');assert.equal(M.reviewIssue(d,{...review,toBapId:bap}),'artifactRecipientSelf');
  assert.equal(M.reviewIssue(M.factScenario(d,a.id,'outpoint'),review),'artifactReviewExpired');
  d=M.begin(d,review,'transfer-one');let op=d.operations[0];assert.equal(M.signatureResult({...op,outcome:'spend-only'},bap),'BAP_SIGNATURE_REQUIRED');op={...op,signature:'valid',bapSignature:'valid',spendSignature:'valid',signerBapId:bap,phase:'submitting'};
  const unknown=M.recover(M.replaceOperation(d,op));assert.equal(unknown.operations[0].bapId,bap);assert.throws(()=>M.begin(unknown,{...review,kind:'bind'},'conflicting-bind'),/artifactUnresolved/);
  d=M.accept(d,op);assert.equal(d.assets[0].ownerBapId,toBapId);assert.equal(d.assets[0].owner,M.artifactAddressFor(toBapId));assert.equal(d.assets[0].outpoint,op.txid+'_0');assert.equal(d.assets[0].transfer.state,'BROADCAST');assert.equal(d.assets[0].transfer.bapSignature,'valid');assert.equal(d.assets[0].transfer.spendSignature,'valid');assert.equal(M.current(d,bap),undefined);assert.notEqual(M.current(d,toBapId)?.assetId,a.id);assert.equal(M.binding(d,a.id),undefined);assert.equal(d.bindings.find(b=>b.assetId===a.id).endReason,'transferred');assert.ok(M.selectionAssets(d,toBapId).some(x=>x.id===a.id));assert.equal(d.assets[0].confirmations,a.confirmations);assert.equal(M.numberState(d.assets[0]),'stable');
  assert.throws(()=>M.accept(d,{...op,id:'missing-bap',bapSignature:'missing'}),/BAP_SIGNATURE_REQUIRED/);
  assert.throws(()=>M.accept(d,{...op,id:'bad-address',review:{...op.review,toAddress:M.addresses[0]}}),/BAP_ADDRESS_UNAVAILABLE/);
});
check('A09 exact decimal strings and trustworthy identity lookup',()=>{
 const d=M.seed(),a=M.lookup(d,M.parseLookup('165')),b=M.lookup(d,M.parseLookup(' #165 '));assert.deepEqual(a,b);assert.equal(a.bapId,M.identities[0]);
 const huge='900719925474099312345';assert.equal(M.parseLookup(huge).value,huge);assert.equal(M.lookup(d,M.parseLookup(huge)).status,'found');assert.equal(M.lookup(d,M.parseLookup('2048')).bapId,null);
 for(const v of ['-1','1.5','1e3','1111111111111111111111111e3','1,000','##165','0165','# 165',''])assert.equal(M.parseLookup(v).kind,'invalid',v);
 assert.equal(M.lookup(d,M.parseLookup('999999')).status,'not-found');assert.equal(M.lookup(d,M.parseLookup('165'),'error').status,'error');assert.equal(M.lookup(d,M.parseLookup('165'),'reorg').status,'unverified');
 const changed={...d,assets:d.assets.map((a,i)=>i===0?M.numberObservation(a,'changed'):a)};assert.equal(M.lookup(changed,M.parseLookup('165')).status,'not-found');assert.equal(M.lookup(changed,M.parseLookup('166')).assetId,d.assets[0].id);
 assert.equal(M.lookup(d,M.parseLookup(M.identities[1])).bapId,M.identities[1]);assert.notEqual(d.assets[0].transactions[0].signer,M.signerFor(d.assets[0].creator));
});
check('A09 bilingual copy and recoverable unavailable storage',()=>{
  const vm=require('node:vm'),context={window:{}};vm.runInNewContext(fs.readFileSync('copy.js','utf8'),context);const copy=context.window.OwnwordCopy;
  for(const f of fs.readdirSync('.').filter(f=>/^artifact.*\.jsx$/.test(f)))for(const match of fs.readFileSync(f,'utf8').matchAll(/\bt\('([^']+)'\)/g)){if(match[1].endsWith('-'))continue;assert.ok(copy.en[match[1]],f+' missing EN '+match[1]);assert.ok(copy.zh[match[1]],f+' missing ZH '+match[1]);}
  for(const key of ['BAP_SIGNATURE_REQUIRED','BAP_ADDRESS_UNAVAILABLE','artifactOwnerBap','artifactCurrentOutpoint','artifactBapArtifactAddress','artifactSpendSignature'])assert.ok(copy.en[key]&&copy.zh[key],'missing copy '+key);
 const bad=M.load({getItem:()=>'{broken'});assert.ok(bad.readFailure);assert.equal(M.binding(bad,bad.assets[0].id),undefined);assert.equal(M.numberState(bad.assets[0]),'unverified');
});
const Babel=require('./vendor/babel.min.js');
for(const f of fs.readdirSync('.').filter(f=>f.endsWith('.jsx'))){try{Babel.transform(fs.readFileSync(f,'utf8'),{presets:['react'],filename:f});}catch(e){console.error(e.message);process.exit(1);}}
const cssFiles=fs.readdirSync('_ds/react-spectrum-s2',{recursive:true}).filter(f=>f.endsWith('.css')).map(f=>path.join('_ds/react-spectrum-s2',f));
const defined=new Set(cssFiles.flatMap(f=>[...fs.readFileSync(f,'utf8').matchAll(/(--s2[a-z0-9-]*)\s*:/g)].map(m=>m[1])));
for(const m of fs.readFileSync('artifact.css','utf8').matchAll(/var\((--s2[a-z0-9-]*)/g))assert.ok(defined.has(m[1]),'Unknown S2 token '+m[1]);


check('R05 pending numbers do not block binding and history stays meaningful',()=>{let d=M.seed(),bap=M.identities[0];const pending={...d.assets[1],id:'pending',number:null,confirmations:0};d.assets.unshift(pending);assert.equal(M.bindingEligibility(pending,bap,d),'');assert.equal(M.bindingEligibility(M.numberObservation(d.assets[2],'reorg'),bap,d),'');assert.equal(M.selectionAssets(d,bap)[1].id,'pending');assert.deepEqual(M.selectionAssets(d,bap,'history').map(a=>a.number),['4096']);assert.equal(M.bindingEligibility(d.assets[2],bap,d),'');const alias={...d.assets[1],id:'alias'};d.assets.push(alias);d.bindings.push({id:'other-origin',assetId:alias.id,bapId:M.identities[1],state:'current',validity:'valid'});assert.equal(M.bindingEligibility(d.assets[1],bap,d),'duplicate');assert.equal(M.currentBindingForOrigin(d,d.assets[1]).bapId,M.identities[1]);});
check('R05 duplicate active identities block new signatures',()=>{const d=M.seed(),bap=M.identities[0],target=d.assets[1];d.bindings.push({id:'duplicate-current',assetId:d.assets[2].id,bapId:bap,state:'current',validity:'valid'});assert.equal(M.bindingEligibility(target,bap,d),'duplicate');assert.equal(M.reviewIssue(d,{kind:'bind',bapId:bap,assetId:target.id,outpoint:target.outpoint,bindingVersion:M.bindingVersion(d,bap)}),'artifactEligibility-duplicate');});
check('R07 association events retain evidence and original inscription names',()=>{
 const bap=M.identities[0];let d=M.seed(),first=d.assets[0],next=d.assets[1];
  const apply=(kind,asset,id)=>{const latest=d.assets.find(a=>a.id===asset.id),review={kind,bapId:bap,assetId:latest.id,outpoint:latest.outpoint,bindingVersion:M.bindingVersion(d,bap)};d=M.begin(d,review,id);d=M.accept(d,{...d.operations[0],signature:'valid',spendSignature:'valid',signerBapId:bap});};
 apply('bind',next,'r07-bind');let old=d.bindings.find(b=>b.assetId===first.id&&b.state==='history');assert.equal(old.endReason,'replaced');assert.equal(old.replacedBy,next.id);assert.ok(!isNaN(Date.parse(old.endedAt)));
 assert.ok(M.selectionAssets(d,bap).some(a=>a.id===first.id));assert.ok(M.selectionAssets(d,bap,'history').some(a=>a.id===first.id));
 apply('remove',next,'r07-remove');old=d.bindings.find(b=>b.assetId===next.id&&b.state==='history');assert.equal(old.endReason,'removed');assert.ok(old.removedBy);
 assert.equal(M.previewFixture(first,'metadata').inscriptionName,first.inscriptionName);
  d=M.seed();first=d.assets[0];const toBapId=M.identities[1],review={kind:'transfer',bapId:bap,assetId:first.id,outpoint:first.outpoint,bindingVersion:M.bindingVersion(d,bap),toBapId,toAddress:M.artifactAddressFor(toBapId)};d=M.begin(d,review,'r07-transfer');d=M.accept(d,{...d.operations[0],signature:'valid',bapSignature:'valid',spendSignature:'valid',signerBapId:bap});assert.equal(d.bindings[0].endReason,'transferred');assert.ok(d.bindings[0].endedAt);assert.equal(d.assets[0].ownerBapId,toBapId);
});
console.log('Artifact JSX and S2 tokens passed; '+checks.length+' model groups.');

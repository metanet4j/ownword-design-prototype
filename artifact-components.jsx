const artifactViewKey='ownword-artifact-view';
// ART-07: keep the outpoint tail (_0) visible instead of clipping to leading zeros.
function artifactOutpointDisplay(value){const text=String(value??'');return text.length>20?text.slice(0,4)+'…'+text.slice(-4):text;}
function artifactRowBapDisplay(value){const text=String(value??'');return text.length>20?text.slice(0,8)+'…'+text.slice(-4):text;}
function ArtifactArt({asset,large=false,compact=false,t}) {
  const image=useArtifactImage(asset.content);
  if(!OwnwordArtifactModel.previewSafe(asset.content))return <div className={'artifact-art artifact-placeholder '+(large?'large':'')}><p>{t(compact?'artifactPreviewUnavailable':'artifactSafePlaceholder')}</p>{!compact&&<code>{asset.content?.type||'application/octet-stream'}</code>}</div>;
  if(asset.content.kind==='upload')return <div className={'artifact-art artifact-image '+(large?'large':'')}>{image.src?<img src={image.src} alt={asset.name}/>:<p role="status">{t(image.failed?(compact?'artifactPreviewUnavailable':'artifactPreviewFailed'):'artifactLoading')}</p>}</div>;
  return <div className={'artifact-art artifact-default '+(large?'large':'')}><div className="artifact-brand-preview"><BrandMark/><strong>{asset.name}</strong><span>OWNWORD</span></div></div>;
}
function artifactTime(value,t) {
  const date=new Date(value);
  return Number.isNaN(date.getTime())?value:new Intl.DateTimeFormat(t('artifactLocale'),{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short'}).format(date);
}
function NumberStatusLight({state,t}) {return <S2.StatusLight variant={state==='stable'?'positive':'neutral'}>{t('artifactNumber-'+state)}</S2.StatusLight>;}
window.NumberStatusLight=NumberStatusLight;
function NumberStatus({asset,t,compact=false,copyable=false,failCopy=false,label,children}) {
  const state=OwnwordArtifactModel.numberState(asset),known=['assigned','stable'].includes(state),number=known?asset.number:'';
  return <div className={'artifact-number '+(compact?'compact':'')+(number.length>8?' long-number':'')} data-number-status={state}>
    {known&&copyable?<Identifier className="artifact-number-identifier" id={asset.number} displayValue={number} label={label||t('inscriptionNumber')} copyLabel="artifactCopyNumber" target="number" t={t} failCopy={failCopy}/>:<><p className="eyebrow">{label||t('inscriptionNumber')}</p>{known?<strong>{number}</strong>:<strong className="artifact-number-pending">{t('artifactNumber-'+state)}</strong>}</>}
    {(known||children)&&<div className="artifact-number-state">{known&&<NumberStatusLight state={state} t={t}/>}{known&&state==='assigned'&&<span className="hint">{asset.confirmations}/6 {t('artifactConfirmations')}</span>}{children&&<span className="artifact-number-tools">{children}</span>}</div>}
    {!compact&&['reorg','unverified'].includes(state)&&<p className="hint">{t('artifactLastNumber')}: {asset.number??t('artifactUnknownOrdinal')} · <time dateTime={asset.observedAt}>{artifactTime(asset.observedAt,t)}</time></p>}
    {!compact&&asset.previousNumber&&known&&asset.previousNumber!==asset.number&&<p role="status">{t('artifactNumberChanged')}: {asset.previousNumber} → {asset.number}</p>}
  </div>;
}
function ArtifactSummary({data,bapId,t,onManage,onOpen,readOnly=false}) {
  const b=OwnwordArtifactModel.current(data,bapId),asset=data.assets.find(a=>a.id===b?.assetId),validity=OwnwordArtifactModel.bindingState(data,b);
  return <section className="artifact-summary" aria-label={t('inscriptionNumber')}>
    {data.readFailure?<div className="artifact-summary-empty"><p className="eyebrow">{t('inscriptionNumber')}</p><p className="artifact-summary-state">{t('artifactAssociationUnavailable')}</p></div>:asset&&validity==='valid'?<NumberStatus asset={asset} t={t} compact label={t('inscriptionNumber')}/>:<div className="artifact-summary-empty"><p className="eyebrow">{t('inscriptionNumber')}</p><p className="artifact-summary-state">{t(b?(validity==='unverified'?'artifactAssociationUnverified':'artifactAssociationInvalid'):'digitalIdNotSet')}</p></div>}
    {!data.readFailure&&(asset&&validity==='valid'?<Button variant="secondary" fillStyle="outline" className="btn-soft artifact-summary-action artifact-summary-view" UNSAFE_style={{minHeight:44}} onClick={()=>onOpen(asset.id)}><UiIcon name="FileText"/>{t('artifactView')}</Button>:(asset||(!readOnly&&onManage))&&<Button variant="secondary" fillStyle="outline" className="btn-soft artifact-summary-action" UNSAFE_style={{minHeight:44}} onClick={()=>asset?onOpen(asset.id):onManage()}>{t(asset?(readOnly?'artifactView':'reviewAssociation'):'chooseDigitalId')}</Button>)}
  </section>;
}
function ArtifactCard({asset,data,bapId,t,onOpen,children,compact=false,failCopy=false}) {
  const b=OwnwordArtifactModel.binding(data,asset.id),isCurrent=b?.bapId===bapId;
  // 651–900 card columns hold the full 44-char BAP ID; shorten in the middle like list rows and keep the full value in title/copy.
  const [narrowOwner,setNarrowOwner]=React.useState(()=>matchMedia('(min-width:651px) and (max-width:900px)').matches);
  React.useEffect(()=>{const query=matchMedia('(min-width:651px) and (max-width:900px)'),sync=()=>setNarrowOwner(query.matches);query.addEventListener('change',sync);return()=>query.removeEventListener('change',sync);},[]);
  const ownerDisplay=compact||narrowOwner?artifactRowBapDisplay(asset.ownerBapId):undefined;
  // 资产项采用开放布局，用间距和内容层级分组，不再绘制卡片外框。
  const surface={background:'transparent',border:0,borderRadius:0,boxShadow:'none',overflow:'visible',padding:0};
  return <S2.Card styles={fullWidth} variant="quiet" UNSAFE_className="artifact-card" UNSAFE_style={surface} data-artifact-id={asset.id} data-current={isCurrent} data-artifact-layout={compact?'row':'card'} density="compact"><div className="artifact-card-inner">
    <div className="artifact-card-overview">
      <div className="artifact-card-content"><div className="artifact-card-top"><NumberStatus asset={asset} t={t} compact/>{isCurrent&&<span className="artifact-current">{t('artifactCurrent')}</span>}</div><h2>{asset.name}</h2><Identifier compact id={asset.ownerBapId} displayValue={ownerDisplay} label={t('artifactOwnerBap')} copyLabel="artifactCopyFull" target="card-owner-bap" t={t} failCopy={failCopy}/><Identifier compact id={asset.outpoint} displayValue={artifactOutpointDisplay(asset.outpoint)} label={t('artifactCurrentOutpoint')} copyLabel="artifactCopyFull" target="card-outpoint" t={t} failCopy={failCopy}/>{!isCurrent&&b&&<p className="hint">{t('artifactAssociated')}</p>}</div>
      {asset.content.kind!=='brand'&&<ArtifactArt asset={asset} compact t={t}/>}
    </div>
    <div className="artifact-card-actions">{!children&&<Button className="btn-soft artifact-card-action" onClick={()=>onOpen(asset.id)} aria-label={t('artifactView')+' · '+asset.name}>{t('artifactView')}</Button>}{children}{children&&<Button iconOnly variant="quiet" className="artifact-card-open" onClick={()=>onOpen(asset.id)} aria-label={t('artifactView')+' · '+asset.name}><UiIcon name="ChevronRight"/></Button>}</div>
  </div></S2.Card>;
}
function ArtifactSettings({settings,setSettings,store,t}) {
  return <fieldset className="artifact-settings"><legend>{t('artifactLab')}</legend><ArtifactFixtureControls store={store} t={t}/><ArtifactReset store={store} t={t}/><label>{t('artifactInventory')}<select data-artifact-scenario="list" value={settings.list} onChange={e=>setSettings(s=>({...s,list:e.target.value}))}>{['all','empty','error'].map(v=><option key={v} value={v}>{t('artifactList-'+v)}</option>)}</select></label><label>{t('artifactStorage')}<select data-artifact-scenario="storage" value={settings.storage} onChange={e=>setSettings(s=>({...s,storage:e.target.value}))}><option value="normal">{t('contentScenario-normal')}</option><option value="failure">{t('draftStorageFailure')}</option></select></label>{[['lookup',['normal','error','reorg']],['ownership',['verified','unavailable']],['address',['available','unavailable']],['number',['record','pending','resolving','five','six','reorg','changed','error']],['preview',['record','html','svg','damaged','metadata']],['outcome',['success','invalid','missing','mismatch','spend-only','reject','unknown']],['binding',['success','reject','unknown']],['query',['accepted','unknown','not-received']],['account',['none','authorize-switch','submitting-switch']]].map(([key,values])=><label key={key}>{t('artifactScenario-'+key)}<select data-artifact-scenario={key} value={settings[key]} onChange={e=>setSettings(s=>({...s,[key]:e.target.value}))}>{values.map(v=><option key={v} value={v}>{t('artifactScenario-'+v)}</option>)}</select></label>)}</fieldset>;
}
Object.assign(window,{ArtifactArt,NumberStatus,ArtifactSummary,ArtifactCard,ArtifactSettings});

function ArtifactHistory({records,data,t,onOpen,resolveIdentity,showIdentity=false}) {
  return <ol className="artifact-history-list">{records.map(b=>{const asset=data.assets.find(a=>a.id===b.assetId),replacement=data.assets.find(a=>a.id===b.replacedBy),reason=b.endReason||(b.removedBy?'removed':b.validity==='not-owned'?'transferred':'ended'),name=resolveIdentity?.(b.bapId)?.profile.name;
      return <li key={b.id}><div className="artifact-history-marker"><UiIcon name="History"/></div><div className="artifact-history-event"><strong>{t('artifactHistory-'+reason)}</strong><p>{asset?.name||b.assetId}{replacement&&<> · {t('artifactHistoryReplacement')}: {replacement.name}</>}</p>{showIdentity&&<ChainRecord variant="compact" title={name||t('artifactAssociatedTitle')} primary={{label:'BAP ID',value:b.bapId,kind:'bap',copyLabel:t('copyField').replace('{field}','BAP ID')}} t={t} target={'history-'+b.id}/>}<p className="hint">{b.endedAt?<time dateTime={b.endedAt}>{artifactTime(b.endedAt,t)}</time>:t('artifactHistoryTimeUnknown')}</p></div>{onOpen&&asset&&<Button iconOnly variant="quiet" aria-label={t('artifactView')+' · '+asset.name} onClick={()=>onOpen(asset.id)}><UiIcon name="ChevronRight"/></Button>}</li>;
  })}</ol>;
}
function ArtifactInventory({data,identity,t,onSelect,onOpen,onCreate,onVerify,allowViewToggle=false,failCopy=false}) {
  const M=OwnwordArtifactModel,[filter,setFilter]=React.useState('held'),held=M.selectionAssets(data,identity.bapId),record=M.current(data,identity.bapId),validity=M.bindingState(data,record),current=data.assets.find(a=>a.id===record?.assetId),others=held.filter(a=>a.id!==current?.id),bindingHistory=data.bindings.filter(b=>b.bapId===identity.bapId&&b.state==='history');
  const [view,setView]=React.useState(()=>{if(!allowViewToggle)return 'card';try{return localStorage.getItem(artifactViewKey)==='list'?'list':'card'}catch{return 'card'}});
  const [statusFilter,setStatusFilter]=React.useState(()=>new URLSearchParams(location.search).get('artifactFilter')||'all');
  const [narrowCurrent,setNarrowCurrent]=React.useState(()=>matchMedia('(max-width:380px)').matches);
  React.useEffect(()=>{const q=matchMedia('(max-width:380px)'),sync=()=>setNarrowCurrent(q.matches);q.addEventListener('change',sync);return()=>q.removeEventListener('change',sync);},[]);
  React.useEffect(()=>{if(!allowViewToggle)return;try{localStorage.setItem(artifactViewKey,view)}catch{}},[view,allowViewToggle]);
  function changeStatusFilter(value){setStatusFilter(value);const params=new URLSearchParams(location.search);if(value==='all')params.delete('artifactFilter');else params.set('artifactFilter',value);const query=params.toString();window.history.replaceState(window.history.state,'',location.pathname+(query?'?'+query:'')+location.hash);}
  const eligible=others.filter(a=>!M.bindingEligibility(a,identity.bapId,data)&&!M.conflict(data,identity.bapId,a.id)),unavailable=others.filter(a=>!eligible.includes(a));
  const matches=asset=>(statusFilter==='all'||statusFilter==='pending'&&!['assigned','stable'].includes(M.numberState(asset))||statusFilter==='stable'&&M.numberState(asset)==='stable'||statusFilter==='current'&&M.binding(data,asset.id)?.bapId===identity.bapId);
  // Current is shown above the inventory; selecting it surfaces that same valid Current Artifact instead of an impossible empty result.
  const currentMatch=statusFilter==='current'&&current&&M.binding(data,current.id)?.bapId===identity.bapId?current:null;
  if(!held.length&&!bindingHistory.length)return <section className="artifact-empty"><h2>{t('artifactEmpty')}</h2><p>{t('artifactEmptyWallet')}</p><p className="hint">{t('artifactOptionalBody')}</p>{onCreate&&<Button variant="accent" onClick={onCreate}>{t('artifactCreate')}</Button>}<Button variant="quiet" onClick={()=>location.hash='/find'}>{t('artifactFind')}</Button></section>;
  const viewActions=<div className="artifact-view-actions">{allowViewToggle&&filter==='held'&&<S2.Picker size="M" label={t('artifactStatusFilter')} selectedKey={statusFilter} onSelectionChange={key=>changeStatusFilter(String(key))} UNSAFE_className="artifact-status-filter" data-artifact-filter={statusFilter}>{[['all','artifactFilter-all'],['pending','artifactNumber-pending'],['stable','artifactNumber-stable'],['current','artifactCurrent']].map(([value,key])=><S2.PickerItem key={value} id={value}>{t(key)}</S2.PickerItem>)}</S2.Picker>}{allowViewToggle&&filter==='held'&&others.length?<div className="artifact-view-toggle" role="group" aria-label={t('artifactViewMode')}><Button iconOnly variant={view==='card'?'secondary':'quiet'} className="artifact-view-toggle-button" aria-pressed={view==='card'} aria-label={t('artifactViewCards')} data-action="artifact-view-card" onClick={()=>setView('card')}><UiIcon name="AppsAll"/></Button><Button iconOnly variant={view==='list'?'secondary':'quiet'} className="artifact-view-toggle-button" aria-pressed={view==='list'} aria-label={t('artifactViewList')} data-action="artifact-view-list" onClick={()=>setView('list')}><UiIcon name="ViewList"/></Button></div>:null}</div>;
  const card=asset=>{const why=M.bindingEligibility(asset,identity.bapId,data),busy=M.conflict(data,identity.bapId,asset.id);return <ArtifactCard key={asset.id} asset={asset} data={data} bapId={identity.bapId} t={t} onOpen={onOpen} compact={view==='list'} failCopy={failCopy}><Button variant="secondary" fillStyle="outline" className="artifact-card-action" disabled={!!why||!!busy} data-select-artifact={asset.id} onClick={()=>onSelect(asset.id)}>{t('artifactReviewSetCurrent')}</Button>{why==='unverified'&&onVerify&&<Button variant="quiet" data-action="artifact-recheck-ownership" onClick={()=>onVerify(asset.id)}>{t('artifactRecheckOwnership')}</Button>}{(why||busy)&&<p className="hint">{t(busy?'artifactUnresolved':'artifactEligibility-'+why)}</p>}</ArtifactCard>;};
  return <div className="artifact-inventory">
    {current?<section className="artifact-current-overview" aria-label={t(validity==='valid'?'artifactCurrentId':validity==='unverified'?'artifactAssociationUnverified':'artifactAssociationInvalid')}>
      {validity==='valid'?<NumberStatus asset={current} t={t} label={t('artifactCurrentId')}/>:<div className="artifact-current-unverified"><p className="eyebrow">{t(validity==='unverified'?'artifactAssociationUnverified':'artifactAssociationInvalid')}</p><p>{t('artifactLastNumber')}: {current.number??'—'}</p><p className="hint">{t('artifactLastObserved')}: {artifactTime(current.observedAt,t)}</p></div>}
      <div className="artifact-current-meta"><h2>{current.name}</h2><div className="artifact-current-associated"><div><p className="eyebrow">{t('artifactAssociatedTitle')}</p><strong>{identity.profile?.name||t('artifactAssociatedTitle')}</strong></div><Identifier id={identity.bapId} t={t} failCopy={failCopy} compact copyLabel="artifactCopyFull" target="current-bap"/></div><div className="artifact-current-ownership"><Identifier compact id={current.ownerBapId} displayValue={narrowCurrent?artifactRowBapDisplay(current.ownerBapId):undefined} label={t('artifactOwnerBap')} copyLabel="artifactCopyFull" target="current-owner-bap" t={t} failCopy={failCopy}/><Identifier compact id={current.outpoint} displayValue={artifactOutpointDisplay(current.outpoint)} label={t('artifactCurrentOutpoint')} copyLabel="artifactCopyFull" target="current-outpoint" t={t} failCopy={failCopy}/></div></div>
      <Button variant="accent" className="artifact-current-action" aria-label={t('artifactView')} onClick={()=>onOpen(current.id)}><span className="artifact-current-view-label">{t('artifactView')}</span></Button>
    </section>:<section className="artifact-current-empty"><div><h2>{t('digitalIdNotSet')}</h2><p className="hint">{t(held.length?'artifactChooseFromWallet':'artifactOptionalBody')}</p></div><ContextHelp label={t('artifactAssociationHelp')}><p>{t('artifactOptionalBody')}</p></ContextHelp></section>}
    <SectionTabs className="artifact-tabs" label={t('artifactFilter')} value={filter} onChange={setFilter} items={['held','history'].map(id=>({id,label:t('artifactSelect-'+id)+' '+(id==='held'?others.length:bindingHistory.length)}))} actions={viewActions} help={<ContextHelp label={t('artifactHistoryHelp')}><p>{t('artifactHistoryHelpBody')}</p></ContextHelp>}>
    <div className="artifact-tab-content">
    {filter==='history'?(bindingHistory.length?<ArtifactHistory records={bindingHistory} data={data} t={t} onOpen={onOpen}/>:<p className="artifact-inventory-empty">{t('artifactHistoryEmpty')}</p>):(()=>{
      const eligibleMatches=eligible.filter(matches),unavailableMatches=unavailable.filter(matches),matchCount=eligibleMatches.length+unavailableMatches.length+(currentMatch?1:0);
      if(!eligible.length&&!unavailable.length&&!currentMatch)return <div className="artifact-groups"><div className="artifact-inventory-empty"><p>{t(current?'artifactNoOtherAssets':'artifactEmpty')}</p>{onCreate&&<Button variant={current?'secondary':'accent'} onClick={onCreate}>{t('artifactCreate')}</Button>}</div></div>;
      if(!matchCount)return <div className="artifact-inventory-empty" data-filter-empty={statusFilter}><p>{t('artifactFilterEmpty')}</p><Button variant="secondary" fillStyle="outline" data-action="artifact-clear-filter" onClick={()=>changeStatusFilter('all')}>{t('artifactFilterClear')}</Button></div>;
      return <div className="artifact-groups">{currentMatch&&<section aria-label={t('artifactCurrent')}><h2 className="artifact-group-title">{t('artifactCurrent')} · 1</h2><div className="artifact-grid artifact-wallet-grid"><ArtifactCard key={currentMatch.id} asset={currentMatch} data={data} bapId={identity.bapId} t={t} onOpen={onOpen} compact={view==='list'} failCopy={failCopy}/></div></section>}{eligibleMatches.length>0&&<section aria-label={t('artifactEligibleGroup')}><h2 className="artifact-group-title">{t('artifactEligibleGroup')} · {eligibleMatches.length}</h2><div className="artifact-grid artifact-wallet-grid">{eligibleMatches.map(card)}</div></section>}{unavailableMatches.length>0&&<section aria-label={t('artifactUnavailableGroup')}><h2 className="artifact-group-title">{t('artifactUnavailableGroup')} · {unavailableMatches.length}</h2><div className="artifact-grid artifact-wallet-grid">{unavailableMatches.map(card)}</div></section>}</div>;
    })()}
    </div></SectionTabs>
  </div>;
}
// Loading mirrors the final open inventory: a Current overview row, the tabs toolbar, then borderless cards/rows in the active view.
function ArtifactInventorySkeleton({view='card',t}) {
  return <div className={'artifact-skeleton '+view} role="status" aria-busy="true" aria-label={t('artifactLoading')}>
    <div className="artifact-skeleton-overview" aria-hidden="true"><span className="artifact-skeleton-number"/><div className="artifact-skeleton-meta"><span/><span/><span/><span/></div><span className="artifact-skeleton-action"/></div>
    <div className="artifact-skeleton-tabbar" aria-hidden="true"><span/><span/><span/><span/></div>
    <div className="artifact-skeleton-group" aria-hidden="true">
      <span className="artifact-skeleton-group-title"/>
      {view==='list'?<div className="artifact-skeleton-rows">{Array.from({length:2},(_,i)=><div key={i} className="artifact-skeleton-row"><span/><span/><span/><span/><span/></div>)}</div>:<div className="artifact-skeleton-grid">{Array.from({length:2},(_,i)=><div key={i} className="artifact-skeleton-card"><span/><span/><span/><span/><span/></div>)}</div>}
    </div>
  </div>;
}
window.ArtifactInventorySkeleton=ArtifactInventorySkeleton;
function ArtifactSelector({data,identity,t,onSelect,onOpen,onBack,onVerify,failCopy=false}) {
  return <section className="artifact-page" data-artifact-screen="select"><ArtifactBack t={t} onClick={onBack}/><div className="page-heading"><h1 className="task-title" tabIndex="-1">{t('artifactSelect')}</h1><p>{t('artifactSelectBody')}</p></div><ArtifactInventory data={data} identity={identity} t={t} onSelect={onSelect} onOpen={onOpen} onVerify={onVerify} failCopy={failCopy}/></section>;
}
Object.assign(window,{ArtifactInventory,ArtifactHistory});
function ArtifactFixtureControls({store,t}) {
  const assetId=store.settings.target||OwnwordArtifactModel.seed().assets[0].id,scenario=store.settings.facts||'normal',[message,setMessage]=React.useState('');
  const setAssetId=target=>store.setSettings(s=>({...s,target})),setScenario=facts=>store.setSettings(s=>({...s,facts}));
  function apply(){try{store.persist(OwnwordArtifactModel.factScenario(store.dataRef.current,assetId,scenario));setMessage('artifactScenarioApplied');}catch{setMessage('artifactSaveFailed');}}
  return <><label>{t('artifactScenarioTarget')}<select data-artifact-scenario="target" value={assetId} onChange={e=>setAssetId(e.target.value)}>{store.data.assets.map(a=><option key={a.id} value={a.id}>{a.name} · {a.number??'—'}</option>)}</select></label><label>{t('artifactScenarioFacts')}<select data-artifact-scenario="facts" value={scenario} onChange={e=>setScenario(e.target.value)}>{['normal','unknown','owner','origin','duplicate','outpoint','concurrent'].map(v=><option key={v} value={v}>{t('artifactFact-'+v)}</option>)}</select></label><Button data-action="artifact-apply-facts" onClick={apply}>{t('artifactApplyFacts')}</Button>{message&&<p role="status">{t(message)}</p>}</>;
}
Object.assign(window,{ArtifactSelector,ArtifactFixtureControls});

function ArtifactAssociationNotice({data,bapId,assetId,t,store,onReplace,onRemove}) {
  const [message,setMessage]=React.useState(''),M=OwnwordArtifactModel,b=M.current(data,bapId),state=M.bindingState(data,b);
  if(!b||state==='valid'||(assetId&&b.assetId!==assetId))return null;
  function retry(){try{store.refreshOwnership(b.assetId);setMessage('');}catch{setMessage('artifactSaveFailed');}}
  return <aside className="artifact-association-notice" data-binding-state={state} role="status"><div><h2>{t(state==='unverified'?'artifactAssociationUnverified':'artifactAssociationInvalid')}</h2><p>{t('artifactBinding-'+state)}</p><p className="hint">{t('artifactIdentityUnaffected')}</p>{message&&<p className="field-error">{t(message)}</p>}</div><div className="action-row">{state==='unverified'&&<Button variant="accent" onClick={retry}>{t('retry')}</Button>}<Button variant="secondary" fillStyle="outline" onClick={onReplace}>{t('artifactReplace')}</Button><Button variant="quiet" className="artifact-remove-action" disabled={!!M.conflict(data,bapId,b.assetId)} data-action="artifact-remove" onClick={()=>onRemove(b.assetId)}>{t('artifactRemove')}</Button></div></aside>;
}
window.ArtifactAssociationNotice=ArtifactAssociationNotice;

function ArtifactReset({store,t}) {
  const [open,setOpen]=React.useState(false),[message,setMessage]=React.useState(''),[busy,setBusy]=React.useState(false);
  async function reset(){setBusy(true);try{await store.resetDemo();setMessage('artifactResetComplete');setOpen(false);}catch(e){setMessage(e.message||'artifactSaveFailed');}finally{setBusy(false);}}
  return <><Button data-action="artifact-reset" onClick={()=>{setMessage('');setOpen(true);}}>{t('artifactReset')}</Button>{!open&&message&&<p role="status">{t(message)}</p>}{open&&<Modal title={t('artifactReset')} context={t('artifactLab')} closeLabel={t('cancel')} onCancel={()=>{if(!busy)setOpen(false);}}><p>{t('artifactResetBody')}</p>{message&&<p role="alert" className="field-error">{t(message)}</p>}<div className="action-row"><Button disabled={busy} onClick={()=>setOpen(false)}>{t('cancel')}</Button><Button disabled={busy} data-action="artifact-reset-confirm" onClick={reset}>{t('artifactResetConfirm')}</Button></div></Modal>}</>;
}
window.ArtifactReset=ArtifactReset;

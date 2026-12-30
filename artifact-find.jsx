function ArtifactFindNumberRecord({asset,t,failCopy}) {
  const M=OwnwordArtifactModel,state=M.numberState(asset),hasNumber=asset.number!==null&&asset.number!==undefined&&asset.number!=='';
  if(!hasNumber)return <NumberStatus asset={asset} t={t} compact copyable failCopy={failCopy}/>;
  const status=state==='stable'?{state:'stable',label:t('artifactNumber-stable')}:state==='assigned'?{state:'accepted',label:t('artifactNumber-assigned')}:state==='reorg'?{state:'pending',label:t('artifactNumber-reorg')}:{state:'unknown',label:t('artifactNumber-'+state)};
  return <ChainRecord variant="compact" primary={{label:t('inscriptionNumber'),value:String(asset.number),displayValue:'#'+asset.number,kind:'number',status,copyLabel:t('artifactCopyNumber')}} t={t} failCopy={failCopy} target="find-artifact-number"/>;
}
function artifactFindIdentity(bapId,resolveIdentity){
  const direct=resolveIdentity?.(bapId);
  if(direct?.profile)return direct;
  const shared=window.OwnwordHomepageModel?.resolveIdentity?.(bapId,null,'normal');
  return shared?.status==='ready'?shared:direct||null;
}
function ArtifactFind({store,resolveIdentity,t,failCopy,go,query,setQuery}) {
  const input=query.input,[request,setRequest]=React.useState(()=>query.submitted===null?null:{value:query.submitted,id:0}),[result,setResult]=React.useState({status:'idle'}),sequence=React.useRef(0),M=OwnwordArtifactModel;
  function edit(value){sequence.current++;setQuery({input:value,submitted:null});setRequest(null);setResult({status:'idle'});}
  function search(value=input){setQuery({input:value,submitted:value});setRequest({value,id:++sequence.current});}
  React.useEffect(()=>{
    if(!request)return;
    const parsed=M.parseLookup(request.value);
    if(parsed.kind==='invalid'){setResult({status:'invalid',issue:parsed.issue,parsed});return;}
    setResult({status:'loading',parsed});
    const timer=setTimeout(()=>{if(sequence.current!==request.id)return;setResult({...M.lookup(store.dataRef.current,parsed,store.settingsRef.current.lookup),parsed,observedAt:new Date().toISOString()});},0);
    return()=>clearTimeout(timer);
  },[request,store.settings.lookup,store.data.revision]);
  const asset=store.data.assets.find(a=>a.id===result.assetId),bapId=result.bapId,profile=bapId?artifactFindIdentity(bapId,resolveIdentity)?.profile:null;
  const busy=result.status==='loading',invalid=result.status==='invalid';
  const origin=window.history.state?.ownwordFindOrigin,hasOrigin=window.history.state?.ownwordBack==='backPublicIdentity'||/^#\/identity\/[^/?#]+$/.test(origin||'');
  function goBackProfile(){if(window.history.state?.ownwordBack)window.history.back();else if(origin)location.hash=origin;}
  function goHome(){location.hash='#/';}
  const ambiguous=result.status==='not-found'&&result.identityHint;
  const associationMessage=result.status==='found'&&result.associationState&&result.associationState!=='none'?t('artifactBinding-'+result.associationState):'';
  return <section className="artifact-page artifact-find" data-artifact-screen="find" data-lookup-state={result.status}>
    <header className="page-heading artifact-find-heading">
      <div className="artifact-find-title">
        {hasOrigin?<ArtifactBack t={t} label="backPublicIdentity" onClick={goBackProfile}/>:<ArtifactBack t={t} label="backHome" onClick={goHome}/>}
        <h1 className="task-title" tabIndex="-1">{t('artifactFindTitle')}</h1>
      </div>
      <p>{t('artifactFindIntro')}</p>
    </header>
    <div className="artifact-search">
      <form className="artifact-search-form" role="search" aria-label={t('artifactFindTitle')} noValidate onSubmit={e=>{e.preventDefault();search();}}>
        <div className="artifact-query-field"><Field id="artifact-query" label={t('artifactFindLabel')} value={input} onChange={edit} autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search" aria-describedby="artifact-query-hint" error={invalid?t(result.issue):''} errorKey={result.issue}/></div>
        <Button type="submit" variant="accent" className="artifact-search-submit" data-action="artifact-find-submit" disabled={busy}>{t('artifactFindSubmit')}</Button>
      </form>
      <div className="artifact-query-hint-row">
        <p id="artifact-query-hint" className="hint">{t('artifactFindHint')}</p>
        {invalid&&result.issue==='artifactFindLeadingZero'&&<Button variant="quiet" className="artifact-use-number" data-action="artifact-use-number" onClick={()=>search('165')}>{t('artifactUseNumber')}</Button>}
      </div>
    </div>
    {busy&&<div className="artifact-find-progress" role="status"><LoadingMark small/><p>{t('artifactFind-loading')}</p></div>}
    {['not-found','error','unverified'].includes(result.status)&&<div className={'artifact-find-message '+(result.status==='error'?'artifact-inline-error':'')} role={result.status==='error'?'alert':'status'}><p>{t(result.status==='not-found'?(ambiguous?'artifactFind-not-found':result.parsed.kind==='number'?'artifactFind-number-not-found':'artifactFind-identity-not-found'):'artifactFind-'+result.status)}</p>{result.status==='not-found'&&<><p className="hint">{t(result.parsed.kind==='number'&&!ambiguous?'artifactFind-nextNumber':'artifactFind-nextIdentity')}</p>{ambiguous&&<p className="hint">{t('artifactFind-nextNumber')}</p>}{result.parsed.kind==='bap'&&<div className="artifact-find-not-found-id"><Identifier id={result.parsed.value} label="BAP ID" copyLabel="artifactCopyFull" target="find-not-found-bap" t={t} failCopy={failCopy}/></div>}<div className="action-row artifact-find-message-actions">{result.parsed.kind==='bap'||ambiguous?<Button variant="accent" data-action="find-explore-sample" onClick={()=>go('identity-view',M.identities[0])}>{t('artifactFindExploreSample')}</Button>:<Button variant="secondary" fillStyle="outline" data-action="find-use-sample" onClick={()=>search('165')}>{t('artifactUseNumber')}</Button>}<Button variant="quiet" data-action="find-clear" onClick={()=>{edit('');document.getElementById('artifact-query')?.focus();}}>{t('artifactFindClear')}</Button></div></>}{['error','unverified'].includes(result.status)&&<Button className="artifact-find-action" onClick={()=>search()}>{t('retry')}</Button>}</div>}
    {result.status==='unverified'&&asset&&<div className="artifact-last-verified"><p className="eyebrow">{t('artifactLastVerifiedResult')}</p><div className="artifact-find-number"><ArtifactFindNumberRecord asset={asset} t={t} failCopy={failCopy}/></div></div>}
    {(result.status==='identity'||result.status==='found'&&asset)&&<><p className="artifact-observation">{t('artifactResultFor')}: {result.parsed.value} · {t('artifactSource')}: {t('artifactIndexSource')} · {t('artifactLastObserved')}: {artifactTime(result.observedAt,t)}</p><div className="artifact-find-result" data-found-artifact={asset?.id}>
      {bapId&&profile?<IdentitySummary variant="public" profile={profile} bapId={bapId} name={profile.name||t('nameNotRecorded')} typeLabel={profile.type?t(profile.type):undefined} nameAs="h2" actions={<Button variant="accent" className="artifact-find-person-action" data-action="find-open-identity" onClick={()=>go('identity-view',bapId)}>{t('viewPublicIdentity')}</Button>} primaryRecord={<IdentityBapRecord bapId={bapId} t={t} failCopy={failCopy} target="find-bap"/>} secondaryRecord={<IdentityArtifactRecord bapId={bapId} artifactData={store.data} t={t} failCopy={failCopy} onOpen={id=>go('artifact',id)} target="find-artifact"/>}/>:<section className="artifact-find-person" data-identity-state={bapId?'associated':'none'} aria-labelledby="artifact-result-name">{bapId?<><div className="artifact-find-person-heading"><span className="artifact-identity-placeholder" aria-hidden="true"><UiIcon name="User"/></span><div><p className="eyebrow">{t(result.status==='identity'?'publicIdentity':'artifactAssociatedTitle')}</p><h2 id="artifact-result-name">{t('artifactIdentityUnavailable')}</h2><p className="hint">{t('artifactIdentityUnavailableBody')}</p></div></div><Identifier id={bapId} t={t} failCopy={failCopy}/></>:<div className="artifact-find-person-heading"><div><p className="eyebrow">{t('artifactAssociatedTitle')}</p><h2 id="artifact-result-name">{t('artifactNoBinding')}</h2>{associationMessage&&<p className="hint">{associationMessage}</p>}</div></div>}</section>}
      {result.status==='found'&&asset&&(!bapId||!profile)&&<section className="artifact-find-asset" aria-label={asset.name}><div className="artifact-find-asset-facts"><div className="artifact-find-number"><ArtifactFindNumberRecord asset={asset} t={t} failCopy={failCopy}/></div><div className="artifact-find-asset-summary"><h2>{asset.name}</h2><Button onClick={()=>go('artifact',asset.id)}>{t('artifactView')}</Button></div></div>{M.previewFixture(asset,store.settings.preview).content.kind!=='brand'&&<ArtifactArt asset={M.previewFixture(asset,store.settings.preview)} t={t}/>}</section>}
    </div></>}
  </section>;
}
window.ArtifactFind=ArtifactFind;

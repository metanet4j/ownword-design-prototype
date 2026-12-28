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
  const asset=store.data.assets.find(a=>a.id===result.assetId),bapId=result.bapId,profile=resolveIdentity(bapId)?.profile;
  const busy=result.status==='loading',invalid=result.status==='invalid';
  return <section className="artifact-page artifact-find" data-artifact-screen="find" data-lookup-state={result.status}>
    <header className="page-heading artifact-find-heading"><h1 className="task-title" tabIndex="-1">{t('artifactFindTitle')}</h1><p>{t('artifactFindIntro')}</p></header>
    <div className="artifact-search">
      <form className="artifact-search-form" role="search" aria-label={t('artifactFindTitle')} noValidate onSubmit={e=>{e.preventDefault();search();}}>
        <div className="artifact-query-field"><Field id="artifact-query" label={t('artifactFindLabel')} value={input} onChange={edit} autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="search" aria-describedby="artifact-query-hint" error={invalid?t(result.issue):''} errorKey={result.issue}/></div>
        <Button type="submit" variant="accent" className="artifact-search-submit" data-action="artifact-find-submit" disabled={busy}>{t('artifactFindSubmit')}</Button>
      </form>
      <p id="artifact-query-hint" className="hint">{t('artifactFindHint')}</p>
    </div>
    {busy&&<div className="artifact-find-progress" role="status"><LoadingMark small/><p>{t('artifactFind-loading')}</p></div>}
    {invalid&&<div className="artifact-inline-error" role="alert"><p>{t(result.issue)}</p>{result.issue==='artifactFindLeadingZero'&&<Button data-action="artifact-use-number" onClick={()=>search('165')}>{t('artifactUseNumber')}</Button>}</div>}
    {['not-found','error','unverified'].includes(result.status)&&<div className={'artifact-find-message '+(result.status==='error'?'artifact-inline-error':'')} role={result.status==='error'?'alert':'status'}><p>{t(result.status==='not-found'?(result.parsed.kind==='number'?'artifactFind-number-not-found':'artifactFind-identity-not-found'):'artifactFind-'+result.status)}</p>{['error','unverified'].includes(result.status)&&<Button className="artifact-find-action" onClick={()=>search()}>{t('retry')}</Button>}</div>}
    {result.status==='unverified'&&asset&&<div className="artifact-last-verified"><p className="eyebrow">{t('artifactLastVerifiedResult')}</p><NumberStatus asset={asset} t={t} compact/></div>}
    {(result.status==='identity'||result.status==='found'&&asset)&&<><p className="artifact-observation">{t('artifactResultFor')}: {result.parsed.value} · {t('artifactSource')}: {t('artifactIndexSource')} · {t('artifactLastObserved')}: {artifactTime(result.observedAt,t)}</p><div className="artifact-find-result" data-found-artifact={asset?.id}>
      <section className="artifact-find-person" aria-labelledby="artifact-result-name"><div className="artifact-find-person-heading">{profile?<IdentityHomeLink bapId={bapId} profile={profile} size="lg" className="artifact-find-avatar" label={t('viewPublicIdentity')+' · '+profile.name}><IdentityAvatar profile={profile} size="lg"/></IdentityHomeLink>:<span className="artifact-identity-placeholder"><UiIcon name="User"/></span>}<div><p className="eyebrow">{t(result.status==='identity'?'publicIdentity':'artifactAssociatedTitle')}</p><h2 id="artifact-result-name">{profile?.name||t('artifactIdentityUnavailable')}</h2></div></div><Identifier id={bapId} t={t} failCopy={failCopy}/>{profile?<Button variant="accent" className="artifact-find-person-action" data-action="find-open-identity" onClick={()=>go('identity-view',bapId)}>{t('viewPublicIdentity')}</Button>:<p className="hint">{t('artifactIdentityUnavailableBody')}</p>}</section>
      {result.status==='found'&&asset&&<section className="artifact-find-asset" aria-label={asset.name}><div className="artifact-find-asset-facts"><NumberStatus asset={asset} t={t} compact copyable failCopy={failCopy}/><div className="artifact-find-asset-summary"><h2>{asset.name}</h2>{!bapId&&<p className="hint" data-no-association>{t(result.associationState==='none'?'artifactFind-unassociated':'artifactBinding-'+result.associationState)}</p>}<Button onClick={()=>go('artifact',asset.id)}>{t('artifactView')}</Button></div></div>{M.previewFixture(asset,store.settings.preview).content.kind!=='brand'&&<ArtifactArt asset={M.previewFixture(asset,store.settings.preview)} t={t}/>}</section>}
    </div></>}
  </section>;
}
window.ArtifactFind=ArtifactFind;

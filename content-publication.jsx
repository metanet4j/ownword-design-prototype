/* 本地演示状态：不生成密码学签名，不连接钱包，不发送交易。 */
function useContentPublication({dataRef,setData,identityRef,identity,settings,onAccountEvent,writer}) {
  const M=OwnwordContentModel, settingsRef=React.useRef(settings); settingsRef.current=settings;
  const active=writer.state==='ready' && dataRef.current.operations.find(op=>op.authorBapId===identity?.bapId && M.unresolved(op));
  const write = data => {if (!writer.canWrite.current || settingsRef.current.storage==='failure' || dataRef.current.readFailure) throw new Error('Publication storage unavailable'); M.saveJournal(localStorage,data);};
  function update(op) {
    if (!writer.canWrite.current) return false;
    const data=dataRef.current, next={...data,operations:[op,...data.operations.filter(x=>x.id!==op.id)]};
    let stored=true;
    try {write(next);} catch {stored=false;}
    setData(next); console.info('[Ownword publication]',{operation:op.id,phase:op.phase,author:op.authorBapId,stored});
    return stored;
  }
  function start(review) {
    if (!writer.canWrite.current) return;
    const existing=dataRef.current.operations.find(op=>op.draftId===review.draftId && M.unresolved(op));
    if (existing) return existing;
    const op=M.newOperation(review,settingsRef.current.publish);
    if (!update(op)) {op.phase='failed';op.issue='publishStorageBefore';update(op);}
    return op;
  }
  function approve(id) {
    const op=dataRef.current.operations.find(x=>x.id===id);
    if (!op || op.phase!=='authorize' || op.authorBapId!==identityRef.current?.bapId) return;
    const next={...op,phase:'signing'};
    if (!update(next)) update({...op,phase:'failed',issue:'publishStorageBefore'});
  }
  function cancel(id) {
    const op=dataRef.current.operations.find(x=>x.id===id);
    if (op?.phase==='authorize') update({...op,phase:'cancelled'});
  }
  function complete(op) {
    try {
      if (!writer.canWrite.current || settingsRef.current.storage==='failure' || dataRef.current.readFailure) throw new Error('Publication storage unavailable');
      const next=M.acceptPublication(localStorage,dataRef.current,op,settingsRef.current.confirmation);
      setData(next);
      try {M.saveDrafts(localStorage,op.authorBapId,next.drafts);} catch {console.warn('[Ownword publication] draft cleanup deferred',op.id);}
      console.info('[Ownword publication] accepted and saved',op.id);
    } catch {update({...op,phase:'unknown',issue:'publishStorage'});}
  }
  function query(id) {
    const op=dataRef.current.operations.find(x=>x.id===id);
    if (!op || op.phase!=='unknown' || op.authorBapId!==identityRef.current?.bapId) return;
    if (settingsRef.current.query==='accepted') complete(op);
    else update({...op,phase:settingsRef.current.query==='not-received' ? 'failed' : 'unknown',issue:settingsRef.current.query==='not-received' ? 'publishNotReceived' : 'publishStillUnknown'});
  }
  React.useEffect(()=>{
    if (!active || !['signing','broadcasting'].includes(active.phase)) return;
    const timer=setTimeout(()=>{
      const op=dataRef.current.operations.find(x=>x.id===active.id);
      if (!op || op.phase!==active.phase || op.authorBapId!==identityRef.current?.bapId) return;
      if (op.phase==='signing') {
        if (op.outcome==='sign-failed') {update({...op,phase:'failed',issue:'publishSignFailed'});return;}
        const txid=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');
        const submitted={...op,phase:'broadcasting',txid,signature:'sample'};
        if (!update(submitted)) update({...submitted,phase:'unknown',issue:'publishStorage'});
      } else if (op.outcome==='broadcast-failed') update({...op,phase:'failed',issue:'publishBroadcastFailed'});
      else if (op.outcome==='unknown') update({...op,phase:'unknown',issue:''});
      else complete(op);
    },active.phase==='signing' ? 1100 : 1800);
    return ()=>clearTimeout(timer);
  },[active?.id,active?.phase,identity?.bapId]);
  React.useEffect(()=>{
    if (!writer.canWrite.current) return;
    for (const op of dataRef.current.operations) {
      if (op.authorBapId===identity?.bapId || !['authorize','signing','broadcasting'].includes(op.phase)) continue;
      update({...op,phase:op.phase==='broadcasting' ? 'unknown' : 'cancelled',issue:''});
    }
  },[identity?.bapId,writer.state]);
  React.useEffect(()=>{
    const [phase,action]=settings.account.split('-');
    if (!active || phase!==active.phase || !action) return;
    const timer=setTimeout(()=>onAccountEvent(action),phase==='authorize' ? 1300 : 650);
    return ()=>clearTimeout(timer);
  },[active?.id,active?.phase,settings.account]);
  return {start,approve,cancel,query};
}
function ContentPublication({operation:op,t,locale,failCopy,onApprove,onCancel,onQuery,onEdit,onRead,onBack}) {
  if (!op) return <section className="content-publication" data-content-screen="publish"><h1 className="task-title" tabIndex="-1">{t('reviewExpired')}</h1><Button onClick={onEdit}>{t('reviewEdit')}</Button></section>;
  const signing=op.phase==='signing', broadcasting=op.phase==='broadcasting';
  const recordLabel=op.phase==='published'?t('contentPublishedOne')+(op.confirmation==='confirmed'?' · '+t('confirmed'):' · '+t('pendingConfirmation')):t('publish-'+op.phase);
  return <section className="content-publication" data-content-screen="publish" data-publish-phase={op.phase}>
    <p className="eyebrow">{t('publishEyebrow')}</p><h1 className="task-title" tabIndex="-1" aria-live="polite">{t('publish-'+op.phase)}</h1>
    <p className="publish-subtitle">{OwnwordContentModel.title(op.content) || t('contentUntitled')}</p>
    <ol className="publish-steps"><li data-complete={!!op.signature} data-active={signing} aria-current={signing?'step':undefined}><span aria-hidden="true">{op.signature ? <UiIcon name="Checkmark"/> : '1'}</span><div><strong>{t('publishSignatureStep')}</strong><p>{t(op.signature ? 'publishSigned' : 'publishSignDescription')}</p>{signing&&<span className="publish-step-current">{t('publishStepInProgress')}</span>}</div></li><li data-complete={op.phase==='published'} data-active={broadcasting} aria-current={broadcasting?'step':undefined}><span aria-hidden="true">{op.phase==='published' ? <UiIcon name="Checkmark"/> : '2'}</span><div><strong>{t('publishChainStep')}</strong><p>{t(op.phase==='published' ? 'publishAccepted' : 'publishChainDescription')}</p>{broadcasting&&<span className="publish-step-current">{t('publishStepInProgress')}</span>}</div></li></ol>
    {['signing','broadcasting'].includes(op.phase) && <div className="publish-processing"><LoadingMark small /><p>{t('publishProcessing')}</p></div>}
    {op.issue && <p className="field-error" role="alert">{t(op.issue)}</p>}
    {op.phase==='unknown' && <p className="publish-explanation">{t('publishUnknownBody')}</p>}
    {['failed','cancelled'].includes(op.phase) && <p className="publish-explanation">{t('publishDraftKept')}</p>}
    {op.txid && <ChainRecord variant="disclosure" title={t('publishSampleRecord')} status={{state:op.phase==='published'?'accepted':op.phase==='unknown'?'unknown':op.phase==='failed'?'failed':'pending',label:recordLabel}} primary={{label:t('publishSampleTx'),value:op.txid,kind:'txid',copyLabel:t('copyTx')}} evidence={[{label:t('publishSignatureStep'),value:op.signature?undefined:t('publishSignDescription'),status:{state:op.signature?'valid':'pending',label:op.signature?t('publishSigned'):t('publishStepInProgress')}},{label:t('proofConfirmation'),status:op.confirmation==='confirmed'?{state:'valid',label:t('confirmed')}:{state:'pending',label:t('pendingConfirmation')}}]} proof={<p className="hint">{t('proofSimulation')}</p>} t={t} failCopy={failCopy} target="content-publication-record"/>}
    {op.phase==='published' && op.confirmation!=='confirmed' && <p className="publication-confirmation-note">{t('publicationConfirmationExplanation')}</p>}
    <div className="review-footer">{op.phase==='unknown' ? <Button variant="accent" data-action="publish-query" onClick={()=>onQuery(op.id)}>{t('publishQuery')}</Button> : op.phase==='published' ? <Button variant="accent" data-action="publish-read" onClick={()=>onRead(op.recordId)}>{t('contentRead')}</Button> : ['failed','cancelled'].includes(op.phase) ? <Button variant="accent" data-action="publish-edit" onClick={onEdit}>{t('publishReviewAgain')}</Button> : null}<Button variant="quiet" data-action="publish-back" onClick={onBack}>{t('contentBack')}</Button></div>
    {op.phase==='authorize' && <Modal title={t('publishAuthorizeTitle')} titleKey="content-authorize" context={t('publishSampleWallet')} closeLabel={t('cancel')} onCancel={()=>onCancel(op.id)}><p>{t('publishAuthorizeBody').replace('{name}', op.author.name || '')}</p><div className="review-author"><IdentityAvatar profile={op.author} size="md"/><strong>{op.author.name}</strong></div><Identifier id={op.authorBapId} t={t} failCopy={failCopy} /><p className="publish-explanation">{OwnwordContentModel.title(op.content) || t('contentUntitled')} · {new TextEncoder().encode(op.content).length.toLocaleString(locale)} {t('editorBytes')}</p><div className="action-row"><Button data-action="publish-cancel" onClick={()=>onCancel(op.id)}>{t('cancel')}</Button><Button variant="accent" data-action="publish-approve" onClick={()=>onApprove(op.id)}>{t('publishAuthorize')}</Button></div></Modal>}
  </section>;
}
Object.assign(window,{useContentPublication,ContentPublication});

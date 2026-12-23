function useArtifactOperations({store,identity,onAccountEvent}) {
  const M=OwnwordArtifactModel,identityRef=React.useRef(identity),[message,setMessage]=React.useState('');identityRef.current=identity;
  const active=store.data.operations.find(op=>op.bapId===identity?.bapId&&M.pending(op));
  function update(op){
    try{store.persist(M.replaceOperation(store.dataRef.current,op));setMessage('');console.info('[Ownword artifact]',{operation:op.id,kind:op.kind,phase:op.phase,bapId:op.bapId});return true;}
    catch{
      const previous=store.dataRef.current.operations.find(x=>x.id===op.id);
      const held={...previous,phase:['submitting','unknown'].includes(previous?.phase)?'unknown':'failed',issue:'artifactJournalFailed'};
      const next=M.replaceOperation(store.dataRef.current,held);store.dataRef.current=next;store.setData(next);setMessage('artifactJournalFailed');return false;
    }
  }
  function start(review){
    if(review.bapId!==identityRef.current?.bapId)return setMessage('artifactReviewExpired');
    try{const next=M.begin(store.dataRef.current,review,crypto.randomUUID(),['bind','remove'].includes(review.kind)?store.settingsRef.current.binding:store.settingsRef.current.outcome);store.persist(next);setMessage('');return next.operations[0];}
    catch(error){setMessage(error.message==='artifactSaveFailed'?'artifactJournalFailed':error.message);return null;}
  }
  function approve(id){
    const op=store.dataRef.current.operations.find(x=>x.id===id);
    if(!op||op.phase!=='authorize'||op.bapId!==identityRef.current?.bapId)return;
    const withoutSelf={...store.dataRef.current,operations:store.dataRef.current.operations.filter(x=>x.id!==id)};
    const issue=M.reviewIssue(withoutSelf,op.review);if(issue){update({...op,phase:'failed',issue});return;}
    update({...op,phase:'signing'});
  }
  function cancel(id){const op=store.dataRef.current.operations.find(x=>x.id===id);if(op?.phase==='authorize')update({...op,phase:'cancelled'});}
  function complete(op){try{store.persist(M.accept(store.dataRef.current,op));setMessage('');}catch(error){update({...op,phase:'unknown',issue:error.message==='artifactSaveFailed'?'artifactJournalFailed':error.message});}}
  function query(id){const op=store.dataRef.current.operations.find(x=>x.id===id);if(!op||op.phase!=='unknown'||op.bapId!==identityRef.current?.bapId)return;
    if(store.settingsRef.current.query==='accepted')complete(op);
    else update({...op,phase:store.settingsRef.current.query==='not-received'?'failed':'unknown',issue:store.settingsRef.current.query==='not-received'?'artifactNotReceived':'artifactStillUnknown'});
  }
  React.useEffect(()=>{
    if(!active||!['signing','validating','submitting'].includes(active.phase)||!store.writer.canWrite.current)return;
    const timer=setTimeout(()=>{
      const op=store.dataRef.current.operations.find(x=>x.id===active.id);if(!op||op.phase!==active.phase||op.bapId!==identityRef.current?.bapId)return;
      if(op.phase==='signing'){
        const issue=M.signatureResult(op,identityRef.current?.bapId);
        update(issue?{...op,phase:'failed',issue}:{...op,phase:'validating',signature:'valid',bapSignature:'valid',spendSignature:'valid',signerBapId:op.bapId,signer:M.signerFor(op.bapId),keyEpoch:'effective-at-signing'});
      }else if(op.phase==='validating'){const issue=M.reviewIssue({...store.dataRef.current,operations:store.dataRef.current.operations.filter(x=>x.id!==op.id)},op.review);update(issue?{...op,phase:'failed',issue}:{...op,phase:'submitting'});}
      else if(op.outcome==='reject')update({...op,phase:'failed',issue:'artifactRejected'});
      else if(op.outcome==='unknown')update({...op,phase:'unknown'});
      else complete(op);
    },active.phase==='submitting'?1000:650);return()=>clearTimeout(timer);
  },[active?.id,active?.phase,identity?.bapId,store.writer.state]);
  React.useEffect(()=>{if(!store.writer.canWrite.current)return;for(const op of store.dataRef.current.operations){if(op.bapId!==identity?.bapId&&['authorize','signing','validating','submitting'].includes(op.phase))update({...op,phase:op.phase==='submitting'?'unknown':'cancelled'});}},[identity?.bapId,store.writer.state]);
  React.useEffect(()=>{if(!active)return;const [phase,action]=store.settings.account.split('-');if(phase!==active.phase||!action)return;const timer=setTimeout(()=>{store.setSettings(s=>({...s,account:'none'}));onAccountEvent(action);},400);return()=>clearTimeout(timer);},[active?.id,active?.phase,store.settings.account]);
  return {start,approve,cancel,query,message};
}
function ArtifactActionReview({review,data,t,failCopy,onSign,onBack,onRetry,resolveIdentity,issue}) {
  const asset=review?.assetSnapshot||data.assets.find(a=>a.id===review?.assetId);
  const previous=data.assets.find(a=>a.id===OwnwordArtifactModel.current(data,review?.bapId)?.assetId);
  const otherCurrent=review?.kind==='bind'?OwnwordArtifactModel.currentBindingForOrigin(data,asset):null;
  const staleIssue=review?OwnwordArtifactModel.reviewIssue(data,review):'artifactReviewExpired';
  if(!review||!asset)return <section className="artifact-page artifact-action-expired" data-artifact-screen="action-expired"><div className="artifact-expired-state"><span className="artifact-expired-symbol" aria-hidden="true"><UiIcon name="InfoCircle"/></span><h1 className="task-title" tabIndex="-1">{t('artifactReviewExpiredTitle')}</h1><p>{t('artifactReviewExpired')}</p><Button variant="accent" className="artifact-expired-action" data-action="artifact-expired-back" onClick={onBack}>{t('artifactBack')}</Button></div></section>;
  return <section className="artifact-page artifact-action-review" data-artifact-screen="action-review" data-review-kind={review.kind}>
    <div className="artifact-action-heading"><ArtifactBack t={t} onClick={onBack}/><div className="page-heading title-with-help"><h1 className="task-title" tabIndex="-1">{t('artifactReview-'+review.kind)}</h1><ContextHelp label={t(review.kind==='bind'?'artifactAssociationHelp':'artifactActionHelp')}><p>{t('artifactImpact-'+review.kind)}</p>{review.kind==='bind'&&previous&&previous.id!==asset.id&&<p>{t('artifactOldCurrent')} {previous.name}</p>}<p>{t('artifactSignatureScope')}</p></ContextHelp></div></div>
    <div className={'artifact-compose-grid'+(asset.content.kind==='brand'?' artifact-compose-default':'')}>
      <ArtifactArt asset={asset} large t={t}/>
      <div className="artifact-review-copy"><div className="artifact-review-summary"><div className="artifact-review-object"><NumberStatus asset={asset} t={t} compact={['stable','assigned'].includes(OwnwordArtifactModel.numberState(asset))} copyable failCopy={failCopy}/><h2>{asset.name}</h2></div>
        <div className="artifact-review-identifiers">
          {review.kind==='transfer'&&<div className="artifact-review-recipient"><Identifier compact id={review.toBapId} label={t('artifactRecipientBap')} copyLabel="artifactCopyFull" target="recipient-bap" t={t} failCopy={failCopy}/><Identifier compact id={review.toAddress} label={t('artifactBapArtifactAddress')} copyLabel="artifactCopyFull" target="recipient-address" t={t} failCopy={failCopy}/></div>}
          <Identifier compact id={review.bapId} t={t} failCopy={failCopy}/>
          {review.kind==='bind'&&previous&&previous.id!==asset.id&&<div className="artifact-review-change"><span className="artifact-review-change-label">{t('artifactCurrentChange')}</span><span className="artifact-review-change-value"><span className="artifact-review-old">{previous.number??previous.name}</span><UiIcon name="ChevronRight"/><span className="artifact-review-new">{asset.number??asset.name}</span></span></div>}
        </div></div>
        {review.kind==='bind'&&otherCurrent&&otherCurrent.bapId!==review.bapId&&<div className="artifact-review-other-current"><p className="eyebrow">{t('artifactOtherCurrent')}</p><strong>{resolveIdentity?.(otherCurrent.bapId)?.profile?.name||t('publicIdentity')}</strong><Identifier compact id={otherCurrent.bapId} t={t} failCopy={failCopy}/><p>{t('artifactOtherCurrentConsequence')}</p></div>}
        {review.kind==='transfer'&&<><div className="artifact-signature-requirements" aria-label={t('artifactRequiredSignatures')}><p className="eyebrow">{t('artifactRequiredSignatures')}</p><span><UiIcon name="Checkmark"/>{t('artifactBapSignatureRequired')}</span><span><UiIcon name="Checkmark"/>{t('artifactSpendSignatureRequired')}</span></div><p>{t('artifactTransferImpact')}</p><p className="artifact-observation">{t('artifactOutputChecked')}: {artifactTime(asset.observedAt,t)} · {t('artifactBeef')}: {t('artifactBeefSample')}</p></>}
        {review.kind==='remove'&&<p>{t('artifactRemoveImpact')}</p>}

        <details className="artifact-proof artifact-review-details"><summary>{t('artifactTransactionDetails')}</summary><div className="artifact-proof-body"><Identifier id={asset.id} label="Inscription ID" copyLabel="artifactCopyFull" target="review-inscription" t={t} failCopy={failCopy}/>{review.kind==='transfer'&&<Identifier id={review.outpoint} label="Current Outpoint" copyLabel="artifactCopyFull" target="review-output" t={t} failCopy={failCopy}/>}</div></details>
        {(issue||staleIssue)&&<p className="field-error" role="alert">{t(issue||staleIssue)}</p>}<div className="action-row artifact-review-actions">{staleIssue?<Button variant="accent" className="artifact-review-action" data-action="artifact-action-retry" UNSAFE_style={{minHeight:48}} onClick={onRetry}>{t('artifactReviewAgain')}</Button>:<Button variant="accent" className="artifact-review-action" data-action="artifact-action-sign" UNSAFE_style={{minHeight:48}} onClick={onSign}>{t('artifactSign-'+review.kind)}</Button>}</div>
      </div>
    </div>
  </section>;
}
function ArtifactOperation({op,data,identity,t,failCopy,operations,onBind,onReview,onOpen,onBack,onVerify}) {
  if(!op)return <section className="artifact-page"><ArtifactBack t={t} onClick={onBack}/><h1 className="task-title" tabIndex="-1">{t('artifactNotFound')}</h1></section>;
  const M=OwnwordArtifactModel,asset=data.assets.find(a=>a.id===op.assetId),accepted=op.phase==='accepted',processing=['authorize','signing','validating','submitting'].includes(op.phase),canBind=asset&&!M.bindingEligibility(asset,op.bapId,data),actionStyle={minHeight:48};
  const transferAsset=accepted&&op.kind==='transfer'?{...asset,transfer:{opId:op.id,txid:op.txid,fromBapId:op.bapId,toBapId:op.review.toBapId,toAddress:op.review.toAddress,currentOutpoint:op.txid+'_0',state:'BROADCAST',bapSignature:'valid',spendSignature:'valid',confirmations:0}}:asset;
  const seal=accepted?{tone:'complete',icon:'Checkmark'}:processing?{tone:'processing',icon:'Clock'}:op.phase==='unknown'?{tone:'unknown',icon:'AlertTriangle'}:op.phase==='failed'?{tone:'failed',icon:'CloseCircle'}:op.phase==='cancelled'?{tone:'cancelled',icon:'Cancel'}:{tone:'processing',icon:'Clock'};
  return <section className="artifact-page artifact-operation" data-artifact-screen="operation" data-artifact-phase={op.phase} data-operation-kind={op.kind}>
    <ArtifactBack t={t} onClick={onBack}/>
    <div className="operation-receipt">
      <div className={'operation-seal is-'+seal.tone} aria-hidden="true"><UiIcon name={seal.icon}/></div>
      <div className="operation-heading"><h1 className="task-title" tabIndex="-1" aria-live="polite">{t(accepted?'artifactResult-'+op.kind:'artifactPhase-'+op.phase)}</h1><p className="operation-asset-name">{op.review.draft?.name||asset?.name}</p>{identity?.profile?.name&&<div className="operation-identity"><div><span>{t(accepted&&op.kind==='bind'?'artifactAssociatedTitle':'artifactOperatorIdentity')}</span><strong>{identity.profile.name}</strong></div><Identifier compact id={op.bapId} t={t} failCopy={failCopy}/></div>}</div>
      <div className="operation-meta" data-signature={op.signature} data-phase={op.phase}>
        {op.signature==='valid'&&<span className="operation-meta-item" data-complete={accepted}><UiIcon name={accepted?'Checkmark':'InfoCircle'}/><span>{t('artifactSignature')} · {t('artifactSignatureVerified')}</span><ContextHelp label={t('artifactSignatureHelp')}><p>{t('artifactSignatureScope')}</p></ContextHelp></span>}
        {op.kind==='transfer'&&op.spendSignature==='valid'&&<span className="operation-meta-item" data-complete={accepted}><UiIcon name={accepted?'Checkmark':'InfoCircle'}/><span>{t('artifactSpendSignature')} · {t('artifactSignatureVerified')}</span></span>}
        {accepted&&<span className="operation-meta-item" data-complete="true"><UiIcon name="Checkmark"/><span>{t('artifactNetwork')} · {t('artifactSubmitted')}</span><ContextHelp label={t('artifactConfirmationHelp')}><p>{t('artifactSubmissionMeaning')}</p></ContextHelp></span>}
      </div>
      {(op.issue||operations.message)&&<p className="field-error" role="alert">{t(op.issue||operations.message)}</p>}
      {op.phase==='unknown'&&<><p>{t('artifactUnknownBody')}</p><dl className="operation-recovery"><div><dt>{t('artifactOperationId')}</dt><dd><code>{op.id}</code></dd></div><div><dt>{t('artifactLastChecked')}</dt><dd>{artifactTime(op.createdAt,t)}</dd></div></dl></>}
      {['failed','cancelled'].includes(op.phase)&&<p>{t(op.kind==='create'?'artifactDraftKept':'artifactAssetKept')}</p>}
      {accepted&&['create','bind'].includes(op.kind)&&asset&&<div className="operation-outcome"><p className="operation-outcome-label">{t('artifactNumberStatus')}</p>{['assigned','stable'].includes(M.numberState(asset))?<NumberStatus asset={asset} t={t} compact/>:<p>{t('artifactAwaitNumber')}</p>}{op.kind==='bind'&&<p className="operation-outcome-note">{t('artifactAssociationComplete')}</p>}{op.kind==='create'&&<><Identifier id={op.bapId} label={t('artifactInitialOwnerBap')} copyLabel="artifactCopyFull" target="created-owner-bap" t={t} failCopy={failCopy}/><p className="operation-outcome-note">{t('artifactCreatedOwner')}</p></>}</div>}
      {accepted&&op.kind==='remove'&&<p>{t('artifactRemovalComplete')}</p>}
      {accepted&&op.kind==='transfer'&&<ArtifactTransferResult asset={transferAsset} t={t} onVerify={()=>onVerify(asset.id)}/>}
      <div className="action-row operation-actions">{op.phase==='unknown'?<Button variant="accent" className="operation-action" UNSAFE_style={actionStyle} onClick={()=>operations.query(op.id)}>{t('artifactQueryOperation')}</Button>:accepted&&op.kind==='create'&&canBind?<Button variant="accent" className="operation-action" UNSAFE_style={actionStyle} onClick={()=>onBind(op.assetId)}>{t('artifactContinueBinding')}</Button>:['failed','cancelled'].includes(op.phase)?<Button variant="accent" className="operation-action" UNSAFE_style={actionStyle} onClick={()=>onReview(op)}>{t('artifactReviewAgain')}</Button>:null}{asset&&<Button variant={accepted&&!(op.kind==='create'&&canBind)?'accent':'secondary'} className="operation-action" UNSAFE_style={actionStyle} onClick={()=>onOpen(asset.id)}>{t('artifactView')}</Button>}</div>
      <ChainRecord variant="disclosure" title={t(op.txid?'artifactTransactionDetails':'artifactOperationDetails')} status={{state:accepted?'accepted':op.phase==='unknown'?'unknown':op.phase==='failed'?'failed':'pending',label:t('artifactPhase-'+op.phase)}} primary={op.txid?{label:t('publishSampleTx'),value:op.txid,kind:'txid',copyLabel:t('copyTx')}:{label:t('artifactOperationId'),value:op.id,kind:'operationId',copyLabel:t('artifactCopyFull')}} evidence={[{label:t('artifactSignature'),status:op.signature==='valid'?{state:'valid',label:t('artifactSignatureVerified')}:{state:'unknown',label:t('artifactProof-unverified')}},{label:t('artifactNetwork'),status:accepted?{state:'accepted',label:t('artifactSubmitted')}:{state:'pending',label:t('artifactPhase-'+op.phase)}}]} proof={<><Identifier id={op.bapId} t={t} failCopy={failCopy}/>{!op.txid&&op.review.draft&&<p>{t('artifactDraftReference')}: {op.review.draft.name}</p>}</>} t={t} failCopy={failCopy} target="artifact-operation-record"/>
    </div>
    {op.phase==='authorize'&&<Modal title={t('artifactAuthorize')} context={t('walletAuthorization')} closeLabel={t('cancel')} onCancel={()=>operations.cancel(op.id)}><p>{t('artifactKind-'+op.kind)}</p><Identifier id={op.bapId} t={t} failCopy={failCopy} contextualHelp={<ContextHelp label={t('artifactSignatureHelp')}><p>{t('artifactSignatureScope')}</p></ContextHelp>}/>{op.kind==='transfer'&&<div className="artifact-signature-requirements"><span><UiIcon name="Checkmark"/>{t('artifactBapSignatureRequired')}</span><span><UiIcon name="Checkmark"/>{t('artifactSpendSignatureRequired')}</span></div>}<div className="action-row"><Button data-action="artifact-cancel" onClick={()=>operations.cancel(op.id)}>{t('cancel')}</Button><Button variant="accent" data-action="artifact-approve" onClick={()=>operations.approve(op.id)}>{t('approve')}</Button></div></Modal>}
  </section>;
}

Object.assign(window,{useArtifactOperations,ArtifactActionReview,ArtifactOperation});

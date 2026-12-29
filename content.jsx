const ContentWorkspace = React.forwardRef(function ContentWorkspace({active, identity, connected, published, resolving, locale, t, settings, setSettings, onConnect, onIdentity, failCopy, onAccountEvent}, ref) {
  const M = window.OwnwordContentModel;
  const snapshot = item => JSON.stringify({content:item.content,tags:item.tags||[]});
  const media = useMediaLibrary(identity?.bapId,settings);
  const [mediaMap,setMediaMap]=React.useState({});
  React.useEffect(()=>{let active=true;window.OwnwordMediaModel.resolveRecords(window.OwnwordMediaModel.records()).then(records=>{if(!active)return;setMediaMap(Object.fromEntries(records.filter(record=>record.src).map(record=>[record.txid,record.src])));}).catch(()=>{});return()=>{active=false;};},[media.data.items,media.journal.operations,identity?.bapId]);
  const [data, reactSetData] = React.useState(() => M.load());
  const dataRef = React.useRef(data);
  const setData = update => {const next = typeof update === 'function' ? update(dataRef.current) : update; dataRef.current = next; reactSetData(next);};
  const [route, setRoute] = React.useState(() => M.parseRoute(location.hash));
  const routeRef = React.useRef(route), identityRef = React.useRef(identity), lastHash = React.useRef(location.hash);
  routeRef.current = route; identityRef.current = identity;
  const saved = React.useRef(new Map(data.drafts.map(d => [d.id, snapshot(d)])));
  const [filter, setFilter] = React.useState('drafts');
  const [publishedTag, setPublishedTag] = React.useState('all');
  const [loading, setLoading] = React.useState(true);
  const [saveState, setSaveState] = React.useState(data.readFailure ? 'error' : 'saved');
  const [dialog, setDialog] = React.useState(null);
  const [review, setReview] = React.useState(null);
  const [reviewIssue, setReviewIssue] = React.useState('');
  const upload = React.useRef(null), pendingImport = React.useRef(false);
  const [fileError, setFileError] = React.useState('');
  const [message, setMessage] = React.useState('');
  const [mediaPicker, setMediaPicker] = React.useState(false);
  const writer = useContentWriter(() => {
    const loaded=M.load(); setData(loaded);
    saved.current=new Map(loaded.drafts.map(d=>[d.id,snapshot(d)]));
    setSaveState(loaded.readFailure ? 'error' : 'saved'); setReview(null);
  },'ownword-v020-content-writer',(active&&!!identity)||data.operations.some(op=>['signing','broadcasting'].includes(op.phase)));
  const publication=useContentPublication({dataRef,setData,identityRef,identity,settings,onAccountEvent,writer});
  const previousAuthor = React.useRef(identity?.bapId);
  const ready = !!identity && writer.state==='ready';
  const currentDraft = () => dataRef.current.drafts.find(d => d.id === routeRef.current.id && d.authorBapId === identityRef.current?.bapId);
  const dirty = item => item && saved.current.get(item.id) !== snapshot(item);
  function persist(author, drafts = dataRef.current.drafts) {
    try {
      if (!writer.canWrite.current || settings.storage === 'failure' || dataRef.current.readFailure) throw new Error('Draft storage unavailable');
      M.saveDrafts(localStorage, author, drafts);
      drafts.filter(d => d.authorBapId === author).forEach(d => saved.current.set(d.id, snapshot(d)));
      setSaveState('saved'); setMessage('');
      console.info('[Ownword content] drafts saved', {author}); return true;
    } catch {
      setSaveState('error'); console.warn('[Ownword content] draft save failed', {author}); return false;
    }
  }
  function requestLeave(action) {
    const item = currentDraft();
    if (dirty(item)) {setDialog({type:'leave', itemId:item.id, action}); return;}
    action();
  }
  function restoreStorage() {
    if (!writer.canWrite.current) return;
    const loaded=M.load(); if (loaded.readFailure) return;
    const item=currentDraft(), restored=M.recoverDrafts(loaded,dataRef.current.drafts,saved.current);
    saved.current=new Map(loaded.drafts.map(d=>[d.id,snapshot(d)])); setData(restored);
    const recovered=restored.drafts.filter(d=>!saved.current.has(d.id));
    setMessage(recovered.length ? 'draftRecoveredBody' : '');
    console.info('[Ownword content] storage recovered',{unsavedDrafts:recovered.length});
    const replacement=item && recovered.find(d=>d.recoveredFrom===item.id && d.authorBapId===item.authorBapId);
    if (replacement) {lastHash.current='#/write/'+encodeURIComponent(replacement.id);history.replaceState(null,'',lastHash.current);setRoute({page:'write',id:replacement.id});}
  }
  function go(page, id = '') {requestLeave(() => {if(['read','history'].includes(page))openPublicRoute(page,id);else location.hash = '/' + page + (id ? '/' + encodeURIComponent(id) : '');});}
  React.useImperativeHandle(ref, () => ({go, leave: requestLeave}));
  const hashHandler = React.useRef(null);
  hashHandler.current = event => {
      const incoming = location.hash;
      if (window.OwnwordHomepageModel?.publicRoute(incoming)) {
        if(dirty(currentDraft())){event?.stopImmediatePropagation();history.replaceState(history.state,'',lastHash.current||'#/content');requestLeave(()=>{history.pushState(null,'',incoming);window.dispatchEvent(new HashChangeEvent('hashchange'));});}
        return;
      }
      if (!/^#\/(content|write|review|publish|read|history)(\/|$)/.test(incoming)) return;
      const apply = () => {lastHash.current = incoming; setRoute(M.parseRoute(incoming));};
      if (dirty(currentDraft())) {
        history.replaceState(null, '', lastHash.current || '#/content');
        requestLeave(() => {history.pushState(null, '', incoming); apply();});
      } else apply();
  };
  React.useEffect(() => {
    const change = event => hashHandler.current(event);
    window.addEventListener('hashchange', change); return () => window.removeEventListener('hashchange', change);
  }, []);
  React.useEffect(() => {setLoading(true); const timer = setTimeout(() => setLoading(false), 350); return () => clearTimeout(timer);}, [identity?.bapId, settings.list, active]);
  React.useEffect(() => {
    if (active) {window.scrollTo({top:0, behavior:'instant'}); document.querySelector('[data-content-screen] h1')?.focus({preventScroll:true}); console.info('[Ownword content]', {page:route.page, identity:identity?.bapId || 'visitor'});}
    setFileError(''); setReviewIssue('');
  }, [route.page, route.id, active, identity?.bapId]);
  React.useEffect(() => {
    const author = identity?.bapId;
    if (previousAuthor.current && previousAuthor.current !== author) {
      setDialog(null); setReview(null); setPublishedTag('all');
      if (active && !['read','history'].includes(routeRef.current.page)) {lastHash.current = '#/content'; history.replaceState(null, '', '#/content'); setRoute({page:'content', id:''});}
    }
    previousAuthor.current = author;
  }, [identity?.bapId]);
  const current = data.drafts.find(d => d.id === route.id && d.authorBapId === identity?.bapId);
  React.useEffect(() => {
    if (!pendingImport.current || route.page!=='write' || !current) return;
    pendingImport.current=false;
    requestAnimationFrame(()=>upload.current?.click());
  }, [route.page,current?.id]);
  React.useEffect(() => {
    if (!current || !ready) return;
    if (!dirty(current)) {setSaveState(data.readFailure ? 'error' : 'saved'); return;}
    setSaveState('saving');
    const timer = setTimeout(() => persist(current.authorBapId), 800);
    return () => clearTimeout(timer);
  }, [current?.id, current?.content, current?.tags, settings.storage, identity?.bapId, ready, data.readFailure]);
  React.useEffect(() => {
    const block = event => {if (dataRef.current.drafts.some(d => dirty(d))) {event.preventDefault(); event.returnValue = '';}};
    window.addEventListener('beforeunload', block); return () => window.removeEventListener('beforeunload', block);
  }, []);
  function create() {
    if (!ready || settings.list==='failure' || data.readFailure) return;
    requestLeave(() => {const item = M.draft(identity.bapId); setData(d => ({...d, drafts:[item, ...d.drafts]})); persist(identity.bapId); location.hash = '/write/' + item.id;});
  }
  function createForImport() {
    if (!ready || settings.list==='failure' || data.readFailure) return;
    requestLeave(() => {const item = M.draft(identity.bapId); setData(d => ({...d, drafts:[item, ...d.drafts]})); persist(identity.bapId); pendingImport.current=true; location.hash = '/write/' + item.id;});
  }
  function insertMedia({record, url, kind}) {
    const label = record?.title || t('contentUntitled');
    const snippet = kind === 'image' ? `![${label}](${url})` : `[${label}](${url})`;
    const item = currentDraft();
    if (item) {
      const drafts = dataRef.current.drafts.map(draft => draft.id === item.id ? {...draft, content: draft.content + '\n\n' + snippet, updatedAt: new Date().toISOString()} : draft);
      setData(previous => ({...previous, drafts}));
      persist(item.authorBapId, drafts);
      setMessage('mediaInserted');
      go('write', item.id);
      return;
    }
    requestLeave(() => {
      const draft = M.draft(identity.bapId, snippet);
      const drafts = [draft, ...dataRef.current.drafts];
      setData(previous => ({...previous, drafts}));
      persist(identity.bapId, drafts);
      location.hash = '/write/' + draft.id;
      setMessage('mediaInserted');
    });
  }
  function edit(value) {
    if (!current || !writer.canWrite.current) return;
    setReview(null); setReviewIssue('');
    setData(d => ({...d, drafts:d.drafts.map(item => item.id === current.id ? {...item, content:value, updatedAt:new Date().toISOString()} : item)}));
  }
  function editTags(tags) {
    if (!current || !writer.canWrite.current) return;
    const normalized=M.normalizeTags(tags);
    setReview(null); setReviewIssue('');
    setData(d => ({...d, drafts:d.drafts.map(item => item.id === current.id ? {...item, tags:normalized, updatedAt:new Date().toISOString()} : item)}));
  }
  function createRevision(record) {
    if (!identityRef.current || !writer.canWrite.current) return;
    try {
      const item=M.revisionDraft(dataRef.current.records,dataRef.current.drafts,record,identityRef.current.bapId);
      if (!dataRef.current.drafts.some(d=>d.id===item.id)) {setData(d=>({...d,drafts:[item,...d.drafts]}));persist(item.authorBapId);}
      go('write',item.id);
    } catch {setMessage('reviewOutdated');}
  }
  const editorFeedback=React.useRef(null);
  const focusEditorFeedback=()=>requestAnimationFrame(()=>{editorFeedback.current?.focus();editorFeedback.current?.scrollIntoView({block:'nearest'});});
  function checkPublication() {
    const item=currentDraft(), issue=M.reviewError(item,dataRef.current.records); setReviewIssue(issue);
    console.info('[Ownword review]',{draft:item?.id,author:item?.authorBapId,bytes:item ? new TextEncoder().encode(item.content).length : 0,issue});
    if (issue) {focusEditorFeedback();return;}
    if (!item || !identityRef.current) return;
    if (!persist(item.authorBapId)) {focusEditorFeedback();return;}
    setReview({draftId:item.id,baseContentId:item.baseContentId,content:item.content,tags:M.normalizeTags(item.tags),authorBapId:item.authorBapId,author:{...identityRef.current.profile}});
    go('review',item.id);
  }
  const reviewValid = review && current && review.draftId===current.id && review.authorBapId===identity?.bapId && review.content===current.content && JSON.stringify(review.tags)===JSON.stringify(M.normalizeTags(current.tags)) && !M.reviewError(current,data.records);
  async function importFile(event) {
    const file=event.target.files[0], item=currentDraft(); event.target.value='';
    if (!file || !item) return;
    console.info('[Ownword import] reading',{name:file.name,bytes:file.size,draft:item.id});
    try {
      const source=M.decodeMarkdown(await file.arrayBuffer(),file.name);
      if (currentDraft()?.id !== item.id || identityRef.current?.bapId !== item.authorBapId) {console.info('[Ownword import] context changed');return;}
      console.info('[Ownword import] decoded',{draft:item.id,characters:source.length});
      setFileError('');
      requestLeave(() => {if (currentDraft()?.content) setDialog({type:'replace',source,itemId:item.id}); else edit(source);});
    } catch(error) {console.warn('[Ownword import] rejected',error.message);setFileError(['importType','importSize','importEncoding'].includes(error.message) ? error.message : 'importReadError');focusEditorFeedback();}
  }
  function exportFile(item) {
    const url=URL.createObjectURL(new Blob([item.content],{type:'text/markdown;charset=utf-8'}));
    const link=document.createElement('a'); link.href=url; link.download=(M.title(item.content) || 'untitled').replace(/[\\/:*?"<>|]/g,'-').slice(0,80)+'.md'; link.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function saveAndLeave() {
    const item = dataRef.current.drafts.find(d => d.id === dialog.itemId);
    if (item && persist(item.authorBapId)) {const action = dialog.action; setDialog(null); action();}
  }
  function discardAndLeave() {
    const item = dataRef.current.drafts.find(d => d.id === dialog.itemId);
    if (item) setData(d => ({...d, drafts:saved.current.has(item.id) ? d.drafts.map(x => x.id === item.id ? {...x, ...JSON.parse(saved.current.get(x.id))} : x) : d.drafts.filter(x => x.id !== item.id)}));
    const action = dialog.action; setDialog(null); action();
  }
  function deleteDraft() {
    const item = data.drafts.find(d => d.id === dialog.itemId && d.authorBapId === identity?.bapId);
    if (!item) {setDialog(null); return;}
    const drafts = data.drafts.filter(d => d.id !== item.id);
    if (!persist(item.authorBapId, drafts)) {setMessage('draftDeleteFailed'); return;}
    saved.current.delete(item.id); setData(d => ({...d, drafts})); setDialog(null); setMessage('draftDeleted');
    setTimeout(() => document.querySelector('[data-content-screen] h1')?.focus(), 0);
  }
  const operation=data.operations.find(op=>op.draftId===route.id && op.authorBapId===identity?.bapId);
  const record = data.records.find(r => r.id === route.id);
  const date = value => new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {month:'short', day:'numeric'}).format(new Date(value));
  const itemTitle = item => M.title(item.content) || t('contentUntitled');
  const saveIndicator = <span className={'draft-save-state ' + saveState} role="status" data-save-state={saveState}>{t('draft-' + saveState)}</span>;
  function renderScreen() {
    if (!identity && !['read','history'].includes(route.page)) return <section className="content-gate" data-content-screen="gate"><h1 className="task-title" tabIndex="-1">{t('contentGateTitle')}</h1><p>{t(connected?(published?'contentGateIncomplete':'contentGateUnpublished'):'contentGateBody')}</p><div className="action-row"><Button variant="accent" data-action="content-connect" disabled={resolving} onClick={connected?onIdentity:onConnect}>{t(resolving?'resolving':connected?(published?'contentCompleteProfile':'contentSetupIdentity'):'connect')}</Button><Button variant="quiet" onClick={() => go('read','first-words')}>{t('contentReadSample')}</Button></div></section>;
    if (!ready && !['read','history'].includes(route.page)) return <section className="content-gate" data-content-screen="writer-gate" data-writer-state={writer.state}><h1 className="task-title" tabIndex="-1">{t('writerTitle-'+writer.state)}</h1><p role="status">{t('writerBody-'+writer.state)}</p><div className="action-row">{writer.state!=='checking' && <Button variant="accent" data-action="writer-retry" onClick={writer.retry}>{t('retry')}</Button>}<Button variant="quiet" onClick={()=>go('read','first-words')}>{t('contentReadSample')}</Button></div></section>;
    if (route.page==='publish' || (['write','review'].includes(route.page) && (M.unresolved(operation) || operation?.phase==='published'))) return <ContentPublication operation={operation && {...operation,confirmation:data.records.find(r=>r.id===operation.recordId)?.confirmation}} t={t} locale={locale} failCopy={failCopy} onApprove={publication.approve} onCancel={id=>{publication.cancel(id);setReview(null);setMessage('publishCancelled');go('write',route.id);}} onQuery={publication.query} onEdit={()=>{setReview(null);go(current ? 'write' : 'content',current?.id);}} onRead={id=>go('read',id)} onBack={()=>go('content')} />;
    if (route.page === 'write') return <section data-content-screen="write"><BackButton data-action="content-back" onClick={() => go('content')}>{t('contentBack')}</BackButton>{current ? <>{message && <p className="draft-message" role="status">{t(message)}</p>}<ContentEditor feedbackRef={editorFeedback} feedback={<>{reviewIssue && <p className="field-error" role="alert" data-review-error={reviewIssue}>{t(reviewIssue)}</p>}{fileError && <p role="alert" className="field-error">{t(fileError)}</p>}{saveState === 'error' && <div className="draft-error" role="alert"><p>{t('draftSaveFailedBody')}</p><Button onClick={() => data.readFailure ? restoreStorage() : persist(current.authorBapId)}>{t('retry')}</Button></div>}</>} draft={current} t={t} h={key=>t(key)} locale={locale} onChange={edit} onTagsChange={editTags} tagsSuggestions={data.records.filter(record=>record.authorBapId===identity.bapId&&M.versions(data.records,record)[0]?.id===record.id).flatMap(record=>record.tags||[])} mediaMap={mediaMap} savedState={saveIndicator} fileActions={<><S2.MenuItem id="import" data-action="markdown-import" onAction={()=>upload.current.click()}>{t("markdownImport")}</S2.MenuItem><S2.MenuItem id="export" data-action="markdown-export" onAction={()=>exportFile(current)}>{t("markdownExport")}</S2.MenuItem><S2.MenuItem id="insert-media" data-action="content-insert-media" onAction={()=>setMediaPicker(true)}>{t('mediaInsert')}</S2.MenuItem></>} actions={<Button variant="accent" data-action="content-review" onClick={checkPublication}>{t("contentReview")}</Button>} /><input type="file" accept=".md" hidden ref={upload} data-action="markdown-file" onChange={importFile} />{mediaPicker&&<MediaPickerDialog actor={identity.bapId} h={key=>t(key)} t={t} locale={locale} onClose={()=>setMediaPicker(false)} onSelect={selection=>{insertMedia(selection);setMediaPicker(false);}}/>}</> : <h1 className="task-title" tabIndex="-1">{t('contentMissing')}</h1>}</section>;
    if (route.page === 'review') return <section className="content-review" data-content-screen="review"><BackButton className="review-top-back" data-action="review-edit-top" onClick={()=>go(current ? 'write' : 'content',current?.id)}>{t('reviewEdit')}</BackButton><div className="page-heading"><h1 className="task-title" tabIndex="-1">{t('contentReview')}</h1><p>{t(reviewValid ? 'reviewIntro' : 'reviewExpired')}</p></div>{reviewValid ? <><div className="review-author"><IdentityAvatar profile={review.author} size="md"/><div><span className="eyebrow">{t('contentWritingAs')}</span><strong>{review.author.name}</strong></div></div><Identifier compact id={review.authorBapId} t={t} failCopy={failCopy} />{!!review.tags?.length&&<div className="review-tags"><TagChips tags={review.tags} h={key=>t(key)} t={t} locale={locale}/></div>}<article className="review-paper"><MarkdownBody source={review.content} t={t} media mediaMap={mediaMap}/></article><p className="hint">{t('artifactIdentitySignature')}</p><aside className="publish-impact"><strong>{t('reviewImpactTitle')}</strong><p>{t('reviewImpact')}</p></aside><div className="review-footer"><BackButton data-action="review-edit" onClick={()=>go(current ? 'write' : 'content',current?.id)}>{t('reviewEdit')}</BackButton><Button variant="accent" data-action="content-publish" onClick={()=>{if(reviewValid){publication.start(review);go('publish',current.id);}}}>{t('contentSignPublish')}</Button></div></> : <Button data-action="review-edit" onClick={()=>go(current ? 'write' : 'content',current?.id)}>{t('reviewEdit')}</Button>}</section>;
    if (route.page === 'read') return <ContentReader record={record} t={t} h={key=>t(key)} locale={locale} identity={ready ? identity : null} go={go} onExport={exportFile} failCopy={failCopy} settings={settings} operations={data.operations} records={data.records} drafts={data.drafts} onRevision={createRevision} allowMedia mediaMap={mediaMap} onTag={tag=>{location.hash='/tag/'+encodeURIComponent(tag);}} />;
    if (route.page==='history') return <ContentHistory record={record} records={data.records} go={go} t={t} locale={locale} failCopy={failCopy} />;
    if (route.page==='media') return <MediaLibrary key={identity.bapId} actor={identity.bapId} h={key=>t(key)} t={t} locale={locale} identity={identity} connected={connected} onConnect={onConnect} onIdentity={onIdentity} failCopy={failCopy} settings={settings} setSettings={setSettings} onAccountEvent={onAccountEvent} selectedId={route.id} standalone/>;
    const latestRecords=data.records.filter(r=>M.versions(data.records,r)[0]?.id===r.id);
    const loadFailed=data.readFailure || settings.list==='failure';
    const mediaLoadFailed=loadFailed || media.data.readFailure || settings.media==='failure';
    const publishedTags = [...new Set(latestRecords.filter(record=>record.authorBapId===identity.bapId).flatMap(record => M.normalizeTags(record.tags)))];
    const visible={drafts:data.drafts,records:latestRecords,media:media.data.items};
    const tabCounts={drafts:settings.list==='empty'?0:visible.drafts.filter(item=>item.authorBapId===identity.bapId).length,records:settings.list==='empty'?0:visible.records.filter(item=>item.authorBapId===identity.bapId).length,media:settings.media==='empty'?0:visible.media.filter(item=>item.status==='published' && item.authorBapId===identity.bapId).length};
    const tabLabel=key=>{const base=key==='drafts'?t('contentDrafts'):key==='records'?t('contentPublished'):t('mediaTab');const failed=key==='media'?mediaLoadFailed:loadFailed;return base+(failed?' —':' '+tabCounts[key]);};
    const items = settings.list === 'empty' ? [] : visible[filter].filter(item => item.authorBapId === identity.bapId && (filter !== 'records' || publishedTag === 'all' || M.normalizeTags(item.tags).some(tag => tag.toLocaleLowerCase() === publishedTag.toLocaleLowerCase()))).sort((a,b) => (b.updatedAt || b.publishedAt).localeCompare(a.updatedAt || a.publishedAt));
    return <section className="content-workspace" data-content-screen="content">
      <div className="content-heading"><div><h1 className="task-title" tabIndex="-1">{t('myContent')}</h1>{filter!=='media'&&<p>{t('contentIntro')}</p>}</div>{filter!=='media'&&<Button variant="accent" data-action="content-new" disabled={loadFailed} onClick={create}>{t('contentNew')}</Button>}</div>
      <div className="content-author"><IdentityHomeLink bapId={identity.bapId} profile={identity.profile} size="md" className="content-author-avatar" label={t('readerViewAuthor')+' · '+identity.profile.name}><IdentityAvatar profile={identity.profile} size="md"/></IdentityHomeLink><div>{filter!=='media'&&<span>{t('contentWritingAs')}</span>}<strong>{identity.profile.name}</strong></div><Identifier compact id={identity.bapId} t={t} failCopy={failCopy}/>{filter!=='media'&&<p className="content-local-note">{t('contentLocalNote')}</p>}</div>
      {message && <p className="draft-message" role="status">{t(message)}</p>}
      <SectionTabs className="content-tabs" label={t('contentFilter')} value={filter} onChange={setFilter} actions={filter === 'records' ? <div className="content-published-filter"><span className="content-published-filter-label">{t('contentTagFilter')}</span><S2.Picker aria-label={t('contentTagFilter')} selectedKey={publishedTag} onSelectionChange={setPublishedTag} data-action="content-tag-filter"><S2.PickerItem id="all">{t('contentAllTags')}</S2.PickerItem>{publishedTags.map(tag => <S2.PickerItem key={tag} id={tag}>#{tag}</S2.PickerItem>)}</S2.Picker></div> : null} items={['drafts','records','media'].map(key=>({id:key,action:'filter-'+key,label:tabLabel(key)}))}>
      {filter==='media' ? <MediaLibrary actor={identity.bapId} h={key=>t(key)} t={t} locale={locale} identity={identity} connected={connected} onConnect={onConnect} onIdentity={onIdentity} failCopy={failCopy} settings={settings} setSettings={setSettings} onAccountEvent={onAccountEvent}/> : data.readFailure ? <div className="content-empty" role="alert"><h2>{t('draftReadFailed')}</h2><Button data-action="storage-retry" onClick={restoreStorage}>{t('retry')}</Button></div> : loading ? <div className="content-empty" role="status"><LoadingMark small /><p>{t('contentLoading')}</p></div> : settings.list === 'failure' ? <div className="content-empty" role="alert"><h2>{t('contentLoadFailed')}</h2><p>{t('contentLoadFailedBody')}</p><Button onClick={() => setSettings(s=>({...s,list:'normal'}))}>{t('retry')}</Button></div> : !items.length ? <div className="content-empty"><div className="content-empty-rule" aria-hidden="true"></div><h2>{t(filter === 'drafts' ? 'contentEmptyDrafts' : 'contentEmptyPublished')}</h2><p>{t(filter === 'drafts' ? 'contentEmptyDraftsBody' : 'contentEmptyPublishedBody')}</p><div className="content-empty-actions"><Button variant={filter==='drafts'?'accent':'secondary'} onClick={create}>{t('contentNew')}</Button>{filter==='drafts'&&<Button data-action="content-import" onClick={createForImport}>{t('markdownImport')}</Button>}</div></div> : <ul className="content-list">{items.map(item => <li key={item.id}>
        <ContentRowLink href={"#/"+(filter==='drafts'?'write':'read')+'/'+item.id} className="s2d-button s2d-button-quiet content-row" data-content-id={item.id} onClick={() => go(filter === 'drafts' ? 'write' : 'read',item.id)}><span className="content-row-main"><span className="content-row-title">{itemTitle(item)}</span><span className="content-summary">{M.summary(item.content) || t('contentStartWriting')}</span></span><span className="content-row-side"><span className="content-row-meta"><span>{t(filter === 'drafts' ? (item.recoveredFrom ? 'draftRecovered' : 'contentDraft') : 'contentPublishedOne')}</span><time dateTime={item.updatedAt || item.publishedAt}>{date(item.updatedAt || item.publishedAt)}</time></span></span></ContentRowLink>
        <div className="content-row-options"><Button iconOnly variant="quiet" className="content-row-open" data-action="content-row-open" aria-label={(filter === 'drafts' ? t('contentContinue') : t('contentRead'))+' · '+itemTitle(item)} onClick={() => go(filter === 'drafts' ? 'write' : 'read',item.id)}><UiIcon name={filter === 'drafts' ? 'Edit' : 'ChevronRight'}/></Button>{filter === 'drafts' && <S2.ActionMenu aria-label={t('draftManage')+' · '+itemTitle(item)} data-draft-options={item.id}><S2.MenuItem id="delete" isDestructive data-action="draft-delete" onAction={()=>{setMessage('');setDialog({type:'delete',itemId:item.id});}}>{t('draftDelete')}</S2.MenuItem></S2.ActionMenu>}</div>
      </li>)}</ul>}
      </SectionTabs>
    </section>;
  }
  if (!active) return null;
  return <>{renderScreen()}{dialog?.type==='replace' ? <Modal title={t('importReplaceTitle')} titleKey="import-replace" closeLabel={t('close')} onCancel={()=>setDialog(null)}><p>{t('importReplaceBody')}</p><div className="action-row"><Button data-action="import-cancel" onClick={()=>setDialog(null)}>{t('cancel')}</Button><Button variant="accent" data-action="import-confirm" onClick={()=>{if(currentDraft()?.id===dialog.itemId) edit(dialog.source);setDialog(null);}}>{t('importReplace')}</Button></div></Modal> : dialog && <Modal title={t(dialog.type==='delete' ? 'draftDeleteTitle' : 'draftLeaveTitle')} titleKey={dialog.type==='delete' ? 'draft-delete' : 'draft-leave'} closeLabel={t('close')} onCancel={()=>setDialog(null)}>
    <p>{t(dialog.type==='delete' ? 'draftDeleteBody' : 'draftLeaveBody')}</p>
    {dialog.type==='delete' && <strong className="draft-dialog-title">{itemTitle(data.drafts.find(d=>d.id===dialog.itemId) || {content:''})}</strong>}
    {saveState==='error' && <p className="field-error" role="alert">{t('draftSaveFailedBody')}</p>}
    <div className="action-row"><Button data-action="draft-stay" onClick={()=>setDialog(null)}>{t(dialog.type==='delete' ? 'cancel' : 'keepEditing')}</Button>{dialog.type==='delete' ? <Button variant="negative" data-action="draft-confirm-delete" onClick={deleteDraft}>{t('draftDelete')}</Button> : <><Button variant="accent" data-action="draft-save-leave" onClick={saveAndLeave}>{t('draftSaveLeave')}</Button><Button variant="quiet" data-action="draft-discard-leave" onClick={discardAndLeave}>{t('draftDiscardLeave')}</Button></>}</div>
  </Modal>}</>;
});
function useContentWriter(onAcquired,lockName='ownword-v020-content-writer',enabled=true) {
  const [state,setState]=React.useState('checking'),[attempt,retry]=React.useReducer(n=>n+1,0);
  const canWrite=React.useRef(false),acquired=React.useRef(onAcquired);acquired.current=onAcquired;
  React.useEffect(()=>{
    let disposed=false,release;const controller=new AbortController();canWrite.current=false;
    if(!enabled){setState('idle');return;}
    setState('checking');
    if(!navigator.locks){setState('unavailable');return;}
    const hold=()=>{if(disposed)return;acquired.current();canWrite.current=true;setState('ready');console.info('[Ownword writer] acquired',lockName);return new Promise(resolve=>{release=resolve;});};
    navigator.locks.request(lockName,{ifAvailable:true},lock=>{
      if(disposed)return;
      if(lock)return hold();
      setState('busy');
      // Queue safely; never steal a lock from another editor. Re-read on acquisition.
      return navigator.locks.request(lockName,{signal:controller.signal},hold);
    }).catch(error=>{if(!disposed&&error.name!=='AbortError'){canWrite.current=false;setState('unavailable');}});
    return()=>{disposed=true;canWrite.current=false;controller.abort();release?.();console.info('[Ownword writer] released',lockName);};
  },[attempt,lockName,enabled]);
  return {state,canWrite,retry};
}

function ContentSettings({settings,setSettings,t}) {return <fieldset className="content-settings"><legend>{t('contentScenarios')}</legend><label>{t('contentListScenario')}<select data-scenario="content-list" value={settings.list} onChange={e=>setSettings(s=>({...s,list:e.target.value}))}>{['normal','empty','failure'].map(value=><option value={value} key={value}>{t('contentScenario-'+value)}</option>)}</select></label><label>{t('draftStorageScenario')}<select data-scenario="content-storage" value={settings.storage} onChange={e=>setSettings(s=>({...s,storage:e.target.value}))}><option value="normal">{t('contentScenario-normal')}</option><option value="failure">{t('draftStorageFailure')}</option></select></label>{[['media',['normal','empty','failure']],['mediaStorage',['normal','failure']],['mediaIndex',['normal','delayed']],['publish',['success','sign-failed','broadcast-failed','unknown','server-failed']],['query',['accepted','unknown','not-received']],['confirmation',['pending','confirmed']],['account',['none','authorize-switch','authorize-disconnect','broadcasting-switch','broadcasting-disconnect']],['proof',['record','valid','unverified','failed']],['tagProof',['record','valid','unverified','failed']],['proofConfirmation',['record','pending','confirmed']]].map(([key,values])=><label key={key}>{t('scenario-'+key)}<select data-scenario={'content-'+key} value={settings[key] || (key === 'tagProof' ? 'record' : '')} onChange={e=>setSettings(s=>({...s,[key]:e.target.value}))}>{values.map(value=><option key={value} value={value}>{t(value==='server-failed'?'scenarioServerFailed':({'authorize-switch':'switch-confirm','authorize-disconnect':'disconnect-confirm'})[value] || 'scenario-'+value)}</option>)}</select></label>)}</fieldset>;}
Object.assign(window,{ContentWorkspace,ContentSettings,useContentWriter});

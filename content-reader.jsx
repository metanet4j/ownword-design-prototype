function ContentReader({record,t,h,locale,identity,go,onExport,onHome,failCopy,records,drafts,onRevision,settings,operations,onAuthor,onBack,shareUrl,allowMedia=false,proofOverride,backLabel,shareMode=false,afterByline,afterArticle,mediaMap,onTag}) {
  const link=shareUrl||location.origin+location.pathname+(record?.txid?'#/share/':'#/read/')+encodeURIComponent(record?.txid||record?.id||'');
  const {shared,share,copy,feedback}=useShareUrl(link,failCopy);
  const paper=React.useRef(null), toc=useReaderContents(paper,record);
  if (!record) return <section className="content-missing" data-content-screen="read"><p className="eyebrow">{t('readerPublic')}</p><h1 className="task-title" tabIndex="-1">{t('readerMissing')}</h1><p>{t('readerMissingBody')}</p><Button data-action="reader-sample" onClick={()=>go('read','first-words')}>{t('contentReadSample')}</Button></section>;
  const history=OwnwordContentModel.versions(records,record), latest=history[0];
  const revision=drafts.find(d=>d.baseContentId===record.id && d.authorBapId===identity?.bapId);
  const heading=OwnwordContentModel.title(record.content);
  const titleLang=contentScriptLang(heading || record.title || '');
  const bodyLang=contentUsesCharacters(record.content) ? 'zh-CN' : 'en';
  const showVersionBar=!shareMode && ((toc.wide || !toc.items.length) || latest.id!==record.id || identity?.bapId===record.authorBapId);
  const time=contentPublishedTime(record.publishedAt,locale);
  const tocToggle=<Button variant="quiet" className="s2d-button s2d-button-quiet reader-toc-toggle" data-action="reader-toc-toggle" aria-label={t('readerContents')} title={t('readerContents')} UNSAFE_style={{width:'100%',justifyContent:'space-between'}} aria-expanded={toc.expanded} aria-controls="reader-toc-items" onClick={()=>toc.setExpanded(!toc.expanded)}>{t('readerContents')}<span className="reader-toc-expand">{t(toc.expanded ? 'readerTocCollapse' : 'readerTocExpand')}</span></Button>;
  const tocItems=<ol id="reader-toc-items" hidden={!toc.wide && !toc.expanded}>{toc.items.map(item=><li key={item.id} style={{paddingInlineStart:(item.depth-toc.minDepth)*12}}><a className="reader-toc-item" href={'#'+item.id} data-toc-target={item.id} aria-current={toc.current===item.id ? 'location' : undefined} onClick={event=>{event.preventDefault();toc.jump(item);}}>{item.text}</a></li>)}</ol>;
  return <section className={'content-reader'+(toc.items.length ? ' has-toc' : '')+(shareMode?' content-share':'')} data-content-screen="read" data-record-id={record.id}>
    <div className="reader-toolbar">{shareMode?<Button variant="quiet" className="reader-home" data-action="reader-home" onClick={onHome}><BrandMark/><span>ownword</span></Button>:<BackButton data-action="reader-back" onClick={onBack||(()=>returnFromPublic(()=>{if(identity)go('content');else location.hash='/find';}))}>{t(publicBackLabel(backLabel||(identity?'contentBack':'backFind')))}</BackButton>}<div className="reader-toolbar-actions"><ShareButton styles={mobileIconWidth} data-action="reader-share" onCopy={copy} onShare={share} shared={shared} feedback={feedback} label={t('share')} t={t}/>{!shareMode&&<Button styles={mobileIconWidth} iconOnly variant="quiet" data-action="reader-export" aria-label={t('markdownExport')} onClick={()=>onExport(record)}><UiIcon name="Download"/></Button>}</div></div>
    <div className="reader-copy-feedback"><p role="status" className="reader-feedback" data-reader-copy={feedback}>{shared?t('linkShared'):feedback?t(feedback==='copied'?'linkCopied':'copyManually'):''}</p>{feedback==='copyFailed'&&<code aria-label={t('readerCopyLink')}>{link}</code>}</div>
    <h1 className="reader-title" tabIndex="-1" lang={titleLang}>{heading || t('contentUntitled')}</h1>
    <div className="reader-byline"><IdentityHomeLink bapId={record.authorBapId} profile={record.author} size="md" className="reader-author-link" data-action="reader-author" label={t('readerViewAuthor')+' · '+record.author.name} onActivate={onAuthor}><IdentityAvatar profile={record.author} size="md"/><strong>{record.author.name}</strong></IdentityHomeLink><div className="reader-meta"><time dateTime={record.publishedAt}>{time}</time>{!shareMode&&!!toc.items.length && !toc.wide && <Button variant="quiet" className="reader-history-link" data-action="reader-history" onClick={()=>go("history",record.id)}>{t('versionHistory')} · {history.length}</Button>}</div></div>
    {!!record.tags?.length&&<div className="reader-tags"><TagChips tags={record.tags} onSelect={onTag} h={h||t} t={t} locale={locale}/></div>}
    {!!toc.items.length && !toc.wide && <nav className="reader-toc reader-toc-mobile reader-mobile-toc" ref={toc.nav} aria-label={t('readerContents')}>{tocToggle}{tocItems}</nav>}
    {afterByline}
    {showVersionBar && <div className="reader-version-bar">{(toc.wide || !toc.items.length)&&<Button variant="quiet" className="reader-version-history" data-action="reader-history" onClick={()=>go("history",record.id)}>{t('versionHistory')} · {history.length}</Button>}{latest.id!==record.id ? <><span>{t("versionHistorical")}</span><Button data-action="reader-latest" onClick={()=>go("read",latest.id)}>{t("versionLatest")}</Button></> : identity?.bapId===record.authorBapId && <Button data-action="reader-revise" onClick={()=>onRevision(record)}>{t(revision ? "revisionContinue" : "revisionCreate")}</Button>}</div>}
    <div className="reader-layout">
      {!!toc.items.length && toc.wide && <nav className="reader-toc reader-toc-desktop" ref={toc.nav} style={{top:toc.top}} aria-label={t('readerContents')}><h2>{t('readerContents')}</h2>{tocItems}</nav>}
      <article className="reader-paper" ref={paper} lang={bodyLang}><MarkdownBody source={record.content} t={t} media={allowMedia} mediaMap={mediaMap} dropTitle={!!heading}/></article>
    </div>
    <ContentProof key={record.id} record={record} settings={settings} operations={operations} t={t} failCopy={failCopy} proofOverride={proofOverride}/>
    {afterArticle}
  </section>;
}
function useReaderContents(paper,record) {
  const [items,setItems]=React.useState([]), [current,setCurrent]=React.useState(''), [expanded,setExpanded]=React.useState(false);
  const [wide,setWide]=React.useState(()=>matchMedia('(min-width:1200px)').matches), [top,setTop]=React.useState(112);
  const nav=React.useRef(null);
  React.useEffect(()=>{const query=matchMedia('(min-width:1200px)');const change=()=>setWide(query.matches);query.addEventListener('change',change);return ()=>query.removeEventListener('change',change);},[]);
  React.useEffect(()=>{
    // 从实际渲染的标题取目录，避免代码块、原始 HTML 和格式标记被误当作标题。
    let next=[];
    function collect() {
      const nodes=[...(paper.current?.querySelectorAll('.markdown-body h1, .markdown-body h2, .markdown-body h3, .markdown-body h4, .markdown-body h5, .markdown-body h6') || [])].filter((node,index)=>!(index===0 && node.tagName==='H1') && node.textContent.trim());
      next=nodes.map((node,index)=>{node.id='reader-heading-'+(index+1);node.tabIndex=-1;return {node,id:node.id,text:node.textContent.trim(),depth:Number(node.tagName[1])};});
      setItems(next);setExpanded(false);update();
    }
    let frame;
    function update() {
      const headerBottom=Math.max(0,document.querySelector('.topbar')?.getBoundingClientRect().bottom || 0);
      const toolbarBottom=wide ? headerBottom : document.querySelector('.reader-toolbar')?.getBoundingClientRect().bottom || headerBottom;
      setTop(headerBottom+(wide ? 12 : 0));
      const boundary=Math.max(headerBottom,toolbarBottom)+(wide ? 24 : 12);
      let selected=next[0];
      for (const item of next) {if(item.node.getBoundingClientRect().top>boundary+4)break;selected=item;}
      setCurrent(selected?.id || '');
    }
    const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
    collect();
    const observer=new MutationObserver(collect);
    if(paper.current)observer.observe(paper.current,{childList:true,subtree:true});
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};
  },[record?.id,record?.content,wide]);
  function jump(item) {
    setExpanded(false);setCurrent(item.id);
    requestAnimationFrame(()=>{
      const headerBottom=document.querySelector('.topbar')?.getBoundingClientRect().bottom || 0;
      const toolbarBottom=wide ? headerBottom : document.querySelector('.reader-toolbar')?.getBoundingClientRect().bottom || headerBottom;
      const offset=Math.max(headerBottom,toolbarBottom)+(wide ? 24 : 12);
      item.node.focus({preventScroll:true});
      window.scrollTo({top:window.scrollY+item.node.getBoundingClientRect().top-offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    });
  }
  return {items,current,expanded,setExpanded,wide,top,nav,jump,minDepth:items.length ? Math.min(...items.map(x=>x.depth)) : 1};
}
function contentPublishedTime(value,locale) {
  return new Intl.DateTimeFormat(locale==='zh'?'zh-CN':'en-US',{year:'numeric',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(value));
}
function ContentHistory({record,records,go,t,locale,failCopy}) {
  if (!record) return <ContentReader record={null} t={t} go={go} />;
  const items=OwnwordContentModel.versions(records,record);
  const publicRoute=OwnwordHomepageModel?.publicRoute(location.hash);
  const hrefFor=item=>publicRoute ? '#/content/'+encodeURIComponent(item.txid) : '#/read/'+encodeURIComponent(item.id);
  return <section className="content-history" data-content-screen="history"><BackButton onClick={()=>returnFromPublic(()=>go('read',record.id))}>{t('historyBack')}</BackButton><div className="page-heading"><p className="eyebrow">{OwnwordContentModel.title(record.content) || t('contentUntitled')}</p><h1 className="task-title" tabIndex="-1">{t('versionHistory')}</h1><p>{t('versionHistoryBody')}</p></div><ol className="version-list">{items.map((item,index)=>{const title=OwnwordContentModel.title(item.content) || t('contentUntitled');const summary=contentChangeSummary(item,items[index+1],t,locale);return <li key={item.id}><div className="version-item-main"><div className="version-item-head"><div className="version-item-title"><span className="eyebrow">{t('readerVersion')} {item.revisionNo} {t('readerVersionOf')} {items.length}{index===0 ? <span className="version-status"><UiIcon name="Checkmark"/>{t('versionCurrent')}</span> : null}</span><h2 lang={contentScriptLang(title)}><ContentRowLink className="version-title-link" data-version-link={item.id} href={hrefFor(item)} onClick={()=>go('read',item.id)}><span>{title}</span></ContentRowLink></h2></div><Button data-version-id={item.id} onClick={()=>go('read',item.id)}>{t('contentRead')}</Button></div>{summary && <p className="version-change-summary">{summary}</p>}<time dateTime={item.publishedAt}>{contentPublishedTime(item.publishedAt,locale)}</time><VersionRecord txid={item.txid} t={t} failCopy={failCopy}/></div></li>;})}</ol></section>;
}
function formatTxId(value) {return String(value||'').replace(/(.{8})/g,'$1 ').trim();}
function VersionRecord({txid,t,failCopy}) {
  const grouped=formatTxId(txid);
  return <ChainRecord variant="disclosure" title={t('versionRecord')} primary={{label:t('publishSampleTx'),value:txid,displayValue:grouped,kind:'txid',copyLabel:t('copyTx')}} t={t} failCopy={failCopy} target="version-tx"/>;
}
function contentChangeSummary(current,previous,t,locale) {
  if (!previous) return t('versionFirstPublished');
  const currentStats=contentStats(current.content), previousStats=contentStats(previous.content);
  const useChars=contentUsesCharacters(current.content);
  const parts=[], wordDiff=useChars ? currentStats.chars-previousStats.chars : currentStats.words-previousStats.words, imageDiff=currentStats.images-previousStats.images;
  if (wordDiff) {
    const count=Math.abs(wordDiff);
    parts.push((wordDiff>0?'+':'')+wordDiff.toLocaleString(locale==='zh'?'zh-CN':'en-US')+' '+versionUnitLabel(t,count,useChars?'chars':'words',locale));
  }
  if (imageDiff) parts.push((imageDiff>0?'+':'')+imageDiff.toLocaleString(locale==='zh'?'zh-CN':'en-US')+' '+t(Math.abs(imageDiff)===1?'versionImage':'versionImages'));
  const currentTitle=OwnwordContentModel.title(current.content), previousTitle=OwnwordContentModel.title(previous.content);
  if (currentTitle!==previousTitle) parts.push(t(currentTitle&&!previousTitle?'versionTitleAdded':'versionTitleChanged'));
  return parts.join(' · ');
}
function contentTextParts(content) {
  const source=String(content||'').replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g,' ').replace(/`[^`]*`/g,' ');
  const text=source.replace(/!\[[^\]]*\]\([^)]*\)|!\[[^\]]*\]\[[^\]]*\]/g,' ').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/<[^>]*>/g,' ').replace(/[#>*_~|]/g,' ');
  return {source,text};
}
function contentScriptLang(text) {
  return /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(String(text || '')) ? 'zh-CN' : 'en';
}
function contentUsesCharacters(content) {
  const {text}=contentTextParts(content);
  const cjk=(text.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu)||[]).length;
  const letters=(text.match(/[\p{L}\p{N}]/gu)||[]).length;
  return cjk>0 && cjk/Math.max(letters,1)>=0.25;
}
function versionUnitLabel(t,count,mode,locale) {
  const one=count===1;
  if (mode==='chars') {
    if (locale==='zh') return t(one?'versionWord':'versionWords');
    const key=one?'versionCharacter':'versionCharacters', value=t(key);
    return value && value!==key ? value : (one?'character':'characters');
  }
  if (locale==='en') return t(one?'versionWord':'versionWords');
  const key=one?'versionWordLatin':'versionWordsLatin', value=t(key);
  // zh 界面中的拉丁正文统计使用中文单位；旧版英文占位值不再显示。
  const localized=value && value!==key && !/^words?$/i.test(value) ? value : '';
  return localized || '词';
}
function contentStats(content) {
  const {source,text}=contentTextParts(content);
  const images=(source.match(/!\[[^\]]*\]\([^)]*\)|!\[[^\]]*\]\[[^\]]*\]|<img\b[^>]*>/gi)||[]).length;
  const chars=(text.match(/[\p{L}\p{N}]/gu)||[]).length;
  let words;
  if (typeof Intl!=='undefined' && Intl.Segmenter) words=[...new Intl.Segmenter('en-US',{granularity:'word'}).segment(text)].filter(part=>part.isWordLike).length;
  else words=(text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu)||[]).length;
  return {words,chars,images};
}
function ContentProof({record,settings,operations,t,failCopy,proofOverride}) {
  const proof=proofOverride??OwnwordContentModel.proofResult(record,settings.proof,operations);
  const tagProof=settings.tagProof==='record'?(record.tagProof||'valid'):(settings.tagProof||'valid');
  const confirmation=settings.proofConfirmation==='record' ? record.confirmation : settings.proofConfirmation;
  const confirmationStatus=confirmation==='confirmed'?{state:'valid',label:t('confirmed')}:{state:'pending',label:t('pendingConfirmation')};
  const evidence=[{label:t('proofConfirmation'),status:confirmationStatus}];
  if(record.tags?.length)evidence.push({label:t('proofTags'),value:record.tags.map(tag=>'#'+tag).join(' '),status:{state:tagProof==='valid'?'valid':tagProof==='failed'?'failed':'unknown',label:t('proof-'+tagProof)}});
  evidence.push({label:t('proofSource'),value:t(record.operationId?'proofLocalSource':'proofFixtureSource'),muted:true});
  return <ChainRecord variant="disclosure" title={t('proofSummary')} context={(confirmation==='confirmed'?t('confirmed'):t('pendingConfirmation'))+' · '+record.author.name} data-content-proof data-proof-state={proof} status={{state:proof==='valid'?'valid':proof==='failed'?'failed':'unknown',label:t('proof-'+proof)}} primary={{label:t('publishSampleTx'),value:record.txid,displayValue:formatTxId(record.txid),kind:'txid',copyLabel:t('copyTx')}} evidence={evidence} note={t('proofSimulation')} proof={<>{proof==='failed'&&<p className="field-error" role="alert">{t('proofFailedBody')}</p>}{proof==='unverified'&&<p className="hint">{t('proofUnverifiedBody')}</p>}<IdentitySignatureProof bapId={record.authorBapId} signer={record.operationId?OwnwordArtifactModel.signerFor(record.authorBapId):OwnwordArtifactModel.historicalSignerFor(record.authorBapId)} signature={proof==='failed'?'invalid':proof} keyEpoch={record.operationId?'effective-at-signing':'historical-key-at-creation'} t={t} failCopy={failCopy}/></>} t={t} failCopy={failCopy} target="content-proof"/>;
}
Object.assign(window,{ContentReader,ContentHistory,ContentProof});

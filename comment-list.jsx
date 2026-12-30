function CommentList({record,h,t,locale,identity,connected,onConnect,onIdentity,onAccountEvent,connectionCancelled,resumeIntent,onResumeConsumed,failCopy,social,settings,setSettings,compact=false,replySignal=null}) {
  const M=OwnwordSocialModel;
  const target=record?.txid||'';
  const data=social?.data||{};
  const events=Array.isArray(data.events)?data.events:[];
  const loading=!!data.loading;
  const failed=!!data.readFailure;
  const tree=loading||failed?[]:(M.commentTree(events,target)||[]);
  const treeCount=tree.reduce((sum,node)=>sum+1+(node.commentCount||0),0);
  const count=loading||failed?'—':treeCount;
  const state=loading?'loading':failed?'error':tree.length?'ready':'empty';
  const formatDate=value=>{
    const date=new Date(value);
    if(!value||Number.isNaN(date.getTime()))return '';
    return new Intl.DateTimeFormat(locale==='zh'?'zh-CN':'en-US',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(date);
  };

  const commentIds=[];
  const collectIds=nodes=>(nodes||[]).forEach(node=>{const commentId=node.event?.txid||node.record?.txid;if(commentId)commentIds.push(commentId);collectIds(node.children);});
  collectIds(tree);
  const treeSignature=commentIds.join('|');
  const initialized=React.useRef(false),previousIds=React.useRef(new Set());
  const [highlightId,setHighlightId]=React.useState('');
  const [liveNotice,setLiveNotice]=React.useState('');
  React.useEffect(()=>{
    if(loading||failed)return undefined;
    if(!initialized.current){initialized.current=true;previousIds.current=new Set(commentIds);return undefined;}
    const added=commentIds.filter(id=>!previousIds.current.has(id));
    previousIds.current=new Set(commentIds);
    if(!added.length)return undefined;
    const newest=added[added.length-1];
    setHighlightId(newest);setLiveNotice(h('commentPublished'));
    const frame=requestAnimationFrame(()=>{document.querySelector('[data-comment-id="'+newest+'"]')?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});
    const timer=setTimeout(()=>{setHighlightId('');setLiveNotice('');},4000);
    return ()=>{cancelAnimationFrame(frame);clearTimeout(timer);};
  },[treeSignature,loading,failed]);

  const nodeById=new Map();
  const indexNodes=nodes=>(nodes||[]).forEach(node=>{nodeById.set(node.event?.txid||node.record?.txid,node);indexNodes(node.children);});
  indexNodes(tree);

  function renderComment(node) {
    const comment=node.record||{};
    const authorId=comment.authorBapId||node.event?.actor||'';
    const profile=comment.author||OwnwordHomepageModel?.resolveIdentity(authorId)?.profile||{};
    const name=profile.name||comment.authorName||node.event?.actorName||authorId;
    const publishedAt=comment.publishedAt||comment.createdAt||node.event?.publishedAt;
    const when=formatDate(publishedAt);
    const id=comment.txid||comment.id||node.event?.txid||node.event?.id;
    const children=Array.isArray(node.children)?node.children:[];
    const replyCount=node.commentCount??children.length;
    const replyAllowed=M.canReply(comment);
    const replyToId=comment.replyTo&&comment.replyTo!==target?comment.replyTo:null;
    const replyTarget=replyToId?nodeById.get(replyToId):null;
    const replyTargetName=replyTarget?(replyTarget.record?.author?.name||replyTarget.record?.authorName||replyTarget.event?.actorName||replyTarget.record?.authorBapId||''):'';
    return <article
      key={id}
      className={'comment-item comment-depth-'+(node.depth||1)}
      data-comment-id={id}
      data-comment-depth={node.depth||1}
      data-comment-count={replyCount}
      data-comment-author={authorId}
      data-comment-parent={comment.replyTo||target}
      data-comment-replies={children.length}
      data-comment-readonly={replyAllowed?'false':'true'}
      data-comment-highlight={id===highlightId?'true':undefined}
    >
      <header className="comment-byline">
        {authorId ? <IdentityHomeLink bapId={authorId} profile={profile} size="sm" className="comment-avatar-link" label={t('readerViewAuthor')+' · '+name}><IdentityAvatar profile={profile} size="sm"/></IdentityHomeLink> : <IdentityAvatar profile={profile} size="sm"/>}
        <div className="comment-person">
          <strong data-comment-author-name>{name}</strong>
          {when&&<time dateTime={publishedAt}>{when}</time>}
        </div>
      </header>
      {replyTargetName&&<p className="comment-reply-context" data-comment-reply-to={replyToId}>{h('commentReplyingTo').replace('{name}',replyTargetName)}</p>}
      <div className="comment-body" data-comment-markdown={id}>
        <MarkdownBody source={comment.content||''} t={t} media demoteHeadings/>
      </div>
      {replyAllowed&&<div className="comment-actions" data-comment-actions={id}>
        <SocialActionBar
          record={comment}
          h={h}
          t={t}
          locale={locale}
          identity={identity}
          connected={connected}
          onConnect={onConnect}
          onIdentity={onIdentity}
          onAccountEvent={onAccountEvent}
          connectionCancelled={connectionCancelled}
          resumeIntent={resumeIntent}
          onResumeConsumed={onResumeConsumed}
          failCopy={failCopy}
          social={social}
          settings={settings}
          setSettings={setSettings}
          compact
          replyOnly
        />
      </div>}
      {children.length>0&&<div className="comment-children" data-comment-children={id}>
        {children.map(renderComment)}
      </div>}
    </article>;
  }

  return <section
    className={'comment-list'+(compact?' comment-list-compact':'')}
    id={compact?undefined:'comments'}
    data-comment-list={target}
    data-comment-state={state}
    data-comment-total={loading||failed?'':count}
    aria-busy={loading?'true':undefined}
  >
    <style>{`
      .comment-list{width:100%;max-width:100%;min-width:0;box-sizing:border-box;margin-top:var(--s2-spacing-400);padding-top:var(--s2-spacing-300);border-top:1px solid var(--s2d-border);color:var(--s2d-content-neutral);scroll-margin-top:88px;}
      .comment-list:not(.comment-list-compact){max-width:var(--reader-measure,min(760px,100%));margin-inline:auto;}
      .comment-list *,.comment-list *::before,.comment-list *::after{box-sizing:border-box;}
      .comment-list-heading{display:flex;align-items:baseline;gap:var(--s2-spacing-100);min-width:0;margin:0 0 var(--s2-spacing-300);}
      .comment-list-heading h2{margin:0;overflow-wrap:anywhere;}
      .comment-total{color:var(--s2d-content-subdued);font-size:14px;font-weight:500;font-variant-numeric:tabular-nums;}
      .comment-list-state{max-width:100%;margin:0;color:var(--s2d-content-subdued);overflow-wrap:anywhere;}
      .comment-list-state .comment-retry{margin-top:var(--s2-spacing-100);}
      .comment-tree,.comment-children{display:grid;min-width:0;max-width:100%;}
      .comment-tree{gap:var(--s2-spacing-300);}
      .comment-item{min-width:0;max-width:100%;padding-top:var(--s2-spacing-300);border-top:1px solid var(--s2d-border);overflow-wrap:anywhere;}
      .comment-item[data-comment-highlight="true"]{background:var(--s2d-surface-layer-1);border-radius:var(--s2d-radius-medium);}
      .comment-tree>.comment-item:first-child{padding-top:0;border-top:0;}
      .comment-byline{display:flex;align-items:center;flex-wrap:wrap;gap:var(--s2-spacing-100);min-width:0;max-width:100%;}
      .comment-person{display:grid;flex:1 1 160px;min-width:min(160px,100%);gap:2px;}
      .comment-person strong{min-width:0;overflow-wrap:anywhere;}
      .comment-person time{font-size:12px;line-height:1.4;color:var(--s2d-content-subdued);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;}
      .comment-root-reply{min-width:0;max-width:100%;margin:0 0 var(--s2-spacing-200);}
      .comment-root-reply .social-action-bar{margin-top:0;}
      .comment-reply-context{margin:var(--s2-spacing-50) 0 0;color:var(--s2d-content-subdued);font-size:13px;line-height:1.5;}
      .comment-body{min-width:0;max-width:100%;margin-top:var(--s2-spacing-100);font-size:15px;}
      .comment-body>*{max-width:100%;}
      .comment-body>:last-child,.comment-body .markdown-body>:last-child{margin-bottom:0;margin-block-end:0;}
      .comment-body h1,.comment-body h2,.comment-body h3,.comment-body h4{margin:var(--s2-spacing-100) 0;font-size:16px;line-height:1.4;font-weight:600;}
      .comment-body pre,.comment-body table{max-width:100%;}
      .comment-actions{min-width:0;max-width:100%;margin-top:var(--s2-spacing-50);}
      .comment-actions .social-action-bar{margin-top:0;}
      .comment-children{gap:var(--s2-spacing-200);margin-top:var(--s2-spacing-200);margin-inline-start:clamp(8px,2.5vw,20px);padding-inline-start:clamp(8px,2.5vw,16px);border-inline-start:1px solid var(--s2d-border);}
      .comment-children>.comment-item{padding-top:var(--s2-spacing-200);}
      .comment-children>.comment-item:first-child{padding-top:0;border-top:0;}
      .comment-list-compact{margin-top:var(--s2-spacing-200);padding-top:var(--s2-spacing-200);}
      .comment-list-compact .comment-list-heading{margin-bottom:var(--s2-spacing-200);}
      .comment-list-compact .comment-tree{gap:var(--s2-spacing-200);}
      .comment-list-compact .comment-item{padding-top:var(--s2-spacing-200);}
      .comment-list-compact .comment-children{gap:var(--s2-spacing-100);margin-top:var(--s2-spacing-100);}
      .comment-list-compact .comment-children>.comment-item{padding-top:var(--s2-spacing-100);}
      .comment-list-compact .comment-body{margin-top:var(--s2-spacing-50);font-size:14px;}
      .comment-list-compact .comment-actions{margin-top:var(--s2-spacing-50);}
      @media(max-width:600px){
        .comment-list{margin-top:var(--s2-spacing-300);padding-top:var(--s2-spacing-200);}
        .comment-list-heading{margin-bottom:var(--s2-spacing-200);}
        .comment-tree{gap:var(--s2-spacing-200);}
        .comment-item{padding-top:var(--s2-spacing-200);}
        .comment-children{margin-inline-start:8px;padding-inline-start:8px;}
        .comment-body{font-size:14px;}
      }
    `}</style>
    <header className="comment-list-heading">
      <h2>{h('commentTitle')}</h2>
      <span className="comment-total" data-comment-count={count}>{count}</span>
    </header>
    {!compact&&(state==='ready'||state==='empty')&&<div className="comment-root-reply" data-comment-root-reply>
      <SocialActionBar record={record} h={h} t={t} locale={locale} identity={identity} connected={connected} onConnect={onConnect} onIdentity={onIdentity} onAccountEvent={onAccountEvent} connectionCancelled={connectionCancelled} resumeIntent={resumeIntent} onResumeConsumed={onResumeConsumed} failCopy={failCopy} social={social} settings={settings} setSettings={setSettings} replyOnly hideReplyCount hideReadFailure focusFallbackSelector="[data-comment-root-reply] [data-social-action='reply']" replySignal={replySignal}/>
    </div>}
    <p className="sr-only" role="status" aria-live="polite" data-comment-live>{liveNotice}</p>
    {loading?<p className="comment-list-state" role="status" data-comment-state="loading">{h('commentLoading')}</p>
      :failed?<div className="comment-list-state" role="alert" data-comment-state="error">
        <p>{h('commentLoadFailed')}</p>
        <Button className="comment-retry" data-comment-action="retry" onClick={()=>social?.reload?.()}>{h('commentRetry')}</Button>
      </div>
      :tree.length===0?<p className="comment-list-state" data-comment-state="empty">{h('commentEmpty')}</p>
      :<div className="comment-tree" data-comment-tree={target}>{tree.map(renderComment)}</div>}
  </section>;
}
Object.assign(window,{CommentList});

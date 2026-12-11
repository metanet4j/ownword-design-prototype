const socialWords = {
  en: {
    socialLike: 'Like',
    socialLiked: 'Liked',
    socialUnlike: 'Unlike',
    socialReply: 'Reply',
    socialReplies: 'Replies',
    socialRepost: 'Repost',
    socialReposted: 'reposted',
    socialRepostedState: 'Reposted',
    socialReview: 'Review social action',
    socialWallet: 'Wallet approval · prototype',
    socialActor: 'Acting identity',
    socialTarget: 'Target content',
    socialAction: 'Action',
    socialActionLike: 'Like',
    socialActionUnlike: 'Unlike',
    socialActionRepost: 'Repost',
    socialActionReply: 'Reply',
    socialPublicImpact: 'Public impact',
    socialImpactLike: 'Your Like will be public and linked to this content and your identity.',
    socialImpactUnlike: 'Removing your Like will be recorded publicly against this content and your identity.',
    socialImpactRepost: 'This content will appear in your public stream as a repost. The original author remains attributed.',
    socialImpactReply: 'Your reply will be public and linked to this content and your identity.',
    socialSignatureImpact: 'This action also creates a public identity signature record. Your private keys stay in your wallet.',
    socialPrototypeNote: 'This wallet and transaction are simulated. No real transaction will be sent.',
    socialPrototype: 'PROTOTYPE',
    socialReviewBody: 'Check the identity, target and public effect before continuing.',
    socialWalletBody: 'Approve this action for the identity shown below.',
    socialReplyPreview: 'Reply preview',
    socialSignLike: 'Sign & like',
    socialSignUnlike: 'Sign & unlike',
    socialSignRepost: 'Sign & repost',
    socialSignReply: 'Sign & reply',
    socialApprove: 'Approve',
    socialCancel: 'Cancel',
    socialClose: 'Close',
    socialQuery: 'Check result',
    socialRetry: 'Try again',
    socialSubmitting: 'Submitting your social action…',
    socialWaitingWallet: 'Waiting for wallet approval.',
    socialPending: 'A submitted action still needs to be checked. Check its result before trying again.',
    socialSuccess: 'Action recorded.',
    socialIndexing: 'Accepted; the public stream is still syncing.',
    socialCancelled: 'Authorization cancelled. Nothing was submitted.',
    socialReviewClosed: 'Review closed. Nothing was submitted.',
    socialFailed: 'The action failed. Social records are unchanged.',
    socialUnknown: 'Submission result unknown. Check the original action before trying again.',
    socialStillUnknown: 'The result is still unknown. Check again later.',
    socialNotReceived: 'The original action was not received. You can review it again.',
    socialStorage: 'The operation could not be safely stored. Restore storage before continuing.',
    socialCancelStorage: 'Cancellation could not be saved. Check the original operation before trying again.',
    socialReadFailure: 'Social records could not be loaded. Try reading them again.',
    socialOperationsError: 'Social operations could not be loaded. Try again.',
    socialIdentityChanged: 'The acting identity changed. Check the latest state and review again.',
    socialReviewExpired: 'The social state changed. Review the latest state before confirming.',
    socialAlreadyLiked: 'You already liked this content. Check the latest state and review again.',
    socialNotLiked: 'You no longer like this content. Check the latest state and review again.',
    socialAlreadyReposted: 'You already reposted this content. Check the latest state before trying again.',
    socialSignatureMismatch: 'The signature does not match the acting identity. Nothing was submitted.',
    socialReplyEmpty: 'Write a reply before reviewing.',
    socialReplyPlaceholder: 'Write your reply in Markdown…',
    socialReplyHelp: 'Markdown is supported. Your reply will be public.',
    socialReplyingTo: 'Replying to {name}',
    socialThisContent: 'this content',
    socialUntitled: 'Untitled content',
    socialOriginalBy: 'Original by {name}',
    socialOriginalUnavailable: 'Original content is unavailable.',
    socialUnknownIdentity: 'Unnamed identity',
    socialUnknownAuthor: 'Author not recorded',
    socialNoReplies: 'No replies yet.',
    socialConnectWallet: 'Connect Wallet to like, reply or repost.',
    socialCompleteIdentity: 'Complete identity setup to continue.',
    socialTargetMissing: 'The target content is unavailable.',
    socialInvalid: 'The social action is invalid. Review the latest state before trying again.',
    socialConflict: 'A conflicting social record already exists. Reload the latest state before trying again.',
    socialIdentity: 'The acting identity is invalid. Reconnect and review again.',
    socialContent: 'The reply content is invalid. Edit it and review again.',
    socialChanged: 'The social state changed. Review the latest state before confirming.',
    socialOutcome: 'Social action result',
    socialIndex: 'Social indexing',
    socialStorageLabel: 'Social storage',
    socialAccount: 'Identity change during social action',
    resetSocial: 'Reset social demo records',
    success: 'Success',
    rejected: 'Rejected',
    accepted: 'Accepted',
    unknown: 'Unknown',
    delayed: 'Indexing delayed',
    normal: 'Normal',
    failure: 'Failure',
    none: 'No change',
    'review-switch': 'Switch during review',
    'submitted-switch': 'Switch after submission',
    'not-received': 'Not received'
  },
  zh: {
    socialLike: '点赞',
    socialLiked: '已点赞',
    socialUnlike: '取消点赞',
    socialReply: '回复',
    socialReplies: '回复',
    socialRepost: '转发',
    socialReposted: '转发了',
    socialRepostedState: '已转发',
    socialReview: '检查社交操作',
    socialWallet: '钱包批准 · 原型演练',
    socialActor: '操作 Identity',
    socialTarget: '目标内容',
    socialAction: '操作',
    socialActionLike: '点赞',
    socialActionUnlike: '取消点赞',
    socialActionRepost: '转发',
    socialActionReply: '回复',
    socialPublicImpact: '公开影响',
    socialImpactLike: '你的点赞将公开，并关联此内容与你的 Identity。',
    socialImpactUnlike: '取消点赞将公开记录，并关联此内容与你的 Identity。',
    socialImpactRepost: '此内容会作为转发出现在你的公开动态中；原作者归属保持不变。',
    socialImpactReply: '你的回复将公开，并关联此内容与你的 Identity。',
    socialSignatureImpact: '本操作还会创建公开的身份签名记录；私钥始终留在 Wallet。',
    socialPrototypeNote: '当前钱包和交易均为演练，不会发送真实交易。',
    socialPrototype: 'PROTOTYPE',
    socialReviewBody: '继续前请核对 Identity、目标内容与公开影响。',
    socialWalletBody: '请为以下 Identity 批准本次操作。',
    socialReplyPreview: '回复预览',
    socialSignLike: '签名并点赞',
    socialSignUnlike: '签名并取消点赞',
    socialSignRepost: '签名并转发',
    socialSignReply: '签名并回复',
    socialApprove: '批准',
    socialCancel: '取消',
    socialClose: '关闭',
    socialQuery: '查询结果',
    socialRetry: '重试',
    socialSubmitting: '正在提交社交操作…',
    socialWaitingWallet: '等待钱包授权。',
    socialPending: '已有提交结果待核实，请先查询原操作，避免重复提交。',
    socialSuccess: '操作已记录。',
    socialIndexing: '已接收，公开动态仍在同步。',
    socialCancelled: '授权已取消，未提交任何内容。',
    socialReviewClosed: '已关闭检查，未提交任何内容。',
    socialFailed: '操作失败，社交记录未改变。',
    socialUnknown: '提交结果未知，请先查询原操作。',
    socialStillUnknown: '结果仍待核实，请稍后再次查询。',
    socialNotReceived: '确认原操作未被接收，可以重新检查。',
    socialStorage: '操作暂时无法可靠保存，请恢复存储后再继续。',
    socialCancelStorage: '取消状态暂时无法保存，请先查询原操作。',
    socialReadFailure: '社交记录暂时无法读取，请重试。',
    socialOperationsError: '社交操作暂时无法读取，请重试。',
    socialIdentityChanged: '操作 Identity 已变化，请重新核实并确认。',
    socialReviewExpired: '社交状态已变化，请按最新状态重新确认。',
    socialAlreadyLiked: '你已点赞此内容，请按最新状态重新检查。',
    socialNotLiked: '你已不再点赞此内容，请按最新状态重新检查。',
    socialAlreadyReposted: '你已转发此内容，请先查看最新状态。',
    socialSignatureMismatch: '签名与操作 Identity 不匹配，未提交。',
    socialReplyEmpty: '请先填写回复内容。',
    socialReplyPlaceholder: '使用 Markdown 写下回复…',
    socialReplyHelp: '支持 Markdown；回复将公开发布。',
    socialReplyingTo: '回复 {name}',
    socialThisContent: '此内容',
    socialUntitled: '无标题内容',
    socialOriginalBy: '原作者：{name}',
    socialOriginalUnavailable: '原内容暂不可用。',
    socialUnknownIdentity: '未命名 Identity',
    socialUnknownAuthor: '作者未记录',
    socialNoReplies: '暂无回复。',
    socialConnectWallet: '连接 Wallet 后可点赞、回复或转发。',
    socialCompleteIdentity: '请先完成 Identity 设置。',
    socialTargetMissing: '目标内容暂不可用。',
    socialInvalid: '社交操作无效，请查看最新状态后重试。',
    socialConflict: '已存在冲突的社交记录，请重新读取最新状态。',
    socialIdentity: '操作 Identity 无效，请重新连接并检查。',
    socialContent: '回复内容无效，请修改后重新检查。',
    socialChanged: '社交状态已变化，请按最新状态重新确认。',
    socialOutcome: '社交操作结果',
    socialIndex: '社交索引',
    socialStorageLabel: '社交存储',
    socialAccount: '社交操作时身份变化',
    resetSocial: '重置社交演练记录',
    success: '成功',
    rejected: '明确失败',
    accepted: '已接收',
    unknown: '未知',
    delayed: '索引延迟',
    normal: '正常',
    failure: '失败',
    none: '不切换',
    'review-switch': 'Review 时切换身份',
    'submitted-switch': '提交后切换身份',
    'not-received': '未接收'
  }
};

if (typeof homepageWords !== 'undefined') {
  Object.assign(homepageWords.en, socialWords.en);
  Object.assign(homepageWords.zh, socialWords.zh);
}

function socialText(locale, h, t, key) {
  return socialWords[locale]?.[key] || socialWords.en[key] || h?.(key) || t?.(key) || key;
}

function socialErrorKey(error) {
  const key = error?.message || '';
  return socialWords.en[key] ? key : 'socialUnknown';
}

function socialTargetId(record) {
  return record?.txid || record?.id || '';
}

function socialTargetTitle(record, label) {
  return record?.title || OwnwordContentModel.title(record?.content || '') || label('socialUntitled');
}

function socialActorName(event, label) {
  const profile = OwnwordHomepageModel?.resolveIdentity(event?.actor)?.profile;
  return event?.actorName || profile?.name || event?.actor || label('socialUnknownIdentity');
}

function socialAuthorName(record, label) {
  return record?.author?.name || record?.authorName || record?.authorBapId || label('socialUnknownAuthor');
}

function socialDate(value, locale) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  }).format(date);
}

function SocialIcon({ name, filled = false }) {
  const src = name === 'like'
    ? '_ds/react-spectrum-s2/assets/workflow-icons/S2_Icon_' + (filled ? 'HeartFilled' : 'Heart') + '_20_N.svg'
    : name === 'reply'
      ? '_ds/react-spectrum-s2/assets/workflow-icons/S2_Icon_Comment_20_N.svg'
      : '_ds/react-spectrum-s2/assets/workflow-icons/S2_Icon_Refresh_20_N.svg';
  return <img className="social-action-icon" src={src} alt="" aria-hidden="true" width="20" height="20" style={{ flexShrink: 0 }}/>;
}

function useSocialActions(actor, settings) {
  const M = OwnwordSocialModel;
  const actorId = typeof actor === 'string' ? actor : actor?.bapId || '';
  const actorRef = React.useRef(actorId);
  const settingsRef = React.useRef(settings);
  actorRef.current = actorId;
  settingsRef.current = settings;
  const [data, setData] = React.useState(() => {
    try { return { ...M.loadEvents(localStorage), readFailure: false }; }
    catch { return { events: [], readFailure: true }; }
  });
  const [journal, setJournal] = React.useState(() => {
    try { return { ...M.loadOperations(actorId, localStorage), readFailure: false }; }
    catch { return { operations: [], readFailure: true }; }
  });

  function storage() {
    if (settingsRef.current?.socialStorage === 'failure') throw Error('socialStorage');
    return localStorage;
  }

  function reload(recover = false) {
    try {
      const latestEvents = M.loadEvents(localStorage);
      setData(previous => latestEvents.readFailure ? { ...previous, readFailure: true } : { ...latestEvents, readFailure: false });
    } catch {
      setData(previous => ({ ...previous, readFailure: true }));
    }
    try {
      const latestOperations = M.loadOperations(actorRef.current, localStorage, recover);
      setJournal(previous => latestOperations.readFailure ? { ...previous, readFailure: true } : { ...latestOperations, readFailure: false });
    } catch {
      setJournal(previous => ({ ...previous, readFailure: true }));
    }
  }

  function notify() {
    window.dispatchEvent(new Event('ownword-social'));
  }

  React.useEffect(() => { reload(true); }, [actorId]);
  React.useEffect(() => {
    const refresh = () => reload();
    window.addEventListener('storage', refresh);
    window.addEventListener('ownword-social', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('ownword-social', refresh);
    };
  }, []);

  return { actorId, actorRef, data, journal, reload, storage, notify };
}

function SocialOperationDialog({ operation, h, t, locale, failCopy, onCancel, onReview, onApprove, busy = false, returnFocus }) {
  if (!operation) return null;
  const label = key => socialText(locale, h, t, key);
  const review = operation.phase === 'review';
  const actionKey = 'socialAction-' + operation.kind;
  const signKey = 'socialSign' + operation.kind[0].toUpperCase() + operation.kind.slice(1);
  return <Modal
    returnFocus={returnFocus}
    title={label(review ? 'socialReview' : 'socialWallet')}
    titleKey={review ? 'social-review' : 'social-wallet'}
    closeLabel={label('socialCancel')}
    onCancel={busy ? () => {} : onCancel}
    context={review ? 'OWNWORD' : 'WALLET · PROTOTYPE'}
  >
    <p>{label(review ? 'socialReviewBody' : 'socialWalletBody')}</p>
    {!review && <p className="social-prototype-badge" data-social-prototype>{label('socialPrototype')}</p>}
    <div className="relationship-parties">
      <div className="relationship-party">
        <h3>{label('socialActor')}</h3>
        {operation.actorName && operation.actorName !== operation.actor && <strong>{operation.actorName}</strong>}
        <Identifier compact id={operation.actor} t={t} failCopy={failCopy} target="social-actor"/>
      </div>
      <div className="relationship-party">
        <h3>{label('socialTarget')}</h3>
        {operation.targetName && operation.targetName !== operation.target && <strong>{operation.targetName}</strong>}
        <Identifier compact id={operation.target} label={label('socialTarget')} copyLabel="copyTx" t={t} failCopy={failCopy} target="social-target"/>
      </div>
    </div>
    <p><strong>{label('socialAction')}:</strong> {label(actionKey)}</p>
    <p><strong>{label('socialPublicImpact')}:</strong> {label('socialImpact-' + operation.kind)}</p>
    <p className="hint">{label('socialSignatureImpact')}</p>
    {operation.kind === 'reply' && operation.content && <div className="social-review-reply"><p className="eyebrow">{label('socialReplyPreview')}</p><MarkdownBody source={operation.content} t={t}/></div>}
    <p className="hint">{label('socialPrototypeNote')}</p>
    <div className="action-row">
      <Button data-social-dialog="cancel" disabled={busy} onClick={onCancel}>{label('socialCancel')}</Button>
      <Button variant="accent" data-social-dialog={review ? 'review' : 'approve'} disabled={busy} onClick={review ? onReview : onApprove}>{label(review ? signKey : 'socialApprove')}</Button>
    </div>
  </Modal>;
}

function ReplyComposer({ record, h, t, locale, onReview, onCancel }) {
  const label = key => socialText(locale, h, t, key);
  const [draft, setDraft] = React.useState('');
  const [error, setError] = React.useState('');
  const target = socialTargetId(record);
  React.useEffect(() => { setDraft(''); setError(''); }, [target]);
  function submit(event) {
    event?.preventDefault?.();
    if (!draft.trim()) { setError(label('socialReplyEmpty')); return; }
    setError('');
    onReview?.(draft);
  }
  return <form className="social-reply-composer" data-social-composer={target} noValidate onSubmit={submit} style={{ display: 'grid', gap: 'var(--s2-spacing-200)', marginTop: 'var(--s2-spacing-200)' }}>
    <ReplyContextLine record={record} h={h} t={t} locale={locale}/>
    <Field
      id={'social-reply-' + target}
      label={label('socialReply')}
      value={draft}
      onChange={setDraft}
      multiline
      autoFocus
      required
      maxLength={10000}
      placeholder={label('socialReplyPlaceholder')}
      contextualHelp={label('socialReplyHelp')}
      error={error}
      errorKey={error || undefined}
    />
    {error && <p className="field-error" role="alert">{error}</p>}
    <div className="action-row" style={{ justifyContent: 'flex-end' }}>
      <Button type="button" data-social-composer-action="cancel" onClick={onCancel}>{label('socialCancel')}</Button>
      <Button type="submit" variant="accent" data-social-composer-action="review">{label('socialReview')}</Button>
    </div>
  </form>;
}

function ReplyContextLine({ record, h, t, locale }) {
  const label = key => socialText(locale, h, t, key);
  const name = record?.author?.name || record?.authorName || record?.authorBapId || label('socialThisContent');
  return <p className="social-reply-context" data-social-reply-context>{label('socialReplyingTo').replace('{name}', name)}</p>;
}

function RepliesSection({ record, h, t, locale, identity, connected, onConnect, onIdentity, failCopy, social, settings, setSettings, onAccountEvent }) {
  const label = key => socialText(locale, h, t, key);
  const M = OwnwordSocialModel;
  const target = socialTargetId(record);
  const failed = !!social.data.readFailure;
  const replies = failed ? [] : M.replies(social.data.events || [], target).map(event => event.record).filter(Boolean);
  const count = failed ? '—' : M.counts(social.data.events || [], target)?.replyCount ?? replies.length;
  return <section className="social-replies" data-social-replies={target} aria-busy={failed ? 'true' : undefined} style={{ display: 'grid', gap: 'var(--s2-spacing-300)', marginTop: 'var(--s2-spacing-400)' }}>
    <h2>{label('socialReplies')} <span className="social-reply-count" style={{ fontVariantNumeric: 'tabular-nums' }}>{count}</span></h2>
    {failed ? <div role="alert" data-social-replies-state="error"><p>{label('socialReadFailure')}</p><Button data-social-replies-action="retry" onClick={() => social.reload()}>{label('socialRetry')}</Button></div> : replies.length === 0 ? <p className="social-replies-empty" data-social-replies-state="empty">{label('socialNoReplies')}</p> : <div className="social-reply-list">
      {replies.map(reply => {
        const when = socialDate(reply.publishedAt || reply.createdAt, locale);
        return <article key={reply.id || reply.txid} className="social-reply" data-social-reply={reply.id || reply.txid} style={{ borderTop: '1px solid var(--s2d-border)', paddingTop: 'var(--s2-spacing-200)' }}>
          <div className="social-reply-byline" style={{ display: 'flex', alignItems: 'center', gap: 'var(--s2-spacing-100)', flexWrap: 'wrap' }}>
            <Portrait profile={reply.author || {}}/>
            <strong>{socialAuthorName(reply, label)}</strong>
            {when && <time dateTime={reply.publishedAt || reply.createdAt}>{when}</time>}
          </div>
          <MarkdownBody source={reply.content || ''} t={t} media/>
        </article>;
      })}
    </div>}
  </section>;
}

function RepostStreamCard({ event, target, h, t, locale }) {
  const label = key => socialText(locale, h, t, key);
  const name = socialActorName(event, label);
  const title = socialTargetTitle(target, label);
  const author = socialAuthorName(target, label);
  const summary = target ? OwnwordContentModel.summary(target.content || '') : '';
  return <article className="social-repost-card" data-social-repost={event?.id} style={{ borderBottom: '1px solid var(--s2d-border)', padding: 'var(--s2-spacing-300) 0' }}>
    <p className="social-repost-byline" data-social-repost-actor={event?.actor} style={{ display: 'flex', alignItems: 'center', gap: 'var(--s2-spacing-100)', margin: '0 0 var(--s2-spacing-200)' }}>
      <SocialIcon name="repost"/>
      <strong>{name}</strong> <span>{label('socialReposted')}</span>
    </p>
    {target ? <div className="social-repost-original" data-social-original={socialTargetId(target)}>
      <p className="hint" style={{ margin: '0 0 var(--s2-spacing-50)' }}>{label('socialOriginalBy').replace('{name}', author)}</p>
      <h3 style={{ margin: '0 0 var(--s2-spacing-100)' }}>{title}</h3>
      {summary && <p style={{ margin: 0 }}>{summary}</p>}
    </div> : <p>{label('socialOriginalUnavailable')}</p>}
  </article>;
}

function SocialActionBar({ record, h, t, locale, identity, connected, onConnect, onIdentity, failCopy, social, settings, setSettings, onAccountEvent, compact = false }) {
  const label = key => socialText(locale, h, t, key);
  const M = OwnwordSocialModel;
  const target = socialTargetId(record);
  const targetName = socialTargetTitle(record, label);
  const [dialog, setDialog] = React.useState(null);
  const [composer, setComposer] = React.useState(false);
  const [waiting, setWaiting] = React.useState(null);
  const [message, setMessage] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const focusReturn = React.useRef(null);
  const targetRef = React.useRef(target);
  const previousTarget = React.useRef(target);
  const resumingRef = React.useRef(false);
  const lastIdentity = React.useRef(identity?.bapId);
  targetRef.current = target;

  const state = M.state(social.data.events || [], identity?.bapId, target) || {};
  const counts = M.counts(social.data.events || [], target) || {};
  const likeCount = social.data.readFailure ? '—' : state.likeCount ?? counts.likeCount ?? 0;
  const repostCount = social.data.readFailure ? '—' : state.repostCount ?? counts.repostCount ?? 0;
  const replyCount = social.data.readFailure ? '—' : state.replyCount ?? counts.replyCount ?? 0;
  const operation = social.journal.operations.filter(op => op.actor === identity?.bapId && op.target === target).at(-1);
  const locked = !!(operation && M.pending(operation));

  function requestConnection(action, content = '') {
    setWaiting({ action, target, content });
    try { sessionStorage.setItem('ownword-social-resume:' + target, JSON.stringify({ action, target, content })); } catch { /* The user can retry after connecting. */ }
    if (connected) onIdentity?.({ action, target, content });
    else onConnect?.();
  }

  function start(action, content = '') {
    setMessage('');
    if (!identity?.bapId) { requestConnection(action, content); return; }
    try {
      if (!target) throw Error('socialTargetMissing');
      const events = M.loadEvents(social.storage());
      if (events.readFailure) throw Error('socialReadFailure');
      const latest = M.loadOperations(identity.bapId, social.storage(), true);
      if (latest.readFailure) throw Error('socialOperationsError');
      if (latest.operations.some(op => op.target === target && M.pending(op))) throw Error('socialPending');
      const latestState = M.state(events.events || [], identity.bapId, target);
      const kind = action === 'like' ? (latestState?.liked ? 'unlike' : 'like') : action;
      if (kind === 'repost' && latestState?.reposted) { setMessage('socialAlreadyReposted'); social.reload(); return; }
      if (kind === 'reply' && !String(content || '').trim()) throw Error('socialReplyEmpty');
      setComposer(false);
      setDialog({
        phase: 'review', kind, actor: identity.bapId, target, content: kind === 'reply' ? content : '',
        actorName: identity.profile?.name || identity.bapId, targetName
      });
    } catch (error) {
      setMessage(socialErrorKey(error));
      social.reload();
    }
  }

  function openReply() {
    setMessage('');
    if (!identity?.bapId) { requestConnection('reply'); return; }
    setComposer(true);
  }

  React.useEffect(() => {
    if (!waiting || !identity?.bapId) return;
    const intent = waiting;
    setWaiting(null);
    if (intent.target !== targetRef.current) return;
    if (intent.action === 'reply') setComposer(true);
    else start(intent.action, intent.content);
  }, [identity?.bapId]);

  React.useEffect(() => {
    if (!identity?.bapId) return;
    try {
      const raw = sessionStorage.getItem('ownword-social-resume:' + target);
      if (!raw) return;
      const intent = JSON.parse(raw);
      sessionStorage.removeItem('ownword-social-resume:' + target);
      if (intent.target !== target) return;
      resumingRef.current = true;
      setWaiting(null);
      if (intent.action === 'reply') setComposer(true);
      else start(intent.action, intent.content);
    } catch { /* A malformed resume intent is discarded. */ }
  }, [identity?.bapId, target]);

  React.useEffect(() => {
    if (settings?.socialAccount !== 'review-switch' || dialog?.phase !== 'review') return;
    const timer = setTimeout(() => onAccountEvent?.('switch'), 900);
    return () => clearTimeout(timer);
  }, [dialog?.phase, settings?.socialAccount]);

  React.useEffect(() => {
    const nextIdentity = identity?.bapId;
    if (resumingRef.current) {
      resumingRef.current = false;
      lastIdentity.current = nextIdentity;
      return;
    }
    if (lastIdentity.current !== nextIdentity && (dialog || composer || waiting)) {
      if (dialog?.actor === nextIdentity) { lastIdentity.current = nextIdentity; return; }
      if (dialog?.id) {
        try { M.cancelOperation(social.storage(), dialog); social.notify(); } catch { /* The pending operation remains visible for recovery. */ }
      }
      setDialog(null);
      setComposer(false);
      setWaiting(null);
      setMessage('socialIdentityChanged');
      social.reload();
    }
    lastIdentity.current = nextIdentity;
  }, [identity?.bapId]);

  React.useEffect(() => {
    if (previousTarget.current === target) return;
    previousTarget.current = target;
    setDialog(null);
    setComposer(false);
    setWaiting(null);
    setMessage('');
  }, [target]);

  function authorize() {
    if (!dialog) return;
    try {
      if (social.actorRef.current !== dialog.actor) throw Error('socialIdentityChanged');
      const op = M.beginOperation(social.storage(), dialog.actor, dialog.target, dialog.kind, dialog.content);
      setDialog({ ...op, phase: 'wallet', actorName: dialog.actorName, targetName: dialog.targetName });
      social.reload();
      social.notify();
    } catch (error) {
      setDialog(null);
      setMessage(socialErrorKey(error));
      social.reload();
    }
  }

  function runWithLock(task) {
    if (typeof navigator !== 'undefined' && navigator.locks?.request) return navigator.locks.request('ownword-social-actions', task);
    return Promise.resolve().then(task);
  }

  async function approve() {
    const snapshot = dialog;
    if (!snapshot || busy) return;
    setBusy(true);
    setDialog(null);
    setMessage('socialSubmitting');
    let submitted;
    let result;
    try {
      await runWithLock(async () => {
        if (social.actorRef.current !== snapshot.actor) throw Error('socialIdentityChanged');
        submitted = M.submitOperation(social.storage(), snapshot, snapshot.actor);
        social.reload();
        social.notify();
        if (settings?.socialAccount === 'submitted-switch') setTimeout(() => onAccountEvent?.('switch'), 100);
        await new Promise(resolve => setTimeout(resolve, 500));
        if (settings?.socialOutcome === 'rejected') result = M.failOperation(social.storage(), submitted);
        else if (settings?.socialOutcome === 'unknown') {
          result = { ...submitted, phase: 'unknown' };
          M.saveOperation(social.storage(), result);
        } else result = M.acceptOperation(social.storage(), submitted, settings?.socialIndex !== 'delayed').operation;
      });
      setMessage(result?.phase === 'published' ? 'socialSuccess' : result?.phase === 'indexing' ? 'socialIndexing' : result?.phase === 'failed' ? 'socialFailed' : 'socialUnknown');
      social.notify();
    } catch (error) {
      if (submitted) {
        try { M.saveOperation(social.storage(), { ...submitted, phase: 'unknown' }); } catch { /* Preserve the original failure message. */ }
      } else if (snapshot.id) {
        try {
          const prior = M.loadOperations(snapshot.actor, social.storage(), true).operations.find(op => op.id === snapshot.id);
          if (!prior || !M.pending(prior)) M.failOperation(social.storage(), snapshot);
          else if (prior.phase === 'authorize') M.cancelOperation(social.storage(), prior);
        } catch { /* The original failure remains the user-visible result. */ }
      }
      setMessage(socialErrorKey(error));
      social.notify();
    } finally {
      setBusy(false);
      social.reload();
      requestAnimationFrame(() => focusReturn.current?.focus?.({ preventScroll: true }));
    }
  }

  function cancel() {
    if (!dialog) return;
    if (dialog.id) {
      try {
        M.cancelOperation(social.storage(), dialog);
        setMessage('socialCancelled');
        social.notify();
      } catch {
        setMessage('socialCancelStorage');
      }
    } else setMessage('socialReviewClosed');
    setDialog(null);
    social.reload();
    requestAnimationFrame(() => focusReturn.current?.focus?.({ preventScroll: true }));
  }

  function query() {
    if (!operation) return;
    try {
      const result = M.queryOperation(social.storage(), operation, settings?.socialQuery || 'accepted').operation;
      setMessage(result.phase === 'published' ? 'socialSuccess' : result.phase === 'indexing' ? 'socialIndexing' : result.phase === 'not-received' ? 'socialNotReceived' : 'socialStillUnknown');
      social.notify();
    } catch (error) {
      setMessage(socialErrorKey(error));
    }
    social.reload();
  }

  function actionButton(kind, icon, text, count, pressed) {
    const accessible = `${text} · ${count}`;
    return <Button
      iconOnly={compact}
      variant={compact ? 'quiet' : pressed ? 'secondary' : 'quiet'}
      className={pressed ? 'btn-soft' : undefined}
      data-social-action={kind}
      data-social-count={count}
      data-social-state={pressed == null ? undefined : pressed ? 'active' : 'inactive'}
      aria-label={accessible}
      aria-pressed={pressed}
      disabled={locked || busy}
      style={compact ? { gap: 'var(--s2-spacing-50)', paddingInline: 'var(--s2-spacing-100)' } : undefined}
      onClick={event => {
        focusReturn.current = document.activeElement;
        if (kind === 'reply') openReply();
        else start(kind === 'unlike' ? 'unlike' : kind);
      }}
    >
      <SocialIcon name={icon} filled={kind === 'like' && pressed}/>
      {compact && pressed && <UiIcon name="Checkmark"/>}
      <span className={compact ? 'sr-only' : undefined}>{text}</span>
      <span className="social-action-count" style={{ fontVariantNumeric: 'tabular-nums' }}>{count}</span>
    </Button>;
  }

  const alertMessages = ['socialFailed', 'socialUnknown', 'socialStillUnknown', 'socialNotReceived', 'socialStorage', 'socialCancelStorage', 'socialReadFailure', 'socialOperationsError', 'socialIdentityChanged', 'socialReviewExpired', 'socialPending', 'socialSignatureMismatch', 'socialReplyEmpty', 'socialTargetMissing'];
  return <div className={'social-action-bar' + (compact ? ' social-action-bar-compact' : '')} data-social-target={target} style={{ display: 'grid', gap: 'var(--s2-spacing-100)' }}>
    <div className="social-action-buttons" role="group" aria-label={label('socialAction')} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--s2-spacing-100)' }}>
      {actionButton(state.liked ? 'unlike' : 'like', 'like', label(state.liked ? 'socialUnlike' : 'socialLike'), likeCount, !!state.liked)}
      {actionButton('reply', 'reply', label('socialReply'), replyCount)}
      {actionButton('repost', 'repost', label(state.reposted ? 'socialRepostedState' : 'socialRepost'), repostCount, !!state.reposted)}
    </div>
    {waiting && <p className="hint" role="status" style={{ margin: 0 }}>{label(connected ? 'socialCompleteIdentity' : 'socialConnectWallet')}</p>}
    {social.data.readFailure && <div role="alert" data-social-error="events"><p style={{ margin: 0 }}>{label('socialReadFailure')}</p><Button data-social-action="retry-events" onClick={() => social.reload()}>{label('socialRetry')}</Button></div>}
    {social.journal.readFailure && <div role="alert" data-social-error="operations"><p style={{ margin: 0 }}>{label('socialOperationsError')}</p><Button data-social-action="retry-operations" onClick={() => social.reload()}>{label('socialRetry')}</Button></div>}
    {message && <p className="hint" role={alertMessages.includes(message) ? 'alert' : 'status'} data-social-message={message} style={{ margin: 0 }}>{label(message)}</p>}
    {operation && M.pending(operation) && <div className="social-action-pending" data-social-operation={operation.id} data-social-phase={operation.phase}>
      {!message && <p className="hint" role="status" style={{ margin: 0 }}>{label(operation.phase === 'authorize' ? 'socialWaitingWallet' : operation.phase === 'submitting' ? 'socialSubmitting' : operation.phase === 'indexing' ? 'socialIndexing' : 'socialUnknown')}</p>}
      {['unknown', 'indexing'].includes(operation.phase) && <Button data-social-action="query" onClick={query}>{label('socialQuery')}</Button>}
    </div>}
    {composer && <ReplyComposer record={record} h={h} t={t} locale={locale} onReview={content => start('reply', content)} onCancel={() => { setComposer(false); requestAnimationFrame(() => focusReturn.current?.focus?.({ preventScroll: true })); }}/>}
    {dialog && <SocialOperationDialog operation={dialog} h={h} t={t} locale={locale} failCopy={failCopy} onCancel={cancel} onReview={authorize} onApprove={approve} busy={busy} returnFocus={focusReturn.current}/>}
  </div>;
}

function SocialSettings({ settings, setSettings, locale, t }) {
  const label = key => socialText(locale, null, t, key);
  const select = (key, values) => <label key={key}>{label(key === 'socialStorage' ? 'socialStorageLabel' : key)}<select data-social-scenario={key} value={settings?.[key] || (key === 'socialOutcome' ? 'success' : key === 'socialQuery' ? 'accepted' : key === 'socialAccount' ? 'none' : 'normal')} onChange={event => setSettings(previous => ({ ...previous, [key]: event.target.value }))}>{values.map(value => <option key={value} value={value}>{label(value)}</option>)}</select></label>;
  return <fieldset className="homepage-scenarios"><legend>{label('socialReview')}</legend>
    {select('socialOutcome', ['success', 'rejected', 'unknown'])}
    {select('socialQuery', ['accepted', 'unknown', 'not-received'])}
    {select('socialIndex', ['normal', 'delayed'])}
    {select('socialStorage', ['normal', 'failure'])}
    {select('socialAccount', ['none', 'review-switch', 'submitted-switch'])}
    <Button data-social-action="reset" onClick={() => { try { OwnwordSocialModel.reset(localStorage); window.dispatchEvent(new Event('ownword-social')); } catch { /* The scenario remains available for retry. */ } }}>{label('resetSocial')}</Button>
  </fieldset>;
}

Object.assign(window, { useSocialActions, SocialActionBar, SocialOperationDialog, ReplyComposer, RepliesSection, RepostStreamCard, ReplyContextLine, SocialSettings });

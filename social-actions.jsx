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
    socialTargetTxid: 'Content TxID',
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
    socialRecordedLike: 'Like recorded.',
    socialRecordedUnlike: 'Unlike recorded.',
    socialRecordedReply: 'Reply recorded.',
    socialRecordedRepost: 'Repost recorded.',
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
    socialConnectWallet: 'Connect wallet to like, reply or repost.',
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
    socialTargetTxid: '内容 TxID',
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
    socialRecordedLike: '点赞已记录。',
    socialRecordedUnlike: '取消点赞已记录。',
    socialRecordedReply: '回复已记录。',
    socialRecordedRepost: '转发已记录。',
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
    socialConnectWallet: '连接钱包后可点赞、回复或转发。',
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

function socialSuccessKey(kind) {
  const key = 'socialRecorded' + String(kind || '').charAt(0).toUpperCase() + String(kind || '').slice(1);
  return socialWords.en[key] ? key : 'socialSuccess';
}

const SOCIAL_SUCCESS_MESSAGES = ['socialSuccess', 'socialRecordedLike', 'socialRecordedUnlike', 'socialRecordedReply', 'socialRecordedRepost'];

function socialTargetId(record) {
  return record?.txid || record?.id || '';
}

function socialTargetTitle(record, label) {
  const title = record?.title || OwnwordContentModel.title(record?.content || '');
  if (title) return title;
  if (record?.replyTo) return record.author?.name || record.authorName || record.authorBapId || label('socialReply');
  return label('socialUntitled');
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

const SOCIAL_ICON_PATHS = {
  like: ['m10,18c-.48877,0-.97754-.16016-1.38574-.48047h0c-1.58594-1.24414-5.20264-4.51172-6.37451-6.42871-.93262-1.52539-1.25293-3.41309-.85693-5.04883.33984-1.4043,1.16211-2.53711,2.37842-3.27832,1.37402-.83887,3.02295-.99707,4.30176-.41309.66016.30176,1.36328.82715,1.92871,1.4209.57812-.62988,1.27295-1.13965,1.96729-1.42969,1.31152-.55176,2.95264-.3877,4.28027.42188,1.21582.74121,2.03809,1.87402,2.37793,3.27832.396,1.63574.07568,3.52344-.85693,5.04883-1.16943,1.91309-4.78711,5.18262-6.37451,6.42871-.40771.32031-.89697.48047-1.38574.48047ZM6.38721,3.49902c-.60645,0-1.25537.18555-1.84521.5459-.86914.5293-1.45703,1.3418-1.70117,2.34961-.30469,1.25781-.05078,2.7207.67822,3.91309.95312,1.55859,4.14941,4.56348,6.021,6.03223h.00049c.27051.21289.64844.21289.91895,0,1.87354-1.4707,5.07031-4.47656,6.021-6.03223.72949-1.19238.9834-2.65527.67871-3.91309-.24414-1.00781-.83203-1.82031-1.70068-2.34961-.92578-.56445-2.04492-.68652-2.91992-.32031-.68213.28613-1.43311.9375-1.91406,1.66016-.27832.41797-.9707.41797-1.24902,0-.43506-.65332-1.24902-1.35547-1.93555-1.66895-.31836-.14551-.67725-.2168-1.05273-.2168Z'],
  likeFilled: ['M10,18c-.48877,0-.97754-.16016-1.38574-.48047h0c-1.58594-1.24414-5.20264-4.51172-6.37451-6.42871-.93262-1.52539-1.25293-3.41309-.85693-5.04883.33984-1.4043,1.16211-2.53711,2.37842-3.27832,1.37402-.83887,3.02295-.99707,4.30176-.41309.66016.30176,1.36328.82715,1.92871,1.4209.57812-.62988,1.27295-1.13965,1.96729-1.42969,1.31152-.55176,2.95264-.3877,4.28027.42188,1.21582.74121,2.03809,1.87402,2.37793,3.27832.396,1.63574.07568,3.52344-.85693,5.04883-1.16943,1.91309-4.78711,5.18262-6.37451,6.42871-.40771.32031-.89697.48047-1.38574.48047Z'],
  reply: ['m6.25,19c-.09912,0-.19873-.01953-.29346-.05957-.27686-.11816-.45654-.38965-.45654-.69043v-3.25h-.75c-2.06787,0-3.75-1.68262-3.75-3.75v-5.5c0-2.06738,1.68213-3.75,3.75-3.75h10.5c2.06787,0,3.75,1.68262,3.75,3.75v5.5c0,2.06738-1.68213,3.75-3.75,3.75h-4.54297l-3.93701,3.79004c-.14258.1377-.32959.20996-.52002.20996Zm-1.5-15.5c-1.24072,0-2.25,1.00977-2.25,2.25v5.5c0,1.24023,1.00928,2.25,2.25,2.25h1.5c.41406,0,.75.33594.75.75v2.2373l2.88477-2.77734c.13965-.13477.32617-.20996.52002-.20996h4.84521c1.24072,0,2.25-1.00977,2.25-2.25v-5.5c0-1.24023-1.00928-2.25-2.25-2.25H4.75Z'],
  repost: ['M18.20654,3.89746c-.40527-.09473-.80811.15039-.90527.55371l-.38043,1.57471c-1.39771-2.43188-4.00189-4.00439-6.92084-4.00439-3.68457,0-6.87549,2.5-7.75928,6.08008-.09961.40234.146.80859.54834.9082.40137.09961.80859-.14648.90771-.54883.71826-2.9082,3.31006-4.93945,6.30322-4.93945,2.51685,0,4.73499,1.44629,5.80896,3.63232l-2.10242-.5083c-.40332-.09375-.80762.15039-.90527.55371-.09717.40234.15039.80762.55273.90527l3.24524.78418c.12476.08862.27362.14258.43152.14258.05957,0,.12012-.00684.18018-.02148.04822-.01196.08582-.04102.12921-.06104.06952-.01855.14331-.01953.20575-.05811.16943-.10352.29102-.27051.33789-.46387l.87549-3.62402c.09717-.40234-.15039-.80762-.55273-.90527Z', 'M17.21094,11.03223c-.39697-.09668-.80811.14648-.90771.54883-.71826,2.90918-3.31006,4.94043-6.30322,4.94043-2.51703,0-4.73523-1.44653-5.80914-3.63354l2.1026.50854c.40283.0918.80811-.15039.90527-.55371.09717-.40234-.15039-.80762-.55273-.90527l-3.25494-.78662c-.17102-.11816-.38531-.17139-.60199-.11865-.0152.00391-.026.01465-.04071.01929-.10321.01318-.20392.04419-.29425.09985-.16943.10352-.29102.27051-.33789.46387l-.87549,3.62402c-.09717.40234.15039.80762.55273.90527.05957.01367.11865.02051.17676.02051.33838,0,.64551-.23047.72852-.57422l.38043-1.57471c1.39764,2.43213,4.00189,4.00537,6.92084,4.00537,3.68457,0,6.87549-2.50098,7.75928-6.08105.09961-.40234-.146-.80859-.54834-.9082Z'],
  repostFilled: ['M 2.13,8.33 A 8.05 8.05 0 0 1 16.67,5.50 L 15.26,6.45 A 6.35 6.35 0 0 0 3.79,8.68 Z M 2.11 8.50 a 0.85 0.85 0 1 1 1.70 0 a 0.85 0.85 0 1 1 -1.70 0 Z M 17.46,4.97 L 17.95,8.92 L 14.48,6.98 Z', 'M 17.87,11.67 A 8.05 8.05 0 0 1 3.33,14.50 L 4.74,13.55 A 6.35 6.35 0 0 0 16.21,11.32 Z M 16.19 11.50 a 0.85 0.85 0 1 1 1.70 0 a 0.85 0.85 0 1 1 -1.70 0 Z M 2.54,15.03 L 2.05,11.08 L 5.52,13.02 Z']
};

function SocialIcon({ name, filled = false }) {
  const key = name === 'like' && filled ? 'likeFilled' : name === 'repost' && filled ? 'repostFilled' : name;
  const paths = SOCIAL_ICON_PATHS[key] || SOCIAL_ICON_PATHS.like;
  const roundedStroke = key === 'repostFilled' ? {stroke: 'currentColor', strokeWidth: 0.9, strokeLinejoin: 'round', strokeLinecap: 'round'} : {};
  return <svg className="social-action-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">{paths.map((d, index) => <path key={index} fill="currentColor" d={d} {...roundedStroke}/>)}</svg>;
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
  const actionKey = 'socialAction' + operation.kind[0].toUpperCase() + operation.kind.slice(1);
  const impactKey = 'socialImpact' + operation.kind[0].toUpperCase() + operation.kind.slice(1);
  const signKey = 'socialSign' + operation.kind[0].toUpperCase() + operation.kind.slice(1);
  return <Modal
    returnFocus={returnFocus}
    title={label(review ? 'socialReview' : 'socialWallet')}
    titleKey={review ? 'social-review' : 'social-wallet'}
    closeLabel={label('socialCancel')}
    onCancel={busy ? () => {} : onCancel}
    context={review ? 'OWNWORD' : 'WALLET · PROTOTYPE'}
    contentClassName="social-dialog"
  >
    <p className="social-dialog-body">{label(review ? 'socialReviewBody' : 'socialWalletBody')}</p>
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
        <Identifier compact id={operation.target} label={label('socialTargetTxid')} copyLabel="copyTx" t={t} failCopy={failCopy} target="social-target"/>
      </div>
    </div>
    <p className="social-dialog-action"><strong>{label('socialAction')}:</strong> {label(actionKey)}</p>
    <p className="social-dialog-impact"><strong>{label('socialPublicImpact')}:</strong> {label(impactKey)}</p>
    <p className="hint dialog-fact social-dialog-signature">{label('socialSignatureImpact')}</p>
    {operation.kind === 'reply' && operation.content && <div className="social-review-reply social-dialog-reply"><p className="eyebrow">{label('socialReplyPreview')}</p><MarkdownBody source={operation.content} t={t}/></div>}
    <p className="hint dialog-fact social-dialog-prototype">{label('socialPrototypeNote')}</p>
    <div className="action-row">
      <Button data-social-dialog="cancel" disabled={busy} onClick={onCancel}>{label('socialCancel')}</Button>
      <Button variant="accent" data-social-dialog={review ? 'review' : 'approve'} disabled={busy} onClick={review ? onReview : onApprove}>{label(review ? signKey : 'socialApprove')}</Button>
    </div>
  </Modal>;
}

function ReplyComposer({ record, value, onChange, h, t, locale, onReview, onCancel }) {
  const label = key => socialText(locale, h, t, key);
  const [error, setError] = React.useState('');
  const target = socialTargetId(record);
  function submit(event) {
    event?.preventDefault?.();
    if (!value.trim()) { setError(label('socialReplyEmpty')); return; }
    setError('');
    onReview?.(value);
  }
  return <form className="social-reply-composer" data-social-composer={target} noValidate onSubmit={submit} style={{ display: 'grid', gap: 'var(--s2-spacing-200)', marginTop: 'var(--s2-spacing-200)' }}>
    <ReplyContextLine record={record} h={h} t={t} locale={locale}/>
    <Field
      id={'social-reply-' + target}
      label={label('socialReply')}
      value={value}
      onChange={onChange}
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

function RepliesSection(props) {
  return <CommentList {...props}/>;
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

function SocialActionBar({ record, h, t, locale, identity, connected, onConnect, onIdentity, failCopy, social, settings, setSettings, onAccountEvent, compact = false, replyOnly = false, replyLanding = false, replySignal = null, hideReplyCount = false, onReplyRequest, hideReadFailure = false, focusFallbackSelector = null }) {
  const label = key => socialText(locale, h, t, key);
  const M = OwnwordSocialModel;
  const target = socialTargetId(record);
  const targetName = socialTargetTitle(record, label);
  const [dialog, setDialog] = React.useState(null);
  const [composer, setComposer] = React.useState(false);
  const [replyDraft, setReplyDraft] = React.useState('');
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
      if (kind !== 'reply') setReplyDraft('');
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

  function restoreFocus() {
    requestAnimationFrame(() => {
      const reveal = target => {
        if (!target || !target.isConnected || target.disabled) return false;
        const rect = target.getBoundingClientRect();
        const inView = rect.bottom > 0 && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth;
        if (!inView) target.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'instant'});
        target.focus({preventScroll: true});
        return true;
      };
      if (reveal(focusReturn.current)) return;
      reveal(focusFallbackSelector ? document.querySelector(focusFallbackSelector) : null);
    });
  }

  function openReply() {
    setMessage('');
    if (!identity?.bapId) { requestConnection('reply'); return; }
    if (replyLanding) { onReplyRequest?.(focusReturn.current); return; }
    setComposer(true);
  }

  React.useEffect(() => {
    if (replyLanding || !replySignal || replySignal.target !== target) return;
    if (!identity?.bapId) { requestConnection('reply'); return; }
    if (replySignal.returnFocus) focusReturn.current = replySignal.returnFocus;
    setMessage('');
    setComposer(true);
    const frame = requestAnimationFrame(() => {
      const anchor = document.getElementById('comments');
      if (anchor) anchor.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      document.getElementById('social-reply-' + target)?.focus?.({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [replySignal, identity?.bapId]);

  React.useEffect(() => {
    if (!waiting || !identity?.bapId) return;
    const intent = waiting;
    setWaiting(null);
    if (intent.target !== targetRef.current) return;
    if (intent.action === 'reply') { if (replyLanding) onReplyRequest?.(focusReturn.current); else setComposer(true); }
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
      if (intent.action === 'reply') { if (replyLanding) onReplyRequest?.(focusReturn.current); else setComposer(true); }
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
      setReplyDraft('');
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
    setReplyDraft('');
    setWaiting(null);
    setMessage('');
  }, [target]);

  React.useEffect(() => {
    if (!message || !SOCIAL_SUCCESS_MESSAGES.includes(message)) return undefined;
    const timer = setTimeout(() => setMessage(''), 5000);
    return () => clearTimeout(timer);
  }, [message]);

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
      if (dialog.kind === 'reply') { if (replyLanding) onReplyRequest?.(focusReturn.current); else setComposer(true); }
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
      if (snapshot.kind === 'reply' && ['published', 'indexing'].includes(result?.phase)) setReplyDraft('');
      setMessage(result?.phase === 'published' ? socialSuccessKey(snapshot.kind) : result?.phase === 'indexing' ? 'socialIndexing' : result?.phase === 'failed' ? 'socialFailed' : 'socialUnknown');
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
      restoreFocus();
    }
  }

  function cancel() {
    if (!dialog) return;
    const restoreComposer = dialog.kind === 'reply';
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
    if (restoreComposer) { if (replyLanding) onReplyRequest?.(focusReturn.current); else setComposer(true); }
    social.reload();
    if (!restoreComposer) restoreFocus();
  }

  function query() {
    if (!operation) return;
    try {
      const result = M.queryOperation(social.storage(), operation, settings?.socialQuery || 'accepted').operation;
      setMessage(result.phase === 'published' ? socialSuccessKey(operation.kind) : result.phase === 'indexing' ? 'socialIndexing' : result.phase === 'not-received' ? 'socialNotReceived' : 'socialStillUnknown');
      social.notify();
    } catch (error) {
      setMessage(socialErrorKey(error));
    }
    social.reload();
  }

  function actionButton(kind, icon, text, count, pressed, hideCount = false) {
    const accessible = hideCount ? text : `${text} · ${count}`;
    const showCompactState = compact && kind === 'repost' && !!pressed;
    return <Button
      iconOnly={compact}
      variant="quiet"
      className={pressed ? 'social-action-pressed' : undefined}
      data-social-action={kind}
      data-social-count={count}
      data-social-state={pressed == null ? undefined : pressed ? 'active' : 'inactive'}
      aria-label={accessible}
      aria-pressed={pressed}
      aria-controls={kind === 'reply' && replyLanding ? 'comments' : undefined}
      disabled={locked || busy || !!social.data.readFailure}
      style={compact ? { gap: 'var(--s2-spacing-50)', paddingInline: 'var(--s2-spacing-100)' } : undefined}
      onClick={event => {
        const trigger = document.activeElement && document.activeElement !== document.body ? document.activeElement : event.currentTarget;
        focusReturn.current = trigger;
        if (kind === 'reply') openReply();
        else start(kind === 'unlike' ? 'unlike' : kind);
      }}
    >
      <SocialIcon name={icon} filled={!!pressed}/>
      <span className={(compact && !showCompactState) ? 'sr-only' : 'social-action-text'}>{text}</span>
      {!hideCount && <span className="social-action-count" style={{ fontVariantNumeric: 'tabular-nums' }}>{count}</span>}
    </Button>;
  }

  const alertMessages = ['socialFailed', 'socialUnknown', 'socialStillUnknown', 'socialNotReceived', 'socialStorage', 'socialCancelStorage', 'socialReadFailure', 'socialOperationsError', 'socialIdentityChanged', 'socialReviewExpired', 'socialPending', 'socialSignatureMismatch', 'socialReplyEmpty', 'socialTargetMissing'];
  return <div className={'social-action-bar'+(compact?' social-action-bar-compact':'')+(replyOnly?' social-action-bar-reply-only':'')} data-social-target={target} style={{ display: 'grid', gap: 'var(--s2-spacing-100)' }}>
    <div className="social-action-buttons" role="group" aria-label={label(replyOnly?'socialReply':'socialAction')} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--s2-spacing-100)' }}>
      {replyOnly?actionButton('reply','reply',label('socialReply'),replyCount,null,hideReplyCount):<>{actionButton(state.liked?'unlike':'like','like',label(state.liked?'socialUnlike':'socialLike'),likeCount,!!state.liked)}{actionButton('reply','reply',label('socialReply'),replyCount,null,hideReplyCount)}{actionButton('repost','repost',label(state.reposted?'socialRepostedState':'socialRepost'),repostCount,!!state.reposted)}</>}
    </div>
    {waiting && <p className="hint" role="status" style={{ margin: 0 }}>{label(connected ? 'socialCompleteIdentity' : 'socialConnectWallet')}</p>}
    {!hideReadFailure && social.data.readFailure && <div role="alert" data-social-error="events"><p style={{ margin: 0 }}>{label('socialReadFailure')}</p><Button data-social-action="retry-events" onClick={() => social.reload()}>{label('socialRetry')}</Button></div>}
    {!(hideReadFailure && social.data.readFailure) && social.journal.readFailure && <div role="alert" data-social-error="operations"><p style={{ margin: 0 }}>{label('socialOperationsError')}</p><Button data-social-action="retry-operations" onClick={() => social.reload()}>{label('socialRetry')}</Button></div>}
    {message && <p className="hint" role={alertMessages.includes(message) ? 'alert' : 'status'} data-social-message={message} style={{ margin: 0 }}>{label(message)}</p>}
    {operation && M.pending(operation) && <div className="social-action-pending" data-social-operation={operation.id} data-social-phase={operation.phase}>
      {!message && <p className="hint" role="status" style={{ margin: 0 }}>{label(operation.phase === 'authorize' ? 'socialWaitingWallet' : operation.phase === 'submitting' ? 'socialSubmitting' : operation.phase === 'indexing' ? 'socialIndexing' : 'socialUnknown')}</p>}
      {['unknown', 'indexing'].includes(operation.phase) && <Button data-social-action="query" onClick={query}>{label('socialQuery')}</Button>}
    </div>}
    {composer && !replyLanding && <ReplyComposer record={record} value={replyDraft} onChange={setReplyDraft} h={h} t={t} locale={locale} onReview={content => start('reply', content)} onCancel={() => { setComposer(false); setReplyDraft(''); restoreFocus(); }}/>}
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

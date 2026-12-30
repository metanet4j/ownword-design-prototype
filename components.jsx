

function UiIcon({name}) {
  if(name==='ArrowLeft')return <span slot="icon" aria-hidden="true" className="ownword-back-icon"/>;
  const Icon=officialIcons[name];
  return Icon ? <Icon/> : null;
}
window.UiIcon=UiIcon;
function BackButton({children,className='',...props}) {
  const label=typeof children==='string'?children:'';
  return <S2.TooltipTrigger><Button iconOnly variant="quiet" className={'back-button '+className} aria-label={label} {...props}><UiIcon name="ArrowLeft"/></Button><S2.Tooltip>{label}</S2.Tooltip></S2.TooltipTrigger>;
}
function ArtifactBack({onClick,t,label='artifactBack'}) {return <BackButton data-action="artifact-back" onClick={onClick}>{t(label)}</BackButton>;}

// 公开页面的返回语义跟随浏览器历史；刷新后仍可回到实际入口。
function rememberPublicScroll() {
  if(!window.OwnwordHomepageModel?.publicRoute(location.hash))return;
  history.replaceState({...history.state,ownwordPublicScroll:window.scrollY},'',location.href);
}
window.rememberPublicScroll=rememberPublicScroll;
function openPublicRoute(page,id,tail='') {
  rememberPublicScroll();
  if(page==='identity-view')page='identity';
  const screen=document.querySelector('main')?.dataset.screenLabel;
  const labels={identity:'backPublicIdentity',find:'backFind',artifact:'backArtifact','identity-view':'backPublicIdentity',read:'historyBack',history:'versionHistory',content:'contentBack',artifacts:'artifactBack'};
  const route=location.hash.split('/')[1];
  const back=screen==='welcome'?'backHome':screen==='identity'?'backIdentity':labels[route];
  const oldURL=location.href;
  history.pushState(back?{ownwordBack:back}:null,'', '#/'+page+(id?'/'+encodeURIComponent(id):'')+(tail?'/'+tail:''));
  window.dispatchEvent(new HashChangeEvent('hashchange',{oldURL,newURL:location.href}));
}
function publicBackLabel(fallback,connected) {const label=history.state?.ownwordBack||fallback;return typeof connected==='boolean'&&['backIdentity','backHome'].includes(label)?(connected?'backIdentity':'backHome'):label;}
function returnFromPublic(fallback) {if(history.state?.ownwordBack)history.back();else fallback();}
window.ArtifactBack=ArtifactBack;
function BrandMark() {
  return <img className="brand-mark" src="brand/ownword-mark.svg" width="32" height="32" alt="" aria-hidden="true" />;
}
function LoadingMark({small = false, label}) {
  return <div className={`brand-loading ${small ? 'small' : ''}`} role={label ? 'status' : undefined} aria-label={label} aria-hidden={label ? undefined : true}><BrandMark /></div>;
}

// 业务适配只转换调用属性，不读取或重写官方组件内部结构。
function Button({children,onClick,variant='secondary',className='',iconOnly=false,tooltip=true,disabled,fillStyle,style,UNSAFE_style:unsafeStyle,...props}) {
  const toggle=typeof props['aria-pressed']==='boolean';
  const selected=props['aria-pressed']===true;
  const Component=toggle?S2.ToggleButton:iconOnly||variant==='quiet'?S2.ActionButton:S2.Button;
  const label=props.title||props['aria-label'];
  const classes=className.split(/\s+/).filter(n=>n&&!/^s2d-button/.test(n)).join(' ');
  delete props['aria-pressed'];
  const parts=React.Children.toArray(children);
  const icons=parts.filter(child=>React.isValidElement(child)&&child.type===UiIcon);
  const labels=parts.filter(child=>!icons.includes(child));
  const layoutStyle={minHeight:44,minWidth:iconOnly?44:undefined,alignItems:'center',...style,...unsafeStyle};
  const button=<Component {...props} size="M" title={iconOnly?undefined:props.title} UNSAFE_className={'ow-control '+classes} UNSAFE_style={layoutStyle} isDisabled={disabled} isSelected={toggle?selected:undefined} isQuiet={variant==='quiet'} variant={variant==='quiet'?undefined:variant} fillStyle={fillStyle||(variant==='secondary'?'outline':'fill')} onPress={onClick?event=>onClick({...event,currentTarget:event.target}):undefined}><span className="ownword-button-content">{icons}{labels.length>0&&<S2.Text><span className="ownword-button-label">{labels}</span></S2.Text>}</span></Component>;
  return tooltip&&iconOnly&&label?<S2.TooltipTrigger>{button}<S2.Tooltip>{label}</S2.Tooltip></S2.TooltipTrigger>:button;
}
function Field({errorKey,id,label,contextualHelp,value,onChange,multiline,error,required,maxLength,...props}) {
  const Component=multiline?S2.TextArea:S2.TextField;
  return <div className="field-wrap" data-field-error={error?errorKey:undefined}><Component {...props} id={id} label={label} value={value||''} onChange={onChange} isRequired={required} maxLength={maxLength} isInvalid={!!error} errorMessage={error||undefined} validationBehavior="aria" contextualHelp={contextualHelp} styles={fullWidth} UNSAFE_className="ownword-field"/></div>;
}
function ContentRowLink({children,className='',onClick,href='#',...props}) {
  return <a {...props} href={href} className={className.replace(/s2d-button(?:-quiet)?/g,'')} onClick={event=>{if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();onClick?.(event);}}>{children}</a>;
}
function Portrait({profile, large = false}) {
  const [imageFailed,setImageFailed]=React.useState(false);
  React.useEffect(()=>setImageFailed(false),[profile.image]);
  const initials=profile.name ? profile.name.split(' ').map(w => w[0]).slice(0, 2).join('') : '';
  return <div className={`portrait ${large ? 'large' : ''}`}>
    {profile.image && !imageFailed ? <img src={profile.image} alt={profile.name || 'Avatar'} onError={()=>setImageFailed(true)} /> : initials ? <span role="img" aria-label={profile.name}>{initials}</span> : <span className="portrait-placeholder" role="img" aria-label="Avatar"><UiIcon name="User"/></span>}
  </div>;
}
// 单一身份图像尺度；页面不再各自覆盖 .portrait 尺寸。
function IdentityAvatar({profile, size = 'md', className = ''}) {
  return <span className={'identity-avatar ' + className} data-size={size}><Portrait profile={profile}/></span>;
}
function identityHomeHash(bapId) {return '#/identity/' + encodeURIComponent(bapId);}
// 所有可点击的个人图像都回到该身份的公开主页；已在该主页时回到顶部并聚焦姓名。
function IdentityHomeLink({bapId, profile, size = 'md', label, className = '', children, onActivate, onClick, ...props}) {
  const href = identityHomeHash(bapId);
  const accessible = label || profile?.name || 'Homepage';
  function activate(event) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onClick?.(event);
    if (onActivate) {onActivate(event); return;}
    if (location.hash === href) {
      window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      document.querySelector('.homepage h1')?.focus({preventScroll: true});
      return;
    }
    openPublicRoute('identity', bapId);
  }
  return <a {...props} href={href} className={'identity-home-link ' + className} aria-label={accessible} title={accessible} onClick={activate}>{children || <IdentityAvatar profile={profile} size={size}/>}</a>;
}
function IdentitySummary({variant = 'public', profile, bapId, name, typeLabel, status, bio, primaryRecord, secondaryRecord, facts, nameAs = 'h2', nameTabIndex, actions, avatarLabel, avatarAction}) {
  const Name = nameAs;
  return <header className={'identity-summary identity-summary-' + variant}>
    <div className="identity-profile-head">
      <IdentityHomeLink bapId={bapId} profile={profile} size="xl" label={avatarLabel} className="identity-summary-avatar" data-action={avatarAction}/>
      <div className="identity-summary-main">
        <div className="identity-summary-title">
          <Name className="identity-summary-name" tabIndex={nameTabIndex}>{name}</Name>
          {typeLabel && <span className="profile-type">{typeLabel}</span>}
          {status}
        </div>
      </div>
      {actions && <div className="identity-summary-actions">{actions}</div>}
    </div>
    {primaryRecord && <div className="identity-profile-primary">{primaryRecord}</div>}
    {bio && <p className="identity-profile-bio">{bio}</p>}
    {secondaryRecord && <div className="identity-profile-secondary">{secondaryRecord}</div>}
    {facts && <div className="identity-profile-secondary">{facts}</div>}
  </header>;
}
function IdentityBapRecord({bapId,t,failCopy,target='identity-bap'}) {
  const [narrow,setNarrow]=React.useState(()=>matchMedia('(max-width:650px)').matches);
  React.useEffect(()=>{const query=matchMedia('(max-width:650px)'),sync=()=>setNarrow(query.matches);query.addEventListener('change',sync);return()=>query.removeEventListener('change',sync);},[]);
  return <ChainRecord variant="compact" primary={{label:'BAP ID',value:bapId,displayValue:narrow?OwnwordModel.shortIdentifier(bapId):undefined,kind:'bap',copyLabel:t('copyField').replace('{field}','BAP ID'),copyAction:target==='homepage-bap'?'copy-bap':undefined}} t={t} failCopy={failCopy} target={target}/>;
}
function IdentityArtifactRecord({bapId,artifactData,t,failCopy,onManage,onOpen,onDetails,target='identity-artifact'}) {
  const M=OwnwordArtifactModel,binding=M.current(artifactData,bapId),asset=artifactData.assets.find(item=>item.id===binding?.assetId),validity=M.bindingState(artifactData,binding),state=asset?M.numberState(asset):'',known=!artifactData.readFailure&&validity==='valid'&&['assigned','stable'].includes(state);
  const status=artifactData.readFailure?{state:'unknown',label:t('artifactAssociationUnavailable')}:known?{state:state==='stable'?'stable':'accepted',label:t('artifactNumber-'+state)}:{state:'unknown',label:t(binding?(validity==='unverified'?'artifactAssociationUnverified':'artifactAssociationInvalid'):'digitalIdNotSet')};
  const action=asset&&validity==='valid'?<Button variant="secondary" fillStyle="outline" className="btn-soft" UNSAFE_style={{minHeight:44}} onClick={()=>onOpen(asset.id)}><UiIcon name="FileText"/>{t('artifactView')}</Button>:!artifactData.readFailure&&(asset||onManage)?<Button variant="secondary" fillStyle="outline" className="btn-soft" UNSAFE_style={{minHeight:44}} onClick={()=>asset?onOpen(asset.id):onManage()}>{t(asset?(onDetails?'artifactView':'reviewAssociation'):'chooseDigitalId')}</Button>:null;
  const primary=known?{label:t('inscriptionNumber'),value:String(asset.number),displayValue:'#'+asset.number,kind:'number',status,copyLabel:t('artifactCopyNumber')}:{label:t('inscriptionNumber'),kind:'number',status};
  return <ChainRecord variant="compact" data-homepage-digital={known?state:undefined} primary={primary} actions={<div className="identity-record-actions">{action}{onDetails&&<Button variant="quiet" data-homepage-action="details" onClick={onDetails}>{t('detailsShort')}</Button>}</div>} t={t} failCopy={failCopy} target={target}/>;
}
function IdentityRecord({bapId, t, failCopy, children, action, className = '', displayValue, copyStyles}) {
  return <section className={'identity-record ' + className} aria-label={t('identityIdentifiers')}>
    <Identifier compact id={bapId} displayValue={displayValue} copyStyles={copyStyles} t={t} failCopy={failCopy}/>
    <div className="identity-record-main">{children}</div>
    {action && <div className="identity-record-action">{action}</div>}
  </section>;
}
function Dome({label}) {
  const [pulse, setPulse] = React.useState(0);
  const [lit, setLit] = React.useState(false);
  const dome = React.useRef(null);
  const frame = React.useRef(0);
  const glowTimer = React.useRef(0);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 减少动效时用静态高光替代位移：反馈仍可见，线条不移动。
  const pulseAt = (x, y) => {
    setPulse(p => p + 1);
    if (!reduced() || !dome.current) return;
    if (Number.isFinite(x) && Number.isFinite(y)) {
      dome.current.style.setProperty('--light-x', `${x}px`);
      dome.current.style.setProperty('--light-y', `${y}px`);
    }
    setLit(true);
    clearTimeout(glowTimer.current);
    glowTimer.current = setTimeout(() => setLit(false), 700);
  };
  React.useEffect(() => {
    // 页面级点击经事件转发到这里；主栏覆盖穹顶时仍能拨动。
    const play = event => pulseAt(event?.detail?.x, event?.detail?.y);
    window.addEventListener('ownword-vault', play);
    return () => {window.removeEventListener('ownword-vault', play); clearTimeout(glowTimer.current);};
  }, []);
  React.useEffect(() => {
    const leave = () => {cancelAnimationFrame(frame.current); setLit(false);};
    const move = e => {
      // Touch and reduced-motion users get the static state, never a moving light.
      if (reduced() || e.pointerType === 'touch') return leave();
      if (e.target.closest && e.target.closest('dialog, .preferences, .scenario-panel, .account-panel, .topbar, .footer')) return leave();
      const rect = dome.current.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return leave();
      cancelAnimationFrame(frame.current);
      // One CSS custom property pair per frame; the glyph work stays on the compositor.
      frame.current = requestAnimationFrame(() => {
        dome.current.style.setProperty('--light-x', `${x}px`);
        dome.current.style.setProperty('--light-y', `${y}px`);
        setLit(true);
      });
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerleave', leave);
    return () => {window.removeEventListener('pointermove', move); window.removeEventListener('pointerleave', leave); cancelAnimationFrame(frame.current);};
  }, []);
  return <div ref={dome} className="dome" aria-hidden="true" data-lit={lit ? 'true' : 'false'} onPointerDown={e => {const rect = dome.current?.getBoundingClientRect(); pulseAt(rect ? e.clientX - rect.left : NaN, rect ? e.clientY - rect.top : NaN);}}>
    <span className="sky-glow" aria-hidden="true"></span>
    <span className="vault" key={pulse} data-pulse={pulse > 0} aria-hidden="true">
      {Array.from({length: 7}, (_, i) => <span key={i} className="vault-line" style={{'--line': i}}></span>)}
    </span>
    <span className="vault-light" aria-hidden="true">
      {Array.from({length: 7}, (_, i) => <span key={i} className="light-line" style={{'--line': i}}></span>)}
    </span>
  </div>;
}
function useDismissable(open, onClose, ref, focusSelector='button') {
  React.useEffect(() => {
    if (!open) return undefined;
    // Escape and Tab-out are the keyboard equivalents of clicking away; the
    // dialog check keeps a modal confirmation in charge of its own dismissal.
    const pointer = e => {if (!document.querySelector('[role=dialog][aria-modal=true]') && ref.current && !ref.current.contains(e.target)) onClose();};
    const key = e => {
      if (e.key !== 'Escape' || document.querySelector('[role=dialog][aria-modal=true]')) return;
      onClose();
      (ref.current?.querySelector(focusSelector)||document.querySelector(focusSelector))?.focus();
    };
    const focusin = e => {if (ref.current && e.target instanceof Node && !ref.current.contains(e.target)) onClose();};
    document.addEventListener('pointerdown', pointer);
    document.addEventListener('keydown', key);
    document.addEventListener('focusin', focusin);
    return () => {
      document.removeEventListener('pointerdown', pointer);
      document.removeEventListener('keydown', key);
      document.removeEventListener('focusin', focusin);
    };
  }, [open, onClose, ref, focusSelector]);
}
function Modal({title,titleKey,children,onCancel,closeLabel,context='OWNWORD',returnFocus,size='M',contentClassName=''}) {
  React.useEffect(()=>()=>{if(returnFocus)requestAnimationFrame(()=>{if(returnFocus.isConnected&&!document.querySelector('[role="dialog"]'))returnFocus.focus({preventScroll:true});});},[returnFocus]);
  function flatten(nodes){return React.Children.toArray(nodes).flatMap(child=>React.isValidElement(child)&&child.type===React.Fragment?flatten(child.props.children):[child]);}
  const parts=flatten(children),actions=parts.filter(child=>React.isValidElement(child)&&child.props.className==='action-row');
  // S2 Dialog 的 Header 槽位与标题同行；把授权说明放在标题下方，标题可占满整行。
  return <S2.DialogContainer onDismiss={onCancel}><S2.Dialog size={size} isDismissible={!actions.length} aria-label={title} data-modal-title={titleKey||''}>
    <S2.Heading slot="title">{title}</S2.Heading>
    <S2.Content><div className={'ownword-dialog-content ' + contentClassName}>{context && <p className="ownword-dialog-context eyebrow">{context}</p>}{parts.filter(child=>!actions.includes(child))}</div></S2.Content>
    <S2.ButtonGroup>{actions.flatMap(child=>React.Children.toArray(child.props.children))}</S2.ButtonGroup>
  </S2.Dialog></S2.DialogContainer>;
}
function ContextHelp({label,children}) {
  return <span className="context-help-control"><S2.ContextualHelp aria-label={label}><S2.Heading slot="title">{label}</S2.Heading><S2.Content>{children}</S2.Content></S2.ContextualHelp></span>;
}
window.ContextHelp=ContextHelp;
function Toast({message, body, error, notice, storageError, t, onRetry, onDismiss, inline=false}) {
  const [visible, setVisible] = React.useState(true);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const dismissRef = React.useRef(onDismiss);
  dismissRef.current = onDismiss;
  const dismiss = () => {setVisible(false); dismissRef.current?.();};
  const paused = hovered || focused;
  // 错误与带操作的状态必须留在屏幕上，直到重试成功或用户显式关闭；非错误通知仍自动消失。
  const persistent = error || !!onRetry;
  React.useEffect(() => {
    if (paused || !visible || persistent) return;
    const timer = setTimeout(dismiss, 6000);
    return () => clearTimeout(timer);
  }, [paused, visible, persistent]);
  if (!visible) return null;
  return <div className={`toast ${error ? 'error-block' : 'notice'} ${!error && !onRetry ? 'toast-compact' : ''}${inline ? ' toast-inline' : ''}`} role={error ? 'alert' : 'status'}
    data-error={error && !storageError ? message : undefined} data-notice={notice}
    data-storage-error={storageError || undefined} data-paused={paused ? 'true' : 'false'}
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)} onBlurCapture={e => {if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);}}>
    <div className="toast-copy"><strong>{t(message)}</strong>{' '}{body && <p>{t(body)}</p>}</div>
    <div className="toast-actions">{onRetry && <Button onClick={onRetry} UNSAFE_style={inline ? {paddingInline:'8px',fontSize:'var(--ownword-font-label)'} : undefined}>{t('retry')}</Button>}<Button iconOnly variant="quiet" data-action="dismiss-toast" aria-label={t('close')} onClick={dismiss}><UiIcon name="Close"/></Button></div>
  </div>;
}
// 复制入口共享同一种 ActionButton 和反馈周期，布局不改变操作类型。
function CopyButton({label,feedback,t,...props}) {
  return <Button iconOnly variant="quiet" className="copy-button" aria-label={label} title={feedback==='copied'?t('copied'):label} UNSAFE_style={{minWidth:44,minHeight:44}} {...props}><UiIcon name={feedback==='copied'?'Checkmark':'Copy'}/></Button>;
}
function useCopyValue(value,failCopy) {
  const [feedback,setFeedback]=React.useState(''),timer=React.useRef(0),epoch=React.useRef(0);
  React.useEffect(()=>{setFeedback('');return()=>{epoch.current++;clearTimeout(timer.current);};},[value]);
  async function copy() {
    const request=++epoch.current;
    clearTimeout(timer.current);
    try {
      if(failCopy)throw new Error('Simulated clipboard failure');
      await navigator.clipboard.writeText(value);
      if(request!==epoch.current)return;
      setFeedback('copied');timer.current=setTimeout(()=>setFeedback(''),6000);
    } catch {if(request===epoch.current)setFeedback('copyFailed');}
  }
  return [feedback,copy];
}
function useShareUrl(value,failCopy) {
  const [feedback,setFeedback]=React.useState(''),[shared,setShared]=React.useState(false),timer=React.useRef(0);
  React.useEffect(()=>{setFeedback('');return()=>clearTimeout(timer.current);},[value]);
  async function copy() {
    try{if(failCopy)throw new Error('Simulated clipboard failure');await navigator.clipboard.writeText(value);setFeedback('copied');}
    catch{setFeedback('copyFailed');}
    clearTimeout(timer.current);timer.current=setTimeout(()=>setFeedback(''),6000);
  }
  async function share() {
    console.info('[Ownword share]',{system:!!navigator.share,url:value});
    if(navigator.share){try{await navigator.share({title:document.title,url:value});setShared(true);clearTimeout(timer.current);timer.current=setTimeout(()=>setShared(false),3000);return;}catch(error){if(error.name==='AbortError')return;}}
    await copy();
  }
  return {shared,share,copy,feedback};
}
function ShareButton({onCopy,onShare,label,t,shared=false,feedback='',...props}) {
  const canShare=typeof navigator.share==='function';
  const trigger=<S2.ActionButton isQuiet aria-label={label} title={shared?t('linkShared'):feedback==='copied'?t('linkCopied'):label} UNSAFE_className="header-icon-button" UNSAFE_style={{width:44,height:44,minWidth:44,minHeight:44,flexShrink:0}} data-action="share" {...props}><UiIcon name="Share"/></S2.ActionButton>;
  if(!canShare)return <S2.TooltipTrigger>{React.cloneElement(trigger,{onPress:onCopy})}<S2.Tooltip>{label}</S2.Tooltip></S2.TooltipTrigger>;
  return <S2.MenuTrigger><S2.TooltipTrigger>{trigger}<S2.Tooltip>{label}</S2.Tooltip></S2.TooltipTrigger><S2.Menu aria-label={label} onAction={key=>key==='copy'?onCopy():onShare()}><S2.MenuItem id="copy" data-action="share-copy"><S2.Text>{t('readerCopyLink')}</S2.Text></S2.MenuItem><S2.MenuItem id="system" data-action="share-system"><S2.Text>{t('shareVia')}</S2.Text></S2.MenuItem></S2.Menu></S2.MenuTrigger>;
}
function Identifier({id, t, failCopy = false, label = 'BAP ID', contextualHelp, copyLabel = 'copyBap', target = 'bap', displayValue, className = '', compact = false, copyStyles}) {
  const [feedback,copy]=useCopyValue(id,failCopy),labelId=React.useId();
  const [narrow,setNarrow]=React.useState(()=>matchMedia('(max-width:650px)').matches);
  React.useEffect(()=>{const query=matchMedia('(max-width:650px)'),sync=()=>setNarrow(query.matches);query.addEventListener('change',sync);return()=>query.removeEventListener('change',sync);},[]);
  const shown=displayValue ?? (compact && narrow ? OwnwordModel.shortIdentifier(id) : id);
  const copyName=copyLabel==='artifactCopyFull'?t('copyField').replace('{field}',label):t(copyLabel);
  return <div role="group" aria-labelledby={labelId} className={'identifier '+className+(compact?' identifier-compact':'')+(feedback==='copyFailed'?' copy-failed':'')}>
    <div className="identifier-top"><div className="field-label-row"><span id={labelId} className="eyebrow">{label}</span>{contextualHelp}</div><span className="copy-feedback" role="status" data-copy-target={target} data-copy-feedback={feedback || ""}>{feedback ? t(feedback==='copyFailed'?'copyManually':feedback) : ''}</span></div>
    <div className="identifier-value"><code title={id} aria-label={shown!==id?id:undefined}>{feedback==='copyFailed'?id:shown}</code><CopyButton styles={copyStyles} data-action={'copy-' + target} onClick={copy} label={copyName} feedback={feedback} t={t}/></div>
  </div>;
}
function LegacyChainRecord({transaction, bapId, t, failCopy, target = 'tx'}) {
  return <>
    {transaction&&bapId&&<IdentitySignatureProof bapId={bapId} signer={transaction.blockHeight?OwnwordArtifactModel.historicalSignerFor(bapId):OwnwordArtifactModel.signerFor(bapId)} signature={transaction.signature||'unverified'} keyEpoch={transaction.blockHeight?'historical-key-at-creation':'effective-at-signing'} t={t} failCopy={failCopy}/>}
    <dl className="chain-facts">
      <div><dt>{t('blockHeight')}</dt><dd data-chain="block">{transaction && transaction.blockHeight ? transaction.blockHeight.toLocaleString('en-US') : t('pendingBlock')}</dd></div>
      <div><dt>{t('confirmation')}</dt><dd data-chain="confirmation">{t(transaction && (transaction.confirmations > 0 || transaction.blockHeight != null) ? 'confirmed' : 'pendingConfirmation')}</dd></div>
    </dl>
    {transaction ? <Identifier id={transaction.txid} label={t('publicationTx')} copyLabel="copyTx" target={target} t={t} failCopy={failCopy} /> : <p className="hint">{t('recordUnavailable')}</p>}
  </>;
}
function IdentityCard({profile, id, t, failCopy, transaction, rotating, setRotating, angle, setAngle, artifactData, onOpenArtifact, nameFallback}) {
  const drag = React.useRef(null);
  const [recordOpen, setRecordOpen] = React.useState(false);
  const [profileOpen, setProfileOpen] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  React.useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  // 减少动态效果时停止自动摆动，手动翻面仍可用。
  React.useEffect(() => {if (reducedMotion) setRotating(false);}, [reducedMotion, setRotating]);
  const normalized = ((angle % 360) + 360) % 360;
  // The back face is only exposed while the card is turned past 90 degrees;
  // auto-rotation keeps the front in the accessibility tree.
  const back = normalized > 90 && normalized < 270;
  function flipCard() {
    setRotating(false);
    // 按最短路径转向另一面，避免拖动多圈后点击按钮时整圈回转。
    const target = back ? 0 : 180;
    setAngle(angle + ((target - normalized + 540) % 360) - 180);
  }
  return <div className="identity-stage">
    <div className="identity-identifiers public-identifiers" role="region" aria-label={t('identityIdentifiers')}><Identifier id={id} t={t} failCopy={failCopy}/><ArtifactSummary data={artifactData} bapId={id} t={t} readOnly onOpen={onOpenArtifact}/></div>
    <div className="card-controls"><Button data-action="flip-card" aria-controls="identity-card-object" onClick={flipCard}>{t(back ? 'flipToFront' : 'flipToBack')}</Button></div>
    <div id="identity-card-object" className="identity-object" onPointerDown={e => {if (e.target.closest('button')) return; drag.current = {x: e.clientX, angle}; setRotating(false); e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e => {if (drag.current) setAngle(drag.current.angle + (e.clientX - drag.current.x) * .35);}} onPointerUp={() => {drag.current = null;}} onPointerCancel={() => {drag.current = null;}}>
      <div className={`identity-sculpture ${rotating ? 'rotating' : ''}`} data-face={back ? 'back' : 'front'} style={{'--angle': `${angle}deg`}} onAnimationEnd={e => {if (e.target === e.currentTarget && e.animationName === 'identity-turn') setRotating(false);}}>
        <div className="plate-depth" aria-hidden="true"></div>
        <article className="identity-plate plate-front" aria-hidden={back} inert={back ? '' : undefined}>
          <div className="plate-top"><span className="wordmark-small"><BrandMark />ownword</span><span className="eyebrow">{t('publicIdentity')}</span></div>
          <div className="plate-person"><Portrait profile={profile} large /><span className="profile-type">{t(profile.type)}</span><h2>{profile.name||nameFallback}</h2><p className="bio">{profile.bio || t('noBio')}</p></div>
          <div className="plate-id"><span>BAP ID</span><code>{id}</code></div>
          <div className="plate-foot"><span>{t('ownedByYou')}</span><span>OWNWORD</span></div>
        </article>
        <article className="identity-plate plate-back" aria-hidden={!back} inert={!back ? '' : undefined}>
          <div className="plate-top"><span className="wordmark-small"><BrandMark />ownword</span><span className="eyebrow">{t('chainRecord')}</span></div>
          <div className="chain-heading"><h2>{t('identityPublication')}</h2><p>{profile.name}</p></div>
          <div className="plate-chain-summary"><S2.StatusLight variant={transaction?.blockHeight?'positive':'neutral'}>{t(transaction?.blockHeight?'confirmed':'pendingConfirmation')}</S2.StatusLight><div><span>{t('blockHeight')}</span><strong>{transaction?.blockHeight?.toLocaleString('en-US')||t('pendingBlock')}</strong></div><div><span>{t('publicationTx')}</span><code>{transaction?.txid||t('recordUnavailable')}</code></div></div>
          <div className="plate-foot"><span>BSV</span></div>
        </article>
      </div>
    </div>
    <div className="object-shadow" aria-hidden="true"></div>
    <div className="profile-disclosure">
      <Button variant="quiet" className="disclosure-toggle" data-action="toggle-full-profile" aria-expanded={profileOpen} aria-controls="public-profile-details" onClick={() => setProfileOpen(value => !value)}>{t(profileOpen ? 'hideFullProfile' : 'viewFullProfile')}<UiIcon name="ChevronDown"/></Button>
      <div id="public-profile-details" hidden={!profileOpen}>
        {profileOpen && <><h2>{profile.name||nameFallback}</h2><p className="bio">{profile.bio || t('noBio')}</p></>}
      </div>
    </div>
    <div className="chain-disclosure">
      <Button variant="quiet" className="disclosure-toggle" data-action="toggle-chain-record" aria-expanded={recordOpen} aria-controls="chain-record-details" onClick={() => setRecordOpen(value => !value)}>{t(recordOpen ? 'hideChainRecord' : 'viewChainRecord')}<UiIcon name="ChevronDown"/></Button>
      <div id="chain-record-details" hidden={!recordOpen}>
        {recordOpen && <LegacyChainRecord bapId={id} transaction={transaction} t={t} failCopy={failCopy} target="tx-details" />}
      </div>
    </div>
  </div>;
}
Object.assign(window, {S2, BrandMark, LoadingMark, Button, Field, Portrait, IdentityAvatar, IdentityHomeLink, IdentitySummary, IdentityBapRecord, IdentityArtifactRecord, IdentityRecord, Dome, Modal, Toast, CopyButton, useCopyValue, Identifier, IdentityCard, useDismissable});

function IdentitySignatureProof({bapId,signer,signature='unverified',keyEpoch,t,failCopy}) {
  return <div className="identity-signature-proof" data-identity-signature={signature}><p>{t('artifactProof-'+signature)}</p><Identifier compact id={bapId} label={t('artifactOperationIdentity')} t={t} failCopy={failCopy}/>{signer&&<Identifier compact id={signer} label={t('artifactSigner')} copyLabel="artifactCopyFull" target="signer" t={t} failCopy={failCopy}/>}<p className="hint">{t(keyEpoch==='historical-key-at-creation'?'artifactHistoricalKey':'artifactEffectiveKey')}</p></div>;
}
window.IdentitySignatureProof=IdentitySignatureProof;

// 不同内容集合共用官方 Tabs；业务层提供标题、计数与当前视图。
function SectionTabs({items,value,onChange,label,heading,help,actions,density='regular',className='',children}) {
  return <S2.Tabs aria-label={label} selectedKey={value} onSelectionChange={onChange} density={density} UNSAFE_className={'section-tabs '+className}>
    <div className="section-tabs-heading">
      {heading&&<h2>{heading}</h2>}
      <div className="section-tab-options"><S2.TabList>{items.map(item=><S2.Tab key={item.id} id={item.id} data-action={item.action}>{item.label}</S2.Tab>)}</S2.TabList></div>
      {actions}
      {help}
    </div>
    {items.map(item=><S2.TabPanel key={item.id} id={item.id}>{item.id===value?children:null}</S2.TabPanel>)}
  </S2.Tabs>;
}

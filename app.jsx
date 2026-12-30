const words = window.OwnwordCopy;
function App() {
  const {initial, reducer, validate, hasProfileChanges, countGraphemes, ids} = OwnwordModel;
  const {useDismissable} = window;
  const [state, dispatch] = React.useReducer(reducer, undefined, initial);
  React.useEffect(()=>{const root=document.getElementById('root');root.dataset.ready='true';root.removeAttribute('aria-busy');document.getElementById('boot-status').hidden=true;},[]);
  const pref = (key, fallback) => {try {return localStorage.getItem(`ownword-astra-${key}`) || fallback;} catch {return fallback;}};
  const [locale, setLocale] = React.useState(() => pref('locale', 'en') === 'zh' ? 'zh' : 'en');
  const [theme, setTheme] = React.useState(() => pref('theme', 'light') === 'dark' ? 'dark' : 'light');
  const [scenario, setScenario] = React.useState('existing');
  const contentRef = React.useRef(null);
  const artifactRef = React.useRef(null);
  const pendingWorkspaceNavigation=React.useRef(null);
  const pendingHomepageTarget=React.useRef(null),[homepageResume,setHomepageResume]=React.useState(null);
  React.useEffect(()=>{if(pendingHomepageTarget.current&&state.published&&!state.incomplete&&!state.busy){const goal=pendingHomepageTarget.current;pendingHomepageTarget.current=null;setHomepageResume(goal);openPublicRoute('identity',goal.target);}},[state.published,state.incomplete,state.busy]);
  const [lab, setLab] = React.useState(false);
  const [markdownState, setMarkdownState] = React.useState(window.OwnwordEditorTools?.renderMarkdown ? 'ready' : 'idle');
  const [markdownAttempt, setMarkdownAttempt] = React.useState(0);
  React.useEffect(() => {
    if (state.page !== 'content') return;
    let active = true;
    setMarkdownState('loading');
    window.loadMarkdown().then(() => {if (active) setMarkdownState('ready');}, () => {if (active) setMarkdownState('error');});
    return () => {active = false;};
  }, [state.page, markdownAttempt]);
  const artifactStore = useArtifactStore(state.page==='artifacts'||lab);
  const [homepageSettings,setHomepageSettings]=React.useState(OwnwordHomepageModel.defaults);
  const [contentSettings, setContentSettings] = React.useState(OwnwordContentModel.defaultScenarios);
  const [nextResult, setNextResult] = React.useState('success');
  const [accountEvent, setAccountEvent] = React.useState('none');
  const [prefs, setPrefs] = React.useState(false);
  const [menuOpen,setMenuOpen]=React.useState(false);
  // 窄屏欢迎页把错误反馈内联在 CTA 下方，避免固定 Toast 永久盖住页脚信任文案与 Interactive prototype。
  const [inlineToastViewport,setInlineToastViewport]=React.useState(()=>matchMedia('(max-width:920px)').matches);
  React.useEffect(()=>{const query=matchMedia('(max-width:920px)'),sync=()=>setInlineToastViewport(query.matches);query.addEventListener('change',sync);return()=>query.removeEventListener('change',sync);},[]);
  const prefsTrigger=React.useRef(null),prefsPanel=React.useRef(null);
  function closePrefs(returnFocus=true){setPrefs(false);if(returnFocus)requestAnimationFrame(()=>prefsTrigger.current?.focus({preventScroll:true}));}
  React.useEffect(()=>{
    if(!prefs)return undefined;
    const frame=requestAnimationFrame(()=>prefsPanel.current?.focus({preventScroll:true}));
    const key=event=>{if(event.key!=='Escape'||document.querySelector('[role=dialog][aria-modal=true]'))return;event.preventDefault();event.stopPropagation();closePrefs(true);};
    document.addEventListener('keydown',key,true);
    return ()=>{cancelAnimationFrame(frame);document.removeEventListener('keydown',key,true);};
  },[prefs]);
  const labRef=React.useRef(null),labLeave=React.useRef(0);
  useDismissable(lab,()=>setLab(false),labRef,'[data-action=prototype-settings]');
  React.useEffect(()=>()=>clearTimeout(labLeave.current),[]);
  function closeNavigation(){setMenuOpen(false);setPrefs(false);}
  function leaveMatrixRoute(){if(location.hash==='#/button-matrix'){history.replaceState(null,'',location.pathname+location.search);setNavigationHash('');}}
  const [validationShown, setValidationShown] = React.useState(false);
  const [imageError, setImageError] = React.useState('');
  const [failCopy, setFailCopy] = React.useState(false);
  const [storageError, setStorageError] = React.useState(false);
  const firstPaint = React.useRef(true);
  const pendingResult = React.useRef(false);
  const operationScenario = React.useRef('new');
  const currentState = React.useRef(state);
  currentState.current = state;
  const t = key => (words[locale][key] || words.en[key] || key);
  const privatePageTitle={resolving:'resolving','resolve-error':'resolveFailed',setup:state.incomplete?'complete':'setupHeading',review:'reviewHeading',ready:'ready',edit:'editHeading',security:'identitySecurity','rotation-review':'rotationReview','rotation-complete':'rotationCompleted'}[state.page];
  const bapId = ids[state.account];
  const formPage = state.page === 'setup' || state.page === 'edit';
  const editing = state.page === 'edit';
  const dirty = hasProfileChanges(state);
  const noChanges = state.published && !dirty;
  const errors = validationShown ? validate(state.draft) : {};


  React.useEffect(() => {
    document.documentElement.dataset.colorScheme = theme;
    document.documentElement.style.colorScheme = theme;
    document.documentElement.style.setProperty('--s2-color-scheme',theme);
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    try {localStorage.setItem('ownword-astra-locale', locale); localStorage.setItem('ownword-astra-theme', theme);} catch {setStorageError(true);}
  }, [locale, theme]);
  React.useEffect(() => {
    if (!state.busy) return;
    const epoch = state.epoch;
    const timer = setTimeout(() => {
      if (state.busy === 'resolving') dispatch({type: 'RESOLVED', scenario: operationScenario.current, epoch});
      else dispatch({type: 'RESULT', operation: state.busy, fail: pendingResult.current, epoch});
    }, state.busy === 'resolving' ? (new URLSearchParams(location.search).get('slow')==='1' ? 2400 : 850) : 1500);
    return () => clearTimeout(timer);
  }, [state.busy, state.epoch]);
  React.useEffect(() => {
    console.info('[Ownword prototype]', {page: state.page, wallet: state.wallet ? 'connected' : 'disconnected', operation: state.busy || state.modal || 'none', account: state.account, notice: state.notice, error: state.error, epoch: state.epoch});
    setValidationShown(false); setImageError('');
    // 页面切换回到顶部并聚焦标题，避免沿用上一页的滚动位置。
    // 首次加载保留默认焦点，让 Tab 从跳转链接和页头开始。
    if (firstPaint.current) {firstPaint.current = false; return;}
    if (!state.modal) {
      window.scrollTo({top: 0, behavior: 'instant'});
      document.querySelector('main h1')?.focus({preventScroll: true});
    }
  }, [state.page, state.epoch]);
  React.useEffect(() => {
    const block = e => {if (dirty && (formPage || state.page === 'review')) {e.preventDefault(); e.returnValue = '';}};
    window.addEventListener('beforeunload', block); return () => window.removeEventListener('beforeunload', block);
  }, [dirty, formPage, state.page]);
  React.useEffect(() => {
    const restoreHome=()=>{if(!location.hash||location.hash==='#/')dispatch({type:'GO',page:currentState.current.wallet?(currentState.current.published?'identity':'setup'):'welcome'});};
    window.addEventListener('hashchange',restoreHome);return()=>window.removeEventListener('hashchange',restoreHome);
  }, []);
  React.useEffect(() => {
    const activate = () => {if (!OwnwordHomepageModel.publicRoute(location.hash) && /^#\/(content|write|review|publish|read|history|media)(\/|$)/.test(location.hash)) dispatch({type: 'GO', page: 'content'});};
    activate(); window.addEventListener('hashchange', activate);
    return () => window.removeEventListener('hashchange', activate);
  }, []);
  React.useEffect(() => {if (!state.busy && !OwnwordHomepageModel.publicRoute(location.hash) && /^#\/(content|write|review|publish|read|history|media)(\/|$)/.test(location.hash)) dispatch({type: 'GO', page: 'content'});}, [state.busy, state.wallet, state.published]);
  React.useEffect(() => {
    const activate = () => {if (/^#\/(artifacts|artifact(?:-[a-z]+)?|find|identity-view)(\/|$)/.test(location.hash)) dispatch({type:'GO',page:'artifacts'});};
    activate();window.addEventListener('hashchange',activate);return()=>window.removeEventListener('hashchange',activate);
  }, []);
  React.useEffect(()=>{if(!state.busy&&/^#\/(artifacts|artifact(?:-[a-z]+)?|find|identity-view)(\/|$)/.test(location.hash))dispatch({type:'GO',page:'artifacts'});},[state.busy,state.wallet,state.published]);
  React.useEffect(()=>{const redirect=()=>{if(location.hash.startsWith('#/identity-view/')){history.replaceState(history.state,'',location.hash.replace('#/identity-view/','#/identity/'));window.dispatchEvent(new HashChangeEvent('hashchange'));}};redirect();window.addEventListener('hashchange',redirect);return()=>window.removeEventListener('hashchange',redirect);},[]);
  React.useEffect(()=>{const activate=()=>{if(OwnwordHomepageModel.publicRoute(location.hash))dispatch({type:'GO',page:'homepage'});};activate();window.addEventListener('hashchange',activate);return()=>window.removeEventListener('hashchange',activate);},[]);
  React.useEffect(()=>{if(!state.busy&&OwnwordHomepageModel.publicRoute(location.hash))dispatch({type:'GO',page:'homepage'});},[state.busy,state.wallet,state.published]);
  function openArtifacts(page='artifacts',id='') {if(buttonMatrix){closeNavigation();const hash=page==='find'?'#/find':'';history.replaceState(null,'',location.pathname+location.search+hash);setNavigationHash(hash);dispatch({type:'GO',page:'artifacts'});return;}rememberPublicScroll();closeNavigation();const action=()=>artifactRef.current?.go(page,id);if((formPage||state.page==='review')&&dirty){pendingWorkspaceNavigation.current={action,page:'artifacts'};dispatch({type:'DISCARD_ASK',page:'artifacts'});return;}if(state.page==='content')contentRef.current?.leave(action);else action();}
  React.useEffect(()=>{if(!state.modal&&pendingWorkspaceNavigation.current){const pending=pendingWorkspaceNavigation.current;pendingWorkspaceNavigation.current=null;if(state.page===pending.page)pending.action();}},[state.modal,state.page]);
  function openContent(){if(buttonMatrix){closeNavigation();leaveMatrixRoute();dispatch({type:'GO',page:'content'});return;}rememberPublicScroll();closeNavigation();const action=()=>contentRef.current?.go('content');if((formPage||state.page==='review')&&dirty){pendingWorkspaceNavigation.current={action,page:'content'};dispatch({type:'DISCARD_ASK',page:'content'});return;}if(state.page==='artifacts')artifactRef.current?.leave(action);else action();}
  function navigate(page) {
    if(buttonMatrix){closeNavigation();leaveMatrixRoute();dispatch({type:'GO',page});return;}
    closeNavigation();
    if(OwnwordHomepageModel.publicRoute(location.hash)){rememberPublicScroll();history.pushState(null,'',location.pathname+location.search);}
    if(state.page==='artifacts'){artifactRef.current?.leave(()=>{history.pushState(null,'',location.pathname+location.search);dispatch({type:'GO',page});});return;}
    if (state.page === 'content') {contentRef.current?.leave(() => {history.pushState(null, '', location.pathname + location.search); dispatch({type: 'GO', page});}); return;}
    setPrefs(false);
    if ((formPage || state.page === 'review') && dirty) dispatch({type: 'DISCARD_ASK', page});
    else if (page === 'welcome' && state.wallet) disconnect();
    else dispatch({type: 'GO', page});
  }
  function resolveAgain() {operationScenario.current = scenario === 'missing' ? 'new' : scenario; dispatch({type: 'RETRY_RESOLVE'});}
  function switchAccount(forced = false) {leaveMatrixRoute();pendingHomepageTarget.current=null;setHomepageResume(null);const perform = () => {operationScenario.current = 'existing'; setPrefs(false); dispatch({type: 'SWITCH'});}; if (forced === true) perform(); else if(state.page==='artifacts')artifactRef.current?.leave(perform);else contentRef.current?.leave(perform);}
  function disconnect(forced = false) {leaveMatrixRoute();pendingHomepageTarget.current=null;setHomepageResume(null);closeNavigation();const perform = () => {setPrefs(false); dispatch({type: 'DISCONNECT'});}; if (forced === true) perform(); else if(state.page==='artifacts')artifactRef.current?.leave(perform);else contentRef.current?.leave(perform);}
  // 首屏穹顶被主栏覆盖，点击经这里转发给 Dome；不拦截选择与默认行为。
  function pulseHero(event) {
    if (state.page !== 'welcome' || event.button !== 0) return;
    if (event.target.closest?.('button,a,input,textarea,select,label,summary,[role=dialog],[role=menu],.topbar,.scenario-panel,.footer')) return;
    const dome = document.querySelector('.dome');
    if (!dome) return;
    const rect = dome.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
    window.dispatchEvent(new CustomEvent('ownword-vault', {detail: {x, y}}));
  }
  // 演练配置只决定下一次操作，不进入产品状态或签名输入。
  function confirmConnection() {
    operationScenario.current = scenario;
    const failed = nextResult === 'failure' || scenario === 'missing';
    setNextResult('success');
    dispatch({type: failed ? 'CONNECT_FAILED' : 'CONNECTED'});
  }
  function approveOperation() {
    pendingResult.current = nextResult === 'failure';
    setNextResult('success');
    dispatch({type: 'PROCESS', operation: state.modal});
  }
  function resetSession() {
    setNextResult('success'); setAccountEvent('none'); setFailCopy(false);
    disconnect();
  }
  React.useEffect(() => {
    if (!state.wallet || accountEvent === 'none') return;
    const [action, phase] = accountEvent.split('-');
    const active = phase === 'confirm'
      ? ['create', 'save', 'rotate'].includes(state.modal)
      : ['create', 'save', 'rotate'].includes(state.busy);
    if (!active) return;
    const epoch = state.epoch;
    const timer = setTimeout(() => {
      if (currentState.current.epoch !== epoch) return;
      setAccountEvent('none');
      console.info('[Ownword prototype] account event', {action, phase, epoch});
      if (action === 'switch') switchAccount(true); else disconnect(true);
    }, phase === 'confirm' ? 1200 : 600);
    return () => clearTimeout(timer);
  }, [accountEvent, state.wallet, state.modal, state.busy, state.epoch]);
  function checkForm() {
    if (noChanges) return;
    const found = validate(state.draft); setValidationShown(true);
    if (Object.values(found).some(Boolean)) {
      // 校验失败时把焦点与完整错误说明移到底部固定动作栏上方，避免字段落在操作栏背后看不见。
      setTimeout(() => {
        const field = document.querySelector('[aria-invalid="true"]');
        if (!field) return;
        field.focus({preventScroll: true});
        field.scrollIntoView({block: 'center', behavior: 'instant'});
      }, 0);
      return;
    }
    dispatch({type: 'REVIEW'});
  }
  async function chooseFile(files) {
    const file = files?.[0];
    if (!file) return;
    const capturedEpoch = state.epoch;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {setImageError('invalidImage'); return;}
    const url = URL.createObjectURL(file);
    try {
      const picture = new Image(); picture.src = url; await picture.decode();
      // A local blob URL is preview-only; no upload/API contract is invented.
      if (currentState.current.epoch !== capturedEpoch) {URL.revokeObjectURL(url); return;}
      dispatch({type: 'DRAFT', field: 'image', value: url}); setImageError('');
    } catch {URL.revokeObjectURL(url); setImageError('invalidImage');}
  }
  function heading(k, subtitle, eyebrow) {return <div className="page-heading">{eyebrow && <p className="eyebrow">{t(eyebrow)}</p>}<h1 className="task-title" tabIndex="-1">{t(k)}</h1><p>{t(subtitle)}</p></div>;}
  const [navigationHash,setNavigationHash]=React.useState(location.hash);
  React.useEffect(()=>{const update=()=>setNavigationHash(location.hash);window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update);},[]);
  const publicRoute=OwnwordHomepageModel.publicRoute(navigationHash);
  const shareRoute=navigationHash.startsWith('#/share/');
  const buttonMatrix=navigationHash==='#/button-matrix';
  const findRoute=navigationHash.startsWith('#/find');
  const demoMode=publicRoute&&new URLSearchParams(location.search).get('demo')==='1';
  React.useEffect(()=>{if(publicRoute&&!demoMode)setLab(false);},[publicRoute,demoMode]);
  const publicShareUrl=React.useMemo(()=>{
    if(!publicRoute)return '';
    const base=location.origin+location.pathname;
    const content=navigationHash.match(/^#\/(?:content|share)\/([^/?#]+)/);
    return content?base+'#/share/'+content[1]:base+navigationHash;
  },[publicRoute,navigationHash]);
  const {shared:publicShareShared,share:sharePublic,copy:copyPublic,feedback:publicShareFeedback}=useShareUrl(publicShareUrl,failCopy);
  // 工作区触发器只显示稳定的工作区名；页面状态与错误留在 main 的 h1 与 alert 中。
  const workspacePages = ['identity','public','setup','review','ready','edit','security','rotation-review','rotation-complete','resolving','resolve-error'];
  const workspaceName = buttonMatrix ? 'pageTitleButtonMatrix' : state.page === 'content' ? 'workspaceContent' : state.page === 'artifacts' ? (navigationHash.startsWith('#/find') ? 'artifactFind' : 'workspaceArtifacts') : workspacePages.includes(state.page) ? 'workspaceIdentity' : 'workspaceIdentity';
  const activeMenuItem = buttonMatrix ? null : state.page === 'content' ? 'content' : state.page === 'artifacts' ? (navigationHash.startsWith('#/find') ? 'find' : 'artifacts') : workspacePages.includes(state.page) ? 'identity' : null;
  let tagTitle = '';
  try { tagTitle = decodeURIComponent(navigationHash.split('/')[2] || ''); } catch { tagTitle = ''; }
  const routeTitle = (() => {
    const brand = t('brandTitle');
    if (publicRoute) {
      if (navigationHash.startsWith('#/content/') || navigationHash.startsWith('#/share/')) return `${t('readerPublic')} · ${brand}`;
      if (navigationHash.startsWith('#/tag/')) return `${t('tagResults')}${tagTitle ? ' #' + tagTitle : ''} · ${brand}`;
      return `${t('publicIdentity')} · ${brand}`;
    }
    if (buttonMatrix) return `${t('pageTitleButtonMatrix')} · ${brand}`;
    if (state.page === 'welcome') return brand;
    if (state.page === 'identity') return [state.profile.name, t('myIdentity'), brand].filter(Boolean).join(' · ');
    if (state.page === 'content') {
      if (/^#\/read\//.test(navigationHash)) return `${t('readerPublic')} · ${brand}`;
      if (/^#\/history\//.test(navigationHash)) return `${t('versionHistory')} · ${brand}`;
      return `${t('myContent')} · ${brand}`;
    }
    if (state.page === 'artifacts') {
      if (navigationHash.startsWith('#/find')) return `${t('artifactFindTitle')} · ${brand}`;
      if (navigationHash.startsWith('#/artifact/')) return `${t('artifactDetailTitle')} · ${brand}`;
      return `${t('myArtifacts')} · ${brand}`;
    }
    if (privatePageTitle) return `${t(privatePageTitle)} · ${brand}`;
    return `${t('publicIdentity')} · ${brand}`;
  })();
  React.useEffect(() => { document.title = routeTitle; }, [routeTitle]);
  const isFlow = ['setup', 'review', 'ready'].includes(state.page);
  const toastError = state.page !== 'resolve-error' ? state.error : '';
  const toastMessage = toastError || (storageError ? 'persistFailed' : state.notice);
  const toastBody = toastError ? (toastError === 'connectFailed' ? 'connectFailedBody' : toastError === 'rotationFailed' ? 'rotationFailedBody' : 'operationFailedBody')
    : '';
  const retryError = toastError ? () => dispatch(toastError === 'connectFailed'
    ? {type: 'CONNECT'} : toastError === 'rotationFailed' ? {type:'ROTATION_REVIEW'} : {type: 'AUTHORIZE', operation: toastError === 'createFailed' ? 'create' : 'save'}) : undefined;
  const inlineWelcomeToast = inlineToastViewport && state.page === 'welcome' && !!toastMessage;
  const toastElement = toastMessage ? <Toast key={toastMessage + ':' + state.epoch} message={toastMessage} body={toastBody} error={!!(toastError || storageError)} notice={!toastError && !storageError ? state.notice : undefined} storageError={!toastError && storageError} t={t} onRetry={retryError} inline={inlineWelcomeToast} onDismiss={() => {
      if (storageError && !toastError) setStorageError(false);
      if (!toastError && !storageError) dispatch({type: 'CLEAR_NOTICE', notice: state.notice, epoch: state.epoch});
    }} /> : null;
  return <S2.Provider locale={locale==='zh'?'zh-CN':'en-US'} colorScheme={theme} background="base"><div className={`app page-${buttonMatrix?'button-matrix':state.page}${publicRoute?' public-route':''}${shareRoute?' share-route':''}${findRoute?' find-route':''}`}>
    <>
    <a className="skip-link" href="#main">{locale === 'en' ? 'Skip to content' : '跳至正文'}</a>
    {!shareRoute&&<header className="topbar"><div className="topbar-inner">
      <Button variant="quiet" className="brand" aria-label="ownword" UNSAFE_style={{minWidth:44,minHeight:44,flexShrink:0}} onClick={() => navigate(state.wallet ? (state.published ? 'identity' : 'setup') : 'welcome')}><BrandMark /><span className="brand-wordmark">ownword</span></Button>
      <div className="header-tools">{publicRoute?<>
        <Button variant="quiet" className="public-find" UNSAFE_style={{minHeight:44,minWidth:44,flexShrink:0}} onClick={()=>openArtifacts('find')}>{t('artifactFind')}</Button>
        <ShareButton data-action="public-share" onCopy={copyPublic} onShare={sharePublic} shared={publicShareShared} feedback={publicShareFeedback} label={t('share')} t={t}/>
        <span className="sr-only" role="status" data-public-share-status={publicShareShared?'shared':publicShareFeedback}>{publicShareShared?t('linkShared'):publicShareFeedback?t(publicShareFeedback==='copied'?'linkCopied':'copyManually'):''}</span>
      </>:state.wallet?<div className="workspace-switcher">
      <S2.MenuTrigger isOpen={menuOpen} onOpenChange={open=>{setMenuOpen(open);if(open)setPrefs(false);}} align="end">
        <S2.ActionButton isQuiet id="navigation-toggle" UNSAFE_className="workspace-toggle" UNSAFE_style={{minHeight:44,minWidth:44,flexShrink:0,borderRadius:10}} aria-label={t('switchWorkspace')}><UiIcon name="AppsAll"/><S2.Text UNSAFE_className="workspace-toggle-label">{t(workspaceName)}</S2.Text></S2.ActionButton>
        <S2.Menu UNSAFE_className="workspace-menu" aria-label={t('navigationLabel')} onAction={key=>{if(key==='identity')navigate('identity');if(key==='artifacts')openArtifacts();if(key==='content')openContent();if(key==='find')openArtifacts('find');if(key==='disconnect')disconnect();}}>
          {state.wallet&&state.published&&<S2.MenuSection aria-label={t('navigationLabel')}>
            <S2.MenuItem id="identity" data-action="nav-identity"><S2.Text>{t('myIdentity')}{activeMenuItem==='identity'&&<span className="sr-only"> · {t('menuCurrent')}</span>}</S2.Text><S2.Text slot="description">{t('identityNavDescription')}</S2.Text>{activeMenuItem==='identity'&&<S2.Text slot="value" UNSAFE_className="menu-current" aria-hidden="true"><UiIcon name="Checkmark"/></S2.Text>}</S2.MenuItem>
            <S2.MenuItem id="artifacts" data-action="nav-artifacts"><S2.Text>{t('myArtifacts')}{activeMenuItem==='artifacts'&&<span className="sr-only"> · {t('menuCurrent')}</span>}</S2.Text><S2.Text slot="description">{t('artifactNavDescription')}</S2.Text>{activeMenuItem==='artifacts'&&<S2.Text slot="value" UNSAFE_className="menu-current" aria-hidden="true"><UiIcon name="Checkmark"/></S2.Text>}</S2.MenuItem>
            <S2.MenuItem id="content" data-action="nav-content"><S2.Text>{t('myContent')}{activeMenuItem==='content'&&<span className="sr-only"> · {t('menuCurrent')}</span>}</S2.Text><S2.Text slot="description">{t('contentNavDescription')}</S2.Text>{activeMenuItem==='content'&&<S2.Text slot="value" UNSAFE_className="menu-current" aria-hidden="true"><UiIcon name="Checkmark"/></S2.Text>}</S2.MenuItem>
          </S2.MenuSection>}
          <S2.MenuSection aria-label={t('workspaceActions')}>
            <S2.MenuItem id="find" data-action="nav-find"><S2.Text>{t('artifactFind')}{activeMenuItem==='find'&&<span className="sr-only"> · {t('menuCurrent')}</span>}</S2.Text>{activeMenuItem==='find'&&<S2.Text slot="value" UNSAFE_className="menu-current" aria-hidden="true"><UiIcon name="Checkmark"/></S2.Text>}</S2.MenuItem>
            {state.wallet&&<S2.MenuItem id="disconnect" data-action="disconnect">{t('disconnectWallet')}</S2.MenuItem>}
          </S2.MenuSection>
        </S2.Menu>
      </S2.MenuTrigger>
      </div>:<>{!findRoute&&<Button variant="quiet" className="public-find" UNSAFE_style={{minHeight:44,minWidth:44,flexShrink:0}} data-action="welcome-find" onClick={()=>openArtifacts('find')}>{t('artifactFind')}</Button>}</>}
        {(publicRoute || state.wallet || !findRoute) && <span className="header-divider" aria-hidden="true"></span>}
        <S2.DialogTrigger isOpen={prefs} onOpenChange={open=>{setPrefs(open);if(open)setMenuOpen(false);}}>
          <S2.ActionButton ref={prefsTrigger} isQuiet UNSAFE_className="header-icon-button" UNSAFE_style={{width:44,height:44,minWidth:44,minHeight:44,flexShrink:0}} aria-label={t('appearanceLanguage')}><UiIcon name="Contrast"/></S2.ActionButton>
          <S2.Popover placement="bottom end" hideArrow><section ref={prefsPanel} role="dialog" aria-labelledby="ownword-preferences-heading" className="ownword-preferences" tabIndex="-1"><h2 id="ownword-preferences-heading">{t('preferences')}</h2><p className="field-label">{t('language')}</p><div className="choice-row"><Button data-action="locale-en" aria-pressed={locale==='en'} onClick={()=>setLocale('en')}>English</Button><Button data-action="locale-zh" aria-pressed={locale==='zh'} onClick={()=>setLocale('zh')}>中文</Button></div><p className="field-label">{t('theme')}</p><div className="choice-row"><Button data-action="theme-light" aria-pressed={theme==='light'} onClick={()=>setTheme('light')}>{t('light')}</Button><Button data-action="theme-dark" aria-pressed={theme==='dark'} onClick={()=>setTheme('dark')}>{t('dark')}</Button></div><p className="hint">{t('preferenceHint')}</p><Button variant="quiet" onClick={()=>closePrefs(true)}>{t('close')}</Button></section></S2.Popover>
        </S2.DialogTrigger>
    </div>
    </div></header>}
    {!buttonMatrix&&state.page==='welcome'&&<Dome label={t('domeLabel')} />}
    {buttonMatrix ? <div id="main" tabIndex="-1" className="button-matrix-shell"><ButtonMatrix locale={locale} t={t}/></div> : <main id="main" data-screen-label={state.page} data-modal={state.modal || ""} data-busy={state.busy || ""} data-incomplete={state.incomplete ? "true" : "false"} tabIndex="-1" onPointerDown={pulseHero}>
      <HomepageWorkspace resumeIntent={homepageResume} onResumeConsumed={()=>setHomepageResume(null)} connectionCancelled={state.notice==='connectCancelled'} onAccountEvent={action=>{setHomepageSettings(s=>({...s,relationshipAccount:'none',socialAccount:'none'}));if(action==='switch')switchAccount(true);else disconnect(true);}} connected={state.wallet} onConnect={()=>dispatch({type:'CONNECT'})} onIdentity={intent=>{pendingHomepageTarget.current=intent;navigate('setup');}} artifactData={artifactStore.data} active={state.page==='homepage'||state.page!=='welcome'&&OwnwordHomepageModel.publicRoute(location.hash)} identity={state.wallet&&state.published&&!state.incomplete?{bapId,profile:state.profile,transaction:state.transaction}:null} locale={locale} t={t} settings={homepageSettings} setSettings={setHomepageSettings} failCopy={failCopy}/>
      <ArtifactWorkspace resolveIdentity={id=>OwnwordModel.resolveIdentity(id,state.published?{bapId,profile:state.profile,transaction:state.transaction}:null)} onAccountEvent={action=>{if(action==='switch')switchAccount(true);else disconnect(true);}} connected={state.wallet} ref={artifactRef} active={state.page==='artifacts'} identity={state.wallet&&state.published&&!state.incomplete?{bapId,profile:state.profile}:null} locale={locale} t={t} store={artifactStore} onConnect={()=>dispatch({type:'CONNECT'})} onIdentity={()=>navigate(state.wallet?(state.published&&!state.incomplete?'identity':'setup'):'welcome')} failCopy={failCopy}/>
      <ContentWorkspace connected={state.wallet} published={state.published} resolving={state.busy==='resolving'} onAccountEvent={action=>{setContentSettings(s=>({...s,account:"none"}));if(action==="switch")switchAccount(true);else disconnect(true);}} failCopy={failCopy} ref={contentRef} active={state.page === 'content' && markdownState === 'ready'} identity={state.wallet && state.published && !state.incomplete ? {bapId, profile: state.profile} : null} locale={locale} t={t} settings={contentSettings} setSettings={setContentSettings} onConnect={() => dispatch({type: 'CONNECT'})} onIdentity={() => navigate(state.wallet ? (state.published && !state.incomplete ? 'identity' : 'setup') : 'welcome')} />
      {state.page === 'content' && markdownState !== 'ready' && <section className="content-gate" data-content-load={markdownState}><h1 className="task-title" tabIndex="-1">{t('myContent')}</h1>{markdownState === 'error' ? <><p role="alert">{t('readerLoadFailed')}</p><Button data-action="reader-load-retry" onClick={() => setMarkdownAttempt(value => value + 1)}>{t('retry')}</Button></> : <LoadingMark small label={t('readerLoading')}/>}</section>}
      {state.page === 'welcome' && <section className="welcome">
        <h1 tabIndex="-1"><span>{t('headlineOne')}</span><em>{t('headlineTwo')}</em></h1>
        <p className="welcome-body">{t('welcomeDiscoveryBody')}</p>
        <div className="welcome-action"><Button variant="accent" className="welcome-action-button" data-action="connect" onClick={() => dispatch({type: 'CONNECT'})}>{t(state.error === 'connectFailed' ? 'retry' : 'connect')}</Button><Button className="btn-soft welcome-action-button" data-action="welcome-find" onClick={() => openArtifacts('find')}>{t('artifactFind')}</Button></div>
        {inlineWelcomeToast && toastElement}
        <div className="horizon" aria-hidden="true"></div>
      </section>}
      {state.page === 'resolving' && <ResolvingIdentity t={t} heading={heading} onDisconnect={disconnect}/>}
      {state.page === 'resolve-error' && <section className="center-state"><div role="alert">{heading('resolveFailed', 'resolveFailedBody', 'connected')}</div><div className="state-symbol error-symbol" aria-hidden="true"><UiIcon name="AlertTriangle"/></div><div className="action-row"><Button variant="accent" data-action="retry" onClick={resolveAgain}>{t('retry')}</Button><Button data-action="disconnect" onClick={disconnect}>{t('disconnect')}</Button></div></section>}
      {isFlow && <ol className="flow-steps" aria-label={t('setup')}>
        {['setupStep', 'reviewStep', 'confirmStep', 'doneStep'].map((step, i) => <li key={step} aria-current={(state.page === 'setup' ? 0 : state.page === 'review' ? (state.busy ? 2 : 1) : 3) === i ? 'step' : undefined}><span>{String(i + 1).padStart(2, '0')}</span>{t(step)}</li>)}
      </ol>}
      {formPage && <section className="workbench">
        <aside>{heading(editing ? 'editHeading' : state.incomplete ? 'complete' : 'setupHeading', editing ? 'editBody' : state.incomplete ? 'completeBody' : 'setupBody')} 
          <div className="aside-identity"><Identifier compact displayValue={OwnwordModel.shortIdentifier(bapId)} id={bapId} target={editing?'editing-bap':'setup-bap'} t={t} failCopy={failCopy}/><p className="aside-status"><S2.StatusLight variant={state.published?'positive':'neutral'}>{t(state.published?'published':'localId')}</S2.StatusLight></p></div>
        </aside>
        <form className="profile-form" noValidate onSubmit={e => {e.preventDefault(); checkForm();}}>
          <div className="avatar-field"><IdentityAvatar profile={state.draft} size="lg"/><div><span className="field-label">{t('avatar')}</span><div className="action-row"><S2.FileTrigger acceptedFileTypes={['image/png','image/jpeg','image/webp']} onSelect={chooseFile}><Button className="btn-soft">{t('chooseImage')}</Button></S2.FileTrigger>{state.draft.image && <Button variant="quiet" onClick={() => dispatch({type: 'DRAFT', field: 'image', value: ''})}>{t('removeImage')}</Button>}</div><p className="hint">{t('imageHint')}</p></div></div>
          {imageError && <p className="field-error" role="alert" data-field-error={imageError}>{t(imageError)}</p>}
          <Field id="profile-name" label={t('name')} value={state.draft.name} onChange={value => dispatch({type: 'DRAFT', field: 'name', value})} error={errors.name ? t(errors.name) : ''} errorKey={errors.name || ''} required />
          <S2.RadioGroup label={t('type')} value={state.draft.type} onChange={value=>dispatch({type:'DRAFT',field:'type',value})} isRequired isInvalid={!!errors.type} errorMessage={errors.type?t(errors.type):undefined} validationBehavior="aria" orientation="horizontal" styles={fullWidth} UNSAFE_className="type-choice">{['Person','Organization'].map(type=><S2.Radio key={type} value={type}>{t(type)}</S2.Radio>)}</S2.RadioGroup>
          <Field id="profile-bio" label={`${t('bio')} · ${t('optional')}`} multiline value={state.draft.bio} onChange={value => dispatch({type: 'DRAFT', field: 'bio', value})} error={errors.bio ? t(errors.bio) : ''} errorKey={errors.bio || ''} />
          <p className="character-count">{countGraphemes(state.draft.bio)} / 1000</p>
          <div className="form-footer"><BackButton data-action="back" onClick={() => navigate(state.published ? 'identity' : 'welcome')}>{t(state.published ? 'backIdentity' : 'back')}</BackButton>{editing&&<span className="save-state" role="status"><span className="save-state-full">{t(dirty?'unsavedChanges':'noUnsavedChanges')}</span><span className="save-state-short">{t(dirty?'draft-error':'saved')}</span></span>}<Button variant="accent" data-action="review" type="submit" disabled={noChanges}>{t(noChanges ? 'noChanges' : 'review')}</Button></div>
        </form>
      </section>}
      {state.page === 'review' && <section className="workbench review-layout">
        <aside>{heading('reviewHeading', 'reviewBody')}<p className="impact">{t(state.published ? 'saveImpact' : 'createImpact')}</p><p className="hint">{t('controlStatement')}</p></aside>
        <div className="review-profile"><div className="person-row"><IdentityAvatar profile={state.draft} size="lg"/><div><span className="profile-type">{t(state.draft.type)}</span><h2>{state.draft.name}</h2></div></div><p className="bio">{state.draft.bio || t('noBio')}</p><Identifier compact id={bapId} t={t} failCopy={failCopy} /><p className="hint">{t(state.published ? 'published' : 'localId')}</p>
          {state.busy ? <div className="processing" role="status"><LoadingMark small /><strong>{t(state.busy === 'create' ? 'creating' : 'saving')}</strong><p>{t('processingBody')}</p></div> : <div className="form-footer"><BackButton data-action="back" onClick={() => dispatch({type: 'GO', page: state.published && !state.incomplete ? 'edit' : 'setup'})}>{t(state.published && !state.incomplete ? 'reviewEdit' : 'back')}</BackButton><Button variant="accent" data-action="submit-operation" disabled={noChanges} data-operation={state.published ? 'save' : 'create'} onClick={() => dispatch({type: 'AUTHORIZE', operation: state.published ? 'save' : 'create'})}>{t(state.error ? 'retry' : state.published ? 'save' : 'create')}</Button></div>}
        </div>
      </section>}
      {state.page === 'ready' && <section className="center-state ready-state"><div className="ready-seal" aria-hidden="true"><UiIcon name="Checkmark"/></div>{heading('ready', 'readyBody')}<p className="ready-confirmation"><S2.StatusLight variant="neutral">{t('identityConfirmationPending')}</S2.StatusLight></p><div className="ready-profile"><div className="person-row"><IdentityAvatar profile={state.profile} size="md"/><div><span className="profile-type">{t(state.profile.type)}</span><h2>{state.profile.name}</h2></div></div><Identifier compact id={bapId} t={t} failCopy={failCopy}/></div><Button variant="accent" data-action="go-identity" onClick={() => dispatch({type: 'GO', page: 'identity'})}>{t('goIdentity')}</Button></section>}
      {state.page === 'identity' && <section className="identity-page">
        <h1 className="task-title identity-title" tabIndex="-1">{t('myIdentity')}</h1>
        <IdentitySummary variant="private" profile={state.profile} bapId={bapId} name={state.profile.name||t('complete')} typeLabel={t(state.profile.type)} status={<S2.StatusLight variant="positive">{t('published')}</S2.StatusLight>} bio={state.profile.bio||t('noBio')} nameAs="h2" avatarLabel={t('openHomepage')} avatarAction="public" primaryRecord={<IdentityBapRecord bapId={bapId} t={t} failCopy={failCopy}/>} secondaryRecord={<IdentityArtifactRecord bapId={bapId} artifactData={artifactStore.settings.list==='empty'?{...artifactStore.data,assets:[],bindings:[]}:artifactStore.data} t={t} failCopy={failCopy} onManage={()=>openArtifacts()} onOpen={id=>openArtifacts('artifact',id)}/>} actions={<div className="identity-summary-actions-inner">
          <S2.TooltipTrigger><Button iconOnly variant="quiet" className="identity-public-icon" UNSAFE_style={{minWidth:44,minHeight:44,borderRadius:20}} data-action="public-view" aria-label={t('viewPublicIdentity')} onClick={()=>openArtifacts('identity-view', bapId)}><UiIcon name="OpenIn"/></Button><S2.Tooltip>{t('viewPublicIdentity')}</S2.Tooltip></S2.TooltipTrigger>
          <S2.TooltipTrigger><Button iconOnly variant="quiet" className="identity-security-icon" UNSAFE_style={{minWidth:44,minHeight:44,borderRadius:20}} data-action="identity-security" aria-label={t('identitySecurity')} onClick={()=>dispatch({type:'GO',page:'security'})}><UiIcon name="Key"/></Button><S2.Tooltip>{t('identitySecurity')}</S2.Tooltip></S2.TooltipTrigger>
          <Button variant="accent" className="btn-soft" UNSAFE_style={{minHeight:44}} data-action="edit" onClick={()=>dispatch({type:'EDIT'})}><UiIcon name="Edit"/>{t('editProfile')}</Button>
        </div>}/>
      </section>}
      {['security','rotation-review','rotation-complete'].includes(state.page) && <IdentitySecurity state={state} dispatch={dispatch} bapId={bapId} t={t} failCopy={failCopy}/>}
    </main>}
    {!inlineWelcomeToast && toastElement}
    {!shareRoute&&<footer className="footer"><p>{t('footerTrust')}</p>{(!publicRoute||demoMode)&&<div className="footer-controls">{state.page!=='resolving'&&state.wallet && <span className="wallet-connected"><S2.StatusLight variant="positive">{t('connected')}</S2.StatusLight></span>}<Button variant="quiet" data-action="prototype-settings" UNSAFE_style={{minHeight:44}} onClick={() => setLab(!lab)} aria-expanded={lab}>{t('prototype')}<span className="prototype-dot" aria-hidden="true"></span></Button></div>}</footer>}
    {lab && <section ref={labRef} className="scenario-panel" aria-label={t('scenarios')} onPointerEnter={()=>clearTimeout(labLeave.current)} onPointerLeave={e=>{if(e.pointerType==='mouse'&&e.relatedTarget&&!document.querySelector('[role=dialog][aria-modal=true]'))labLeave.current=setTimeout(()=>setLab(false),250);}}><div className="panel-title"><h2>{t('scenarios')}</h2><Button variant="quiet" onClick={() => setLab(false)}>{t('close')}</Button></div><p>{t('simulatorNote')}</p><p>{t('sampleDataNote')}</p><p>{t('artifactNoFees')}</p><p>{t('proofSimulation')}</p><p>{t('readerLocalScope')}</p><label>{t('scenario')}<select data-scenario="identity" value={scenario} onChange={e => setScenario(e.target.value)}>{['new', 'existing', 'incomplete', 'resolveFail', 'missing'].map(key => <option value={key} key={key}>{t(key)}</option>)}</select></label><p className="hint">{t('simulatorHint')}</p>
      <label>{t('nextResult')}<select data-scenario="result" value={nextResult} onChange={e => setNextResult(e.target.value)}><option value="success">{t('resultSuccess')}</option><option value="failure">{t('simulateFailure')}</option></select></label>
      <p className="hint">{t('nextResultHint')}</p>
      <label>{t('accountEvent')}<select data-scenario="account-event" value={accountEvent} onChange={e => setAccountEvent(e.target.value)}>{['none', 'switch-confirm', 'switch-process', 'disconnect-confirm', 'disconnect-process'].map(value => <option key={value} value={value}>{t(value)}</option>)}</select></label>
      <p className="hint">{t('accountEventHint')}</p>
      <ArtifactSettings store={artifactStore} settings={artifactStore.settings} setSettings={artifactStore.setSettings} t={t}/>
      <HomepageSettings settings={homepageSettings} setSettings={setHomepageSettings} locale={locale}/>
      <SocialSettings settings={homepageSettings} setSettings={setHomepageSettings} locale={locale} t={t}/>
      <ContentSettings settings={contentSettings} setSettings={setContentSettings} t={t} />
      <label className="check-row"><input type="checkbox" checked={failCopy} onChange={e => setFailCopy(e.target.checked)} />{t('failClipboard')}</label><div className="action-row">{state.wallet && <><Button onClick={resolveAgain}>{t('resolveAgain')}</Button><Button data-action="simulate-switch" onClick={() => switchAccount(true)}>{t('accountSwitch')}</Button><Button data-action="simulate-disconnect" onClick={() => disconnect(true)}>{t('disconnect')}</Button></>}<Button data-action="reset-session" onClick={resetSession}>{t('reset')}</Button></div></section>}
    {state.modal && <Modal context={state.modal === 'discard' || (state.modal === 'connect' && scenario === 'missing') ? 'OWNWORD' : t('walletAuthorization')} closeLabel={t('close')} titleKey={state.modal === 'connect' ? (scenario === 'missing' ? 'missingTitle' : 'connectTitle') : state.modal === 'discard' ? 'discardTitle' : state.modal === 'create' ? 'createTitle' : state.modal === 'rotate' ? 'rotationAuthorize' : 'saveTitle'} title={t(state.modal === 'connect' ? (scenario === 'missing' ? 'missingTitle' : 'connectTitle') : state.modal === 'discard' ? 'discardTitle' : state.modal === 'create' ? 'createTitle' : state.modal === 'rotate' ? 'rotationAuthorize' : 'saveTitle')} onCancel={() => dispatch({type: state.modal === 'discard' ? 'STAY' : 'CANCEL'})}>
      {state.modal === 'discard' ? <><p>{t('discardBody')}</p><div className="action-row"><Button data-action="keep-editing" onClick={() => dispatch({type: 'STAY'})}>{t('keepEditing')}</Button><Button variant="negative" data-action="discard" onClick={() => dispatch({type: 'DISCARD'})}>{t('discard')}</Button></div></> : <>
        <p>{t(state.modal === 'connect' ? scenario === 'missing' ? 'missingBody' : 'connectBody' : state.modal === 'create' ? 'createImpact' : state.modal === 'rotate' ? 'rotationImpact' : 'saveImpact')}</p>
        {state.modal !== 'connect' && <><div className="person-row compact"><IdentityAvatar profile={state.modal === 'rotate' ? state.profile : state.draft} size="md"/><div><span className="eyebrow">{t('currentIdentity')}</span>{' '}<strong>{state.modal === 'rotate' ? state.profile.name : state.draft.name}</strong></div></div><Identifier id={bapId} t={t} failCopy={failCopy} /><p className="hint">{t('controlStatement')}</p></>}
        <div className="action-row"><Button data-action="cancel" onClick={() => dispatch({type: 'CANCEL'})}>{t('cancel')}</Button><Button variant="accent" data-action="approve" onClick={() => state.modal === 'connect' ? confirmConnection() : approveOperation()}>{t(scenario === 'missing' && state.modal === 'connect' ? 'retry' : 'approve')}</Button></div>
      </>}
    </Modal>}
    </>
  </div></S2.Provider>;
}
function ResolvingIdentity({t,heading,onDisconnect}) {
  const [stage,setStage]=React.useState(1);
  // 默认解析在 850ms 内完成（slow=1 时 2400ms）：首帧即显示第一阶段，再在等待窗口内推进，阶段行不再恒为空。
  React.useEffect(()=>{const slow=new URLSearchParams(location.search).get('slow')==='1';const delays=slow?[600,1200]:[250,500];const timers=delays.map((delay,index)=>setTimeout(()=>setStage(index+2),delay));return()=>timers.forEach(clearTimeout);},[]);
  return <section className="center-state resolving-state">{heading('resolving','resolvingBody','connected')}<LoadingMark label={t('resolving')}/><p className="resolving-stage" role="status" aria-live="polite">{stage?t(['checkingWallet','readingIdentity','openingProfile'][stage-1]):''}</p><Button onClick={onDisconnect}>{t('disconnect')}</Button></section>;
}
function IdentitySecurity({state,dispatch,bapId,t,failCopy}) {
  const review=state.page==='rotation-review',complete=state.page==='rotation-complete',rotating=state.busy==='rotate';
  // 原型模拟：公钥由 BAP ID 与签名路径代次确定性生成，不产生真实密钥。
  const currentKey=bapId?OwnwordModel.signingPublicKey(bapId,state.keyVersion):'';
  const nextKey=review&&bapId?OwnwordModel.signingPublicKey(bapId,state.keyVersion+1):'';
  const shortKey=key=>`${key.slice(0,12)}…${key.slice(-10)}`;
  return <section className="identity-security" data-rotation-phase={rotating?'processing':complete?'completed':review?'review':'security'} data-key-version={state.keyVersion}>
    <BackButton data-action="security-back" disabled={rotating} UNSAFE_style={{minHeight:44}} onClick={()=>dispatch({type:'GO',page:review||complete?'security':'identity'})}>{t(review||complete?'identitySecurity':'backIdentity')}</BackButton>
    <h1 className="task-title" tabIndex="-1">{t(complete?'rotationCompleted':review?'rotationReview':'identitySecurity')}</h1>
    <p className="security-intro">{t(complete?'rotationCompletedBody':'rotationBody')}</p>
    <div className="security-context"><div className="person-row"><IdentityAvatar profile={state.profile} size="md"/><div><h2>{state.profile.name}</h2><span className="profile-type">{t(state.profile.type)}</span></div></div><div className="security-id-row"><Identifier compact id={bapId} target="rotation-bap" t={t} failCopy={failCopy}/><span className="security-unchanged">{t('rotationUnchanged')}</span></div></div>
    <div className="security-keys" role="group" aria-label={t('signingKey')} data-signing-key={currentKey}>
      {currentKey?<Identifier className="security-key-current" id={currentKey} displayValue={shortKey(currentKey)} label={t(complete?'signingKeyUpdated':'signingKeyCurrent')} copyLabel={complete?'copySigningKeyUpdated':'copySigningKeyCurrent'} target="signing-key-current" t={t} failCopy={failCopy}/>:<p className="security-key-unavailable" role="status">{t('signingKeyUnavailable')}</p>}
      {review?<p className="hint security-key-hint">{t('signingKeyHint')} <span className="security-key-flow"><span aria-hidden="true">↓</span>{t('signingKeyFlow')}</span></p>:<p className="hint security-key-hint">{t('signingKeyHint')}</p>}
      {review&&<Identifier className="security-key-next" id={nextKey} displayValue={shortKey(nextKey)} label={t('signingKeyNext')} copyLabel="copySigningKeyNext" target="signing-key-next" t={t} failCopy={failCopy}/>}
    </div>
    <div className="security-impact"><h2>{t('rotationStableId')}</h2><p>{t('rotationStableProfile')}</p><p>{t('rotationHistory')}</p></div>
    {rotating?<div className="processing" role="status"><LoadingMark small/><strong>{t('rotating')}</strong><p>{t('processingBody')}</p></div>:complete?<div className="form-footer"><S2.StatusLight variant="positive">{t('rotationCompleteStatus')}</S2.StatusLight><Button variant="accent" data-action="rotation-done" onClick={()=>dispatch({type:'GO',page:'identity'})}>{t('goIdentity')}</Button></div>:<div className="form-footer">{review?<Button data-action="rotation-cancel" onClick={()=>dispatch({type:'GO',page:'security'})}>{t('cancel')}</Button>:<span/>}<Button variant="accent" data-action={review?'rotation-authorize':'rotation-review'} onClick={()=>dispatch(review?{type:'AUTHORIZE',operation:'rotate'}:{type:'ROTATION_REVIEW'})}>{t(review?'rotationAuthorize':'rotateKey')}</Button></div>}
  </section>;
}
ReactDOM.createRoot(document.getElementById('root')).render(<App />);

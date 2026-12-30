let markdownLoading;
function loadMarkdown() {
  if (window.OwnwordEditorTools?.renderMarkdown) return Promise.resolve();
  if (!markdownLoading) markdownLoading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'vendor/markdown-tools.js?v=030-quality-r23';
    script.onload = () => {
      if (window.OwnwordMarkdownTools?.renderMarkdown) {
        Object.assign(window.OwnwordEditorTools ??= {}, window.OwnwordMarkdownTools);
        resolve();
      } else {script.remove(); markdownLoading = null; reject(new Error('Markdown bundle is incomplete'));}
    };
    script.onerror = () => {script.remove(); markdownLoading = null; reject(new Error('Markdown bundle could not load'));};
    document.head.append(script);
  });
  return markdownLoading;
}
function MarkdownBody(props) {
  const [state, setState] = React.useState(window.OwnwordEditorTools?.renderMarkdown ? 'ready' : 'loading');
  const [attempt, setAttempt] = React.useState(0);
  React.useEffect(() => {
    if (window.OwnwordEditorTools?.renderMarkdown) return;
    let active = true;
    setState('loading');
    loadMarkdown().then(() => {if (active) setState('ready');}, () => {if (active) setState('error');});
    return () => {active = false;};
  }, [attempt]);
  if (state === 'ready') return <ReadyMarkdownBody {...props}/>;
  return <div className="markdown-body" data-markdown-load={state}>{state === 'loading' ? <LoadingMark small label={props.t('readerLoading')}/> : <><p role="alert">{props.t('readerLoadFailed')}</p><Button data-action="reader-load-retry" onClick={() => setAttempt(value => value + 1)}>{props.t('retry')}</Button></>}</div>;
}
function ReadyMarkdownBody({source, t,media=false,mediaMap,demoteHeadings=false,dropTitle=false}) {
  const resolvedSource=React.useMemo(()=>media&&mediaMap?source.replace(/https:\/\/media\.ownword\.example\/([0-9a-f]{64})/gi,(match,txid)=>mediaMap[txid]||match):source,[source,media,mediaMap]);
  const result = React.useMemo(() => OwnwordEditorTools.renderMarkdown(resolvedSource,{media}), [resolvedSource,media]);
  const html=React.useMemo(()=>{const base=dropTitle?result.html.replace(/<h1(?:\s[^>]*)?>[\s\S]*?<\/h1>\s*/,''):result.html;return demoteHeadings?base.replace(/<h1(\s[^>]*)?>/g,'<h3$1>').replace(/<\/h1>/g,'</h3>').replace(/<h2(\s[^>]*)?>/g,'<h4$1>').replace(/<\/h2>/g,'</h4>'):base},[result.html,demoteHeadings,dropTitle]);
  const [failedMedia,setFailedMedia]=React.useState(false);
  React.useEffect(()=>setFailedMedia(false),[source]);
  return <><div className="markdown-body" onErrorCapture={event=>{if(event.target.tagName==='IMG')setFailedMedia(true);}} ref={node=>node?.querySelector("h1,h2,h3")?.setAttribute("tabindex","-1")} dangerouslySetInnerHTML={{__html: html}}></div>{failedMedia&&<p className="content-syntax-note" role="alert" data-reader-media-error>{t('readerMediaFailed')}</p>}{result.unsupported && <p className="content-syntax-note">{t('markdownUnsupported')}</p>}</>;
}
let editorLoading;
function loadEditor() {
  if (window.OwnwordEditorTools?.createEditor) return Promise.resolve();
  if (!editorLoading) editorLoading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'vendor/editor-tools.js?v=030-quality-r23';
    script.onload = () => {
      if (window.OwnwordEditorTools.createEditor && window.OwnwordEditorTools.createVisualEditor) resolve();
      else {script.remove(); editorLoading = null; reject(new Error('Editor bundle is incomplete'));}
    };
    script.onerror = () => {script.remove(); editorLoading = null; reject(new Error('Editor bundle could not load'));};
    document.head.append(script);
  });
  return editorLoading;
}
function ContentEditor(props) {
  const [state, setState] = React.useState(window.OwnwordEditorTools?.createEditor ? 'ready' : 'loading');
  const [attempt, setAttempt] = React.useState(0);
  React.useEffect(() => {
    if (window.OwnwordEditorTools?.createEditor) return;
    let active = true;
    setState('loading');
    loadEditor().then(() => {
      if (active) {
        setState('ready');
        if (attempt) requestAnimationFrame(() => document.querySelector('[data-content-screen="write"] h1')?.focus({preventScroll:true}));
      }
    }, () => {if (active) setState('error');});
    return () => {active = false;};
  }, [attempt]);
  if (state === 'ready') return <ReadyContentEditor {...props}/>;
  return <div className="content-editor" data-editor-load={state}>
    <div className="editor-topline"><div className="editor-title"><h1 tabIndex="-1">{OwnwordContentModel.title(props.draft.content) || props.t('contentUntitled')}</h1>{props.savedState}</div></div>
    <div className="visual-fallback">{state === 'loading' ? <LoadingMark small label={props.t('editorBundleLoading')}/> : <><p role="alert">{props.t('editorBundleFailed')}</p><Button data-action="editor-load-retry" onClick={() => setAttempt(value => value + 1)}>{props.t('retry')}</Button></>}</div>
  </div>;
}
function ReadyContentEditor({draft, onChange, onTagsChange, tagsSuggestions, h, t, locale, actions, fileActions, savedState, feedback, feedbackRef, mediaMap}) {
  const host = React.useRef(null), editor = React.useRef(null), latestChange = React.useRef(onChange);
  latestChange.current = onChange;
  const visualHost = React.useRef(null), visual = React.useRef(null), latestDraft = React.useRef(draft), latestLabels = React.useRef({});
  latestDraft.current = draft; latestLabels.current = {label:t('editorVisualBody'),taskLabel:t('editorTaskToggle')};
  const unsupported = React.useMemo(() => OwnwordEditorTools.renderMarkdown(draft.content).unsupported, [draft.content]);
  const [visualState, setVisualState] = React.useState('loading'), [formats, setFormats] = React.useState({}), [link, setLink] = React.useState(null);
  const previewScroll = React.useRef(null), activeArea = React.useRef('source'), scrollLock = React.useRef(false), currentMode = React.useRef('edit');
  function syncScroll(area, view = editor.current?.view) {
    if (currentMode.current !== 'split' || activeArea.current !== area || scrollLock.current || !view || !previewScroll.current) return;
    const previewElement = previewScroll.current;
    const nodes = [...previewElement.querySelectorAll('.markdown-body > [data-line]')];
    if (!nodes.length) return;
    const sourceOffsets = [], previewOffsets = [];
    for (const node of nodes) {
      const line = Math.min(Number(node.dataset.line), view.state.doc.lines);
      sourceOffsets.push(view.lineBlockAt(view.state.doc.line(line).from).top);
      previewOffsets.push(node.offsetTop + node.parentElement.offsetTop);
    }
    const source = area === 'source' ? view.scrollDOM : previewElement;
    const target = area === 'source' ? previewElement : view.scrollDOM;
    const from = area === 'source' ? sourceOffsets : previewOffsets;
    const to = area === 'source' ? previewOffsets : sourceOffsets;
    let index = 0;
    while (index < from.length - 1 && from[index + 1] <= source.scrollTop) index++;
    const ratio = Math.max(0, Math.min(1, (source.scrollTop - from[index]) / Math.max(1, (from[index + 1] ?? source.scrollHeight) - from[index])));
    scrollLock.current = true;
    target.scrollTop = source.scrollHeight - source.clientHeight - source.scrollTop < 2 ? target.scrollHeight : to[index] + ratio * ((to[index + 1] ?? target.scrollHeight) - to[index]);
    requestAnimationFrame(() => {scrollLock.current = false;});
  }
  const [mode, setMode] = React.useState('visual');
  currentMode.current = mode;
  const [wide, setWide] = React.useState(() => matchMedia('(min-width:960px)').matches);
  const [narrowActions,setNarrowActions]=React.useState(()=>matchMedia('(max-width:700px)').matches);
  const [more, setMore] = React.useState(false);

  const [preview, setPreview] = React.useState(draft.content);

  React.useEffect(() => {
    editor.current = OwnwordEditorTools.createEditor(host.current, draft.content, {label: t('editorSource'), locale, onChange: value => latestChange.current(value), onScroll: view => syncScroll('source', view)});
    return () => editor.current.destroy();
  }, [draft.id]);
  React.useEffect(() => {
    let cancelled = false, api;
    setVisualState('loading');
    const value = OwnwordEditorTools.renderMarkdown(draft.content).unsupported ? '' : draft.content;
    OwnwordEditorTools.createVisualEditor(visualHost.current, value, {...latestLabels.current,
      onChange:value => {if (!cancelled && currentMode.current === 'visual') latestChange.current(value);},
      onSelection:state => {if (!cancelled) setFormats(state);}
    }).then(created => {
      api = created;
      if (cancelled) {api.destroy(); return;}
      visual.current = api;
      if (!OwnwordEditorTools.renderMarkdown(latestDraft.current.content).unsupported) api.setValue(latestDraft.current.content);
      api.setLabel(latestLabels.current.label, latestLabels.current.taskLabel);
      setVisualState('ready');
    }).catch(error => {if (!cancelled) {console.error('Visual editor initialization failed', error); setVisualState('error');}});
    return () => {cancelled = true; visual.current = null; api?.destroy();};
  }, [draft.id]);
  React.useEffect(() => {if (!unsupported) visual.current?.setValue(draft.content);}, [draft.content, unsupported]);
  React.useEffect(() => {editor.current?.setValue(draft.content); const timer = setTimeout(() => setPreview(draft.content), 500); return () => clearTimeout(timer);}, [draft.content]);
  React.useEffect(() => {editor.current?.setLabel(t('editorSource'), locale); visual.current?.setLabel(t('editorVisualBody'), t('editorTaskToggle'));}, [locale]);
  React.useEffect(() => {const query = matchMedia('(min-width:960px)'); const change = () => {setWide(query.matches); setMode(value => !query.matches && value === 'split' ? 'edit' : value);}; query.addEventListener('change', change); return () => query.removeEventListener('change', change);}, []);
  React.useEffect(()=>{const query=matchMedia('(max-width:700px)'),change=()=>setNarrowActions(query.matches);query.addEventListener('change',change);return()=>query.removeEventListener('change',change);},[]);
  React.useEffect(() => {if (mode !== 'preview') editor.current?.view.requestMeasure();}, [mode]);
  React.useEffect(() => {
    if(mode!=='split')return;
    const frame=requestAnimationFrame(()=>syncScroll(activeArea.current));
    return()=>cancelAnimationFrame(frame);
  }, [mode,preview]);
  const visualBlocked = mode === 'visual' && (unsupported || visualState !== 'ready');
  const formatBlocked = visualBlocked || mode === 'preview';
  const command = key => {
    setMore(false);
    // 预览只读；查找会明确进入源码，不在隐藏选区上执行格式命令。
    if (mode === 'preview' && key !== 'find') return;
    if (mode === 'visual') {
      if (visualBlocked) return;
      if (key === 'link') {setLink({href:visual.current.selectedLink(),label:visual.current.selectedText(),error:false}); return;}
      if (key !== 'find') {visual.current.command(key); return;}
    }
    if (mode === 'preview' || key === 'find') setMode('edit');
    requestAnimationFrame(() => editor.current?.command(key, t('editorPlaceholder')));
  };
  function applyLink(event) {
    event.preventDefault();
    const href = link.href.trim();
    try {if (!['https:','http:','mailto:'].includes(new URL(href).protocol)) throw new Error('protocol');}
    catch {setLink({...link,error:true}); return;}
    visual.current?.link(href, link.label); setLink(null);
    requestAnimationFrame(() => visual.current?.view.focus());
  }
  const bytes = new TextEncoder().encode(draft.content).length;
  return <div className="content-editor" data-editor-mode={mode}>
    <div className="editor-topline"><div className="editor-title"><h1 tabIndex="-1">{OwnwordContentModel.title(draft.content) || t('contentUntitled')}</h1>{savedState}</div><div className="editor-actions"><S2.MenuTrigger><S2.TooltipTrigger><S2.ActionButton data-action="editor-files" aria-label={t('editorImportExport')}><span className="editor-files-label"><S2.Text>{t('editorImportExport')}</S2.Text></span>{narrowActions?<UiIcon name="Upload"/>:<UiIcon name="ChevronDown"/>}</S2.ActionButton><S2.Tooltip>{t('editorImportExport')}</S2.Tooltip></S2.TooltipTrigger><S2.Menu aria-label={t('editorImportExport')}>{fileActions}</S2.Menu></S2.MenuTrigger>{actions}</div></div>
    <TagsField value={draft.tags||[]} onChange={onTagsChange} h={h} t={t} locale={locale} suggestions={tagsSuggestions||[]}/>
    <div className="editor-feedback" ref={feedbackRef} tabIndex="-1">{feedback}</div>
    <div className="editor-controls">{mode!=='preview'?<div className="editor-tools" role="group" aria-label={t('editorFormatting')}>
      <EditorHeadingMenu t={t} disabled={formatBlocked} level={formats.heading||0} onCommand={command}/>
      {['bold','italic',...(wide?['link']:[])].map(key => <Button iconOnly key={key} variant="quiet" data-format={key} disabled={formatBlocked} aria-pressed={mode === 'visual' ? !!formats[key] : undefined} aria-label={t('editor-' + key)} onClick={() => command(key)}>{key === 'bold' ? <UiIcon name="TextBold"/> : key === 'italic' ? <UiIcon name="TextItalic"/> : <UiIcon name="Link"/>}</Button>)}
      <S2.MenuTrigger isOpen={more} onOpenChange={setMore}><S2.ActionButton isQuiet data-action="editor-more" isDisabled={visualBlocked}>{t('editorMore')}</S2.ActionButton><S2.Menu aria-label={t('editorMore')} onAction={command}>{[...(!wide?['link']:[]),'strike','quote','unordered','ordered','task','code','codeblock','table','rule','undo','redo','find'].map(key=><S2.MenuItem key={key} id={key} data-format={key} isDisabled={mode==='preview'&&key!=='find'}>{t('editor-'+key)}</S2.MenuItem>)}</S2.Menu></S2.MenuTrigger>
    </div>:<p className="editor-readonly" role="status">{t('editorReadOnlyPreview')}</p>}<div className="editor-modes" role="group" aria-label={t('editorMode')}>{(wide ? ['visual','edit','split','preview'] : ['visual','edit','preview']).map(key => <Button key={key} variant="quiet" data-mode={key} aria-pressed={mode === key} onClick={() => setMode(key)}>{t('editor-' + key)}</Button>)}<ContextHelp label={t('editorModeHelp')}><p>{t('editorVisualHint')}</p></ContextHelp></div></div>
    <section className="editor-visual" hidden={mode !== 'visual'} aria-label={t('editor-visual')}>
      <div className="visual-editor-host" key={draft.id} ref={visualHost} hidden={unsupported || visualState !== 'ready'} data-visual-state={visualState}></div>
      {(unsupported || visualState === 'error') ? <div className="visual-fallback"><p>{t(unsupported ? 'editorVisualUnsupported' : 'editorVisualFailed')}</p><Button data-action="visual-source" onClick={() => setMode('edit')}>{t('editorOpenSource')}</Button></div> : visualState === 'loading' && <div className="visual-fallback"><LoadingMark small label={t('editorVisualLoading')} /></div>}
    </section>
    <div className="editor-columns"><section className="editor-source" onWheelCapture={() => {activeArea.current = 'source';}} onPointerEnter={() => {activeArea.current = 'source';}} onFocusCapture={() => {activeArea.current = 'source';}} hidden={mode === 'preview' || mode === 'visual'} aria-label={t('editorSource')}><div className="editor-pane-label">Markdown</div><div className="editor-host" ref={host}></div></section><section className="editor-preview" hidden={mode === 'edit' || mode === 'visual'} aria-label={t('editor-preview')}>{mode!=='preview'&&<div className="editor-pane-label">{t('editor-preview')}</div>}<div className="editor-preview-scroll" ref={previewScroll} tabIndex="0" onWheelCapture={() => {activeArea.current = 'preview';}} onPointerEnter={() => {activeArea.current = 'preview';}} onFocusCapture={() => {activeArea.current = 'preview';}} onScroll={() => syncScroll('preview')}><MarkdownBody source={preview} t={t} media mediaMap={mediaMap}/></div></section></div>
    <div className="editor-status"><span>{OwnwordModel.countGraphemes(draft.content.replace(/\s/g,''))} {t('editorCharacters')}<span aria-hidden="true"> · </span>{OwnwordContentModel.formatByteSize(bytes)} / {OwnwordContentModel.formatByteSize(OwnwordContentModel.MARKDOWN_BYTE_LIMIT)}</span><span>{t('editorUtf8')}</span></div>
    {link && <Modal title={t('editor-link')} onCancel={() => setLink(null)} closeLabel={t('close')}><form onSubmit={applyLink}>
      <Field id="visual-link-label" label={t('editorLinkText')} value={link.label} onChange={label => setLink({...link,label})} />
      <Field id="visual-link-url" label={t('editorLinkUrl')} value={link.href} onChange={href => setLink({...link,href,error:false})} error={link.error ? t('editorLinkInvalid') : ''} />
      <div className="action-row"><Button type="button" onClick={() => setLink(null)}>{t('cancel')}</Button><Button type="submit" variant="accent" data-action="visual-link-apply">{t('editorLinkApply')}</Button></div>
    </form></Modal>}
    {bytes > OwnwordContentModel.MARKDOWN_BYTE_LIMIT && <p className="field-error" role="alert">{t('editorTooLong')}</p>}
  </div>;
}
Object.assign(window, {ContentEditor, MarkdownBody, loadMarkdown});

// 标题菜单跟随当前块类型：官方单选菜单负责勾选，触发器用级别徽标替代下拉箭头。
function EditorHeadingMenu({t,disabled,onCommand,level=0}) {
  const isMac=/Mac|iPhone|iPad|iPod/.test(navigator.platform||navigator.userAgent);
  const options=[{key:'paragraph',badge:'¶',label:t('editorParagraph'),shortcut:isMac?'⌘⌥0':'Ctrl+Alt+0'},...['h1','h2','h3'].map((key,i)=>({key,badge:'H'+(i+1),label:`${t('editorHeading')} ${i+1}`,shortcut:(isMac?'⌘⌥':'Ctrl+Alt+')+(i+1)}))];
  const current=options[level]||options[0];
  return <S2.MenuTrigger>
    <S2.ActionButton isQuiet isDisabled={disabled} data-action="editor-heading" UNSAFE_className="editor-heading-picker" aria-label={current.label}><S2.Text><span className="editor-heading-badge" aria-hidden="true">{current.badge}</span>{current.label}</S2.Text></S2.ActionButton>
    <S2.Menu UNSAFE_className="editor-heading-menu" aria-label={t('editorHeading')} onAction={key=>onCommand(key)}>
      {options.map(o=><S2.MenuItem id={o.key} key={o.key} data-format={o.key}><S2.Text>{o.label}{o.key===current.key&&<span className="sr-only"> · {t('menuCurrent')}</span>}</S2.Text><S2.Keyboard>{o.shortcut}{o.key===current.key&&<span className="menu-current" aria-hidden="true"><UiIcon name="Checkmark"/></span>}</S2.Keyboard></S2.MenuItem>)}
    </S2.Menu>
  </S2.MenuTrigger>;
}

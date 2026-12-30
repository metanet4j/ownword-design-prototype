const mediaKinds = ['all', 'image', 'video', 'audio'];
const mediaLibraryCss = `
.media-library{display:grid;gap:var(--s2-spacing-300);min-width:0}
.media-library[data-standalone="true"]{max-width:1120px;margin-inline:auto;padding-top:var(--s2-spacing-300)}
.media-page-heading{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:var(--s2-spacing-300)}
.media-page-heading h1,.media-page-heading h2{margin:0;font-family:var(--s2d-font-family);font-size:var(--ownword-font-heading);font-weight:600;line-height:1.3;letter-spacing:0}
.media-page-heading h1{font-size:var(--ownword-font-title)}
.media-page-heading-copy{display:grid;gap:var(--s2-spacing-50);max-width:64ch}
.media-page-heading-copy p{margin:0;color:var(--s2-gray-700);line-height:1.6}
.media-page-heading-hint{font-size:var(--s2-font-size-75);color:var(--s2-gray-700)}
.media-page-heading-action{justify-self:end}
.media-toolbar{display:flex;flex-wrap:wrap;align-items:end;gap:var(--s2-spacing-200)}
.media-toolbar .media-search{flex:1 1 320px;min-width:0}
.media-toolbar .media-type-picker{flex:0 1 190px;min-width:150px}
.media-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--s2-spacing-300)}
.media-card{position:relative;min-width:0;border:1px solid var(--s2d-border);border-radius:var(--s2d-radius-xl);background:var(--s2d-layer-raised);overflow:hidden;transition:border-color .12s ease}
.media-card:hover{border-color:var(--s2d-border-strong)}
.media-card-open{display:grid;grid-template-rows:auto 1fr;width:100%;height:100%;padding:0;border:0;background:transparent;color:inherit;text-align:start;text-decoration:none}
.media-card-open:focus-visible{outline:2px solid var(--s2d-focus);outline-offset:-3px}
.media-card-menu{position:absolute;inset-inline-end:var(--s2-spacing-50);inset-block-start:var(--s2-spacing-50);z-index:2}
.media-preview{position:relative;display:grid;place-items:center;width:100%;aspect-ratio:4/3;overflow:hidden;background:var(--s2-gray-100);color:var(--s2-gray-700)}
.media-preview img{width:100%;height:100%;object-fit:cover}
.media-preview video,.media-preview audio{width:100%;max-height:100%}
.media-preview.detail{aspect-ratio:auto;min-height:240px;max-height:420px}
.media-preview.detail img{width:auto;height:auto;max-width:100%;max-height:420px;object-fit:contain}
.media-preview.detail audio{padding:var(--s2-spacing-400)}
.media-preview-fallback{display:grid;justify-items:center;gap:var(--s2-spacing-100);padding:var(--s2-spacing-300);font-size:var(--s2-font-size-75);text-align:center}
.media-preview-fallback svg{width:32px;height:32px}
.media-type-badge{position:absolute;inset-inline-start:var(--s2-spacing-100);inset-block-start:var(--s2-spacing-100);display:inline-flex;align-items:center;gap:var(--s2-spacing-50);min-height:28px;padding:2px var(--s2-spacing-100);border:1px solid var(--s2d-border);border-radius:var(--s2d-radius-xl);background:var(--s2d-layer-raised);font-size:var(--s2-font-size-75);font-weight:600}
.media-play-mark{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;background:var(--s2d-layer-raised);border:1px solid var(--s2d-border)}
.media-play-mark svg{width:22px;height:22px}
.media-card-body{display:grid;align-content:start;gap:var(--s2-spacing-50);padding:var(--s2-spacing-300)}
.media-card-title{margin:0;font-size:min(var(--s2-font-size-200),16px);font-weight:600;line-height:1.45;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.media-card-meta{margin:0;color:var(--s2-gray-700);font-size:var(--s2-font-size-75);line-height:1.5;overflow-wrap:anywhere}
.media-card-foot{display:flex;align-items:center;flex-wrap:wrap;gap:var(--s2-spacing-50) var(--s2-spacing-100);margin-top:var(--s2-spacing-50);color:var(--s2-gray-700);font-size:var(--s2-font-size-75);line-height:1.5}
.media-card-foot .media-state{font-size:inherit}
.media-card-sep{color:var(--s2-gray-500)}
.media-state{display:inline-flex;align-items:center;gap:var(--s2-spacing-50);width:max-content;max-width:100%;font-size:var(--s2-font-size-75);font-weight:600;line-height:1.5}
.media-state svg{width:14px;height:14px;flex-shrink:0}
.media-state[data-state="published"]{color:var(--s2-positive-color-900)}
.media-state[data-state="failed"]{color:var(--s2d-negative)}
.media-empty{min-height:220px;padding:var(--s2-spacing-500) var(--s2-spacing-300);display:grid;place-content:center;justify-items:center;gap:var(--s2-spacing-200);text-align:center;border:1px solid var(--s2d-border);border-radius:var(--s2d-radius-xl);background:var(--s2d-layer)}
.media-empty>svg{width:32px;height:32px;color:var(--s2-gray-700)}
.media-empty h2{margin:0;font-size:var(--ownword-font-heading);font-weight:500}
.media-empty p{margin:0;max-width:48ch;color:var(--s2-gray-700);line-height:1.7}
.media-facts{display:grid;grid-template-columns:minmax(110px,auto) minmax(0,1fr);gap:var(--s2-spacing-100) var(--s2-spacing-300);margin:0;font-size:min(var(--s2-font-size-100),16px);line-height:1.6}
.media-facts dt{color:var(--s2-gray-700);font-size:var(--s2-font-size-75)}
.media-facts dd{margin:0;overflow-wrap:anywhere}
.media-detail-layout{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(300px,.92fr);gap:var(--s2-spacing-400);align-items:start}
.media-detail-preview{display:grid;gap:var(--s2-spacing-300);min-width:0}
.media-detail-preview .media-preview.detail{border:1px solid var(--s2d-border);border-radius:var(--s2d-radius-medium);background:var(--s2-gray-75)}
.media-detail-preview .media-facts{padding-top:var(--s2-spacing-200);border-top:1px solid var(--s2d-border)}
.media-detail-panel{display:grid;gap:var(--s2-spacing-100);min-width:0}
.media-detail-status{display:flex;align-items:center;justify-content:space-between;gap:var(--s2-spacing-200);flex-wrap:wrap}
.media-detail-status .hint{margin:0}
.media-detail-form{display:grid;gap:var(--s2-spacing-75);margin:0}
.media-detail-form .content-tags-field{margin:0;padding:var(--s2-spacing-100);gap:var(--s2-spacing-75)}
.media-detail-form .content-tags-footer{display:none}
.media-detail-form .hint{font-size:min(var(--s2-font-size-75),12px);line-height:1.6}
.media-detail-form textarea{min-height:76px}
.media-detail-panel .media-detail-proof{padding-top:var(--s2-spacing-100);border-top:1px solid var(--s2d-border)}
.media-detail-panel .media-detail-proof .chain-record-disclosure-summary{min-height:44px}
.media-detail-save{display:flex;align-items:center;gap:var(--s2-spacing-200);flex-wrap:wrap}
.media-detail-save .draft-message{margin:0}
.media-detail-actions{display:flex;align-items:center;flex-wrap:wrap;gap:var(--s2-spacing-100)}
.media-publication-fields-heading{margin:0;font-weight:600;color:var(--s2-gray-900)}
.media-publication-fields{display:grid;margin:0;border:1px solid var(--s2d-border);border-radius:var(--s2d-radius);overflow:hidden;background:var(--s2-background-layer-2-color)}
.media-publication-fields>div{display:grid;grid-template-columns:minmax(110px,auto) minmax(0,1fr);align-items:center;gap:var(--s2-spacing-200);padding:var(--s2-spacing-100) var(--s2-spacing-200);font-size:min(var(--s2-font-size-100),14px);line-height:1.5}
.media-publication-fields>div+div{border-top:1px solid var(--s2d-border)}
.media-publication-fields dt{color:var(--s2-gray-700);font-size:var(--s2-font-size-75)}
.media-publication-fields dd{margin:0;min-width:0;overflow-wrap:anywhere}
.media-publication-author{display:flex;align-items:center;gap:var(--s2-spacing-100);margin-bottom:2px;font-weight:600}
.media-publication-bap{display:block;font-family:var(--s2d-font-mono);font-size:var(--s2-font-size-75);overflow-wrap:anywhere}
.media-publication-title-value{font-family:var(--s2d-font-mono);font-size:var(--s2-font-size-75)}
.media-publication-tags{display:flex;align-items:center;flex-wrap:wrap;gap:var(--s2-spacing-100)}
.media-publication-tags .hint{margin:0}
.media-publication-tags .content-tag-chips{flex-wrap:wrap}
.media-detail-danger{display:grid;gap:var(--s2-spacing-50);padding-top:var(--s2-spacing-100);border-top:1px solid var(--s2d-border)}
.media-detail-preview .chain-record{padding-top:var(--s2-spacing-200);border-top:1px solid var(--s2d-border)}
.media-detail-preview .media-preview.detail{max-height:300px}
.media-detail-preview .media-preview.detail img{max-height:300px}
.media-delete-confirm{padding:var(--s2-spacing-300);border:1px solid var(--s2d-negative);border-radius:var(--s2d-radius);display:grid;gap:var(--s2-spacing-200)}
.media-upload-intro{margin:0;color:var(--s2-gray-700);line-height:1.6}
.media-upload-drop{min-height:132px;padding:var(--s2-spacing-300);border:1.5px dashed var(--s2-gray-500);border-radius:var(--s2d-radius);background:var(--s2-gray-50);display:grid;place-content:center;justify-items:center;gap:var(--s2-spacing-100);text-align:center}
.media-upload-drop[data-drop-target="true"]{border-color:var(--s2d-accent);background:var(--s2-blue-100)}
.media-upload-drop p{margin:0;color:var(--s2-gray-700);line-height:1.6}
.media-upload-drop[data-compact="true"]{display:flex;align-items:center;justify-content:space-between;gap:var(--s2-spacing-200);min-height:64px;padding:var(--s2-spacing-200) var(--s2-spacing-300);border-style:solid;background:var(--s2d-layer);text-align:start}
.media-upload-list{list-style:none;margin:0;padding:0;display:grid;gap:var(--s2-spacing-100);max-height:320px;overflow:auto}
.media-upload-item{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;gap:var(--s2-spacing-200);padding:var(--s2-spacing-100);border:1px solid var(--s2d-border);border-radius:var(--s2d-radius);min-width:0}
.media-upload-item[data-state="failed"]{border-color:var(--s2d-negative)}
.media-upload-thumb{display:grid;place-items:center;width:44px;height:44px;overflow:hidden;border-radius:var(--s2d-radius-medium);background:var(--s2-gray-100);color:var(--s2-gray-700)}
.media-upload-thumb img{width:100%;height:100%;object-fit:cover}
.media-upload-copy{display:grid;gap:2px;min-width:0}
.media-upload-name{font-weight:600;overflow-wrap:anywhere}
.media-upload-meta{color:var(--s2-gray-700);font-size:var(--s2-font-size-75)}
.media-upload-status{display:grid;justify-items:end;gap:2px;min-width:104px;max-width:190px;text-align:end}
.media-upload-summary{display:flex;justify-content:space-between;gap:var(--s2-spacing-200);margin:0;color:var(--s2-gray-700);font-size:var(--s2-font-size-75)}
.media-picker-list{list-style:none;margin:var(--s2-spacing-200) 0 0;padding:0;display:grid;gap:var(--s2-spacing-100);max-height:420px;overflow:auto}
.media-picker-row{width:100%;min-height:64px;display:grid;grid-template-columns:56px minmax(0,1fr) auto;align-items:center;gap:var(--s2-spacing-200);padding:var(--s2-spacing-100);border:1px solid var(--s2d-border);border-radius:var(--s2d-radius);background:var(--s2d-layer-raised);color:inherit;text-align:start}
.media-picker-row:hover:not(:disabled){background:var(--s2-gray-75)}
.media-picker-row:focus-visible{outline:2px solid var(--s2d-focus);outline-offset:2px}
.media-picker-row:disabled{cursor:not-allowed;background:var(--s2-gray-50)}
.media-picker-thumb{width:56px;height:44px;object-fit:cover;border-radius:var(--s2-radius,4px);background:var(--s2-gray-100)}
.media-picker-copy{display:grid;gap:var(--s2-spacing-50);min-width:0}
.media-picker-copy strong{overflow-wrap:anywhere}
.media-publication-summary{display:grid;grid-template-columns:44px minmax(0,1fr);gap:var(--s2-spacing-200);align-items:center;padding:var(--s2-spacing-100) var(--s2-spacing-200);border:1px solid var(--s2d-border);border-radius:var(--s2d-radius);background:var(--s2d-layer)}
.media-publication-thumb{display:grid;place-items:center;width:44px;height:44px;overflow:hidden;border-radius:var(--s2d-radius-medium);background:var(--s2-gray-100);color:var(--s2-gray-700)}
.media-publication-thumb img{width:100%;height:100%;object-fit:cover}
.media-publication-summary-copy{display:grid;gap:2px;min-width:0}
.media-publication-summary strong{display:block;font-size:var(--ownword-font-body);font-weight:600;overflow-wrap:anywhere;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.media-publication-summary p{margin:2px 0 0;color:var(--s2-gray-700);font-size:var(--s2-font-size-75);line-height:1.5}
.media-publication-copy{font-size:min(var(--s2-font-size-100),14px);line-height:1.5}
.media-publication-footnote{margin:0}
.media-publication-fields>div{padding:6px var(--s2-spacing-200)}
.media-publication-identity{display:flex;align-items:center;gap:var(--s2-spacing-200);margin-top:var(--s2-spacing-100)}
.media-publication-identity>div{display:grid;gap:2px;min-width:0}
.media-publication-identity strong{font-size:var(--ownword-font-body);font-weight:600;overflow-wrap:anywhere}
.media-publication-identity .identifier{padding:0;border:0;margin:0;min-width:0}
.media-publication-status{display:flex;align-items:center;gap:var(--s2-spacing-200);margin-block:var(--s2-spacing-200)}
.media-publication-status p{margin:0;color:var(--s2-gray-700);line-height:1.7}
.media-publication-links{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s2-spacing-100);margin-top:var(--s2-spacing-300)}
.media-proof{margin-top:var(--s2-spacing-300);border-top:1px solid var(--s2d-border);padding-top:var(--s2-spacing-300)}
.media-proof summary{cursor:pointer;min-height:44px;font-weight:600}
.media-proof-body{display:grid;gap:var(--s2-spacing-200);padding-top:var(--s2-spacing-200)}
[role="dialog"][data-modal-title="media-detail"]{max-height:calc(100dvh - 32px)}
[role="dialog"][data-modal-title="media-detail"] > div:has(> .ownword-dialog-content){padding-bottom:var(--s2-spacing-200);scrollbar-width:thin;scrollbar-color:var(--s2-gray-500) transparent}
[role="dialog"][data-modal-title="media-detail"] > div:last-child{padding-block:10px}
[role="dialog"][data-modal-title^="media-publication-"]{max-height:calc(100dvh - 32px)}
[role="dialog"][data-modal-title^="media-publication-"] > div:has(> .ownword-dialog-content){padding-bottom:var(--s2-spacing-200);scrollbar-width:thin;scrollbar-color:var(--s2-gray-500) transparent}
[role="dialog"][data-modal-title^="media-publication-"] > div:last-child{padding-block:10px}
@media(max-width:900px){.media-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.media-detail-layout{grid-template-columns:minmax(0,1fr)}.media-detail-preview .media-preview.detail{max-height:300px}}
@media(max-width:650px){.media-grid{grid-template-columns:minmax(0,1fr)}.media-page-heading{grid-template-columns:minmax(0,1fr)}.media-page-heading-action{justify-self:start}.media-toolbar{align-items:stretch}.media-toolbar .media-search,.media-toolbar .media-type-picker{flex-basis:100%}.media-facts{grid-template-columns:minmax(86px,auto) minmax(0,1fr);gap:var(--s2-spacing-50) var(--s2-spacing-200)}.media-picker-row{grid-template-columns:48px minmax(0,1fr)}.media-picker-thumb{width:48px;height:48px}.media-picker-row>.media-state{grid-column:2}.media-detail-preview .media-preview.detail{max-height:220px}.media-detail-preview .media-preview.detail img{max-height:220px}.media-upload-item{grid-template-columns:40px minmax(0,1fr)}.media-upload-status{grid-column:2;justify-items:start;text-align:start}.media-publication-summary{grid-template-columns:44px minmax(0,1fr)}.media-publication-thumb{width:44px;height:44px}
.media-publication-fields>div{grid-template-columns:minmax(84px,auto) minmax(0,1fr);gap:8px;padding:6px var(--s2-spacing-100)}
.media-publication-fields>div:first-child{grid-template-columns:minmax(0,1fr);gap:2px}
.media-publication-fields dt{line-height:1.3}
.media-publication-title-value{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}
.media-publication-bap{font-size:12px}}
@media(max-width:380px){.media-detail-preview .media-preview.detail{min-height:160px;max-height:180px}.media-detail-preview .media-preview.detail img{max-height:160px}
[role="dialog"][data-modal-title^="media-publication-"] > div:last-child{padding-inline:var(--s2-spacing-100)!important}
[role="dialog"][data-modal-title^="media-publication-"] > div:last-child > div{flex-wrap:nowrap!important;gap:var(--s2-spacing-100)!important}
[role="dialog"][data-modal-title^="media-publication-"] > div:last-child button{min-width:0!important;padding-inline:6px!important;white-space:nowrap;flex:1 1 auto}
.media-publication-fields>div{grid-template-columns:minmax(76px,auto) minmax(0,1fr);gap:6px;padding:6px var(--s2-spacing-100)}
.media-publication-fields>div:first-child{grid-template-columns:minmax(0,1fr);gap:2px}
.media-publication-title-value,.media-publication-bap{font-size:11px}
.media-publication-copy,.media-publication-footnote,.media-publication-title-note,.media-publication-fields-heading{font-size:13px}
}
@media(max-width:360px){
[role="dialog"][data-modal-title^="media-publication-"] .ownword-dialog-content > .media-publication-footnote,
[role="dialog"][data-modal-title^="media-publication-"] .ownword-dialog-content > .media-publication-title-note{display:block!important}
}
`;

function useMediaLibrary(actor, settings = {}) {
  const M = window.OwnwordMediaModel;
  const settingsRef = React.useRef(settings);
  settingsRef.current = settings;
  const actorRef = React.useRef(actor || '');
  actorRef.current = actor || '';
  const [data, setData] = React.useState(() => ({items: [], readFailure: false}));
  const [journal, setJournal] = React.useState(() => ({operations: [], readFailure: false}));
  const [notice, setNotice] = React.useState('');
  const storage = React.useCallback(() => {
    if (settingsRef.current.mediaStorage === 'failure') throw new Error('mediaStorage');
    return localStorage;
  }, []);
  const reload = React.useCallback((notify = true) => {
    try {
      const store = storage();
      setData(M.load(actorRef.current, store));
      setJournal(M.loadOperations(actorRef.current, store));
      if (notify) window.dispatchEvent(new Event('ownword-media'));
    } catch (error) {
      console.warn('[Ownword media] reload failed', {actor: actorRef.current, issue: error.message});
      setData(previous => ({...previous, readFailure: true}));
      setJournal(previous => ({...previous, readFailure: true}));
    }
  }, [storage]);
  React.useEffect(() => {
    reload();
    const update = () => reload(false);
    window.addEventListener('ownword-media', update);
    return () => window.removeEventListener('ownword-media', update);
  }, [actor, settings.mediaStorage, reload]);
  const notify = React.useCallback(message => setNotice(message || ''), []);
  const resolve = React.useCallback(records => M.resolveRecords(records), []);
  return {data, journal, reload, storage, notify, resolve};
}

function useMediaPreviews(items) {
  const M = window.OwnwordMediaModel;
  const [sources, setSources] = React.useState({});
  const signature = items.map(item => item.id).join('|');
  React.useEffect(() => {
    let active = true;
    setSources({});
    for (const item of items) {
      M.getSrc(item).then(src => {
        if (!active) return;
        setSources(previous => ({...previous, [item.id]: src || ''}));
      }).catch(error => {
        if (!active) return;
        console.warn('[Ownword media] preview failed', {item: item.id, issue: error.message});
        setSources(previous => ({...previous, [item.id]: ''}));
      });
    }
    return () => {active = false;};
  }, [signature]);
  return sources;
}

function mediaText(h, t, key) {return h(key) || t(key) || key;}
function mediaKindLabel(h, t, kind) {return mediaText(h, t, kind === 'image' ? 'mediaImages' : kind === 'video' ? 'mediaVideo' : kind === 'audio' ? 'mediaAudio' : 'mediaAll');}
function mediaPublicKind(kind) {return {image: 'Image', video: 'Video', audio: 'Audio'}[kind] || 'Media';}
function mediaPublicKindLabel(h, t, kind) {
  const key = kind === 'image' ? 'mediaPublicTypeImage' : kind === 'video' ? 'mediaPublicTypeVideo' : kind === 'audio' ? 'mediaPublicTypeAudio' : 'mediaPublicTypeMedia';
  const value = (h && h(key)) || (t && t(key)) || '';
  return value && value !== key ? value : mediaPublicKind(kind);
}
function mediaTitle(item, h, t) {return item.title || item.originalName || mediaText(h, t, 'contentUntitled');}
function mediaBytes(bytes, locale) {
  const value = Number(bytes) || 0;
  return value >= 1024 * 1024 ? (value / (1024 * 1024)).toFixed(value >= 10 * 1024 * 1024 ? 1 : 2).replace(/\.0+$/, '') + ' MiB' : value >= 1024 ? (value / 1024).toFixed(value >= 10 * 1024 ? 0 : 1).replace(/\.0$/, '') + ' KiB' : value + ' B';
}
function mediaDuration(value) {
  if (!Number.isFinite(Number(value)) || Number(value) <= 0) return '';
  const seconds = Math.round(Number(value));
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}
function mediaStatusKey(status) {return status === 'published' ? 'mediaPublished' : status === 'staged' ? 'mediaReadyToPublish' : status === 'publishing' ? 'mediaPublishing' : status === 'failed' ? 'mediaFailed' : 'mediaLocal';}
function mediaPublicUrl(item, record) {return record?.publicUrl || item.publicUrl || (item.txid ? 'https://media.ownword.example/' + item.txid : '');}
function mediaPageUrl(item, record) {const txid=record?.txid||item.txid;return txid?location.origin+location.pathname+'#/content/'+txid:mediaPublicUrl(item,record);}
function mediaStore(library) {try {return library.storage();} catch {return null;}}
function mediaRecordFor(item, storage) {
  if (!storage) return null;
  const M = window.OwnwordMediaModel;
  try {return M.records(storage).find(record => record.id === item.recordId || (item.txid && record.txid === item.txid)) || null;} catch {return null;}
}
function mediaUsage(item, storage) {
  const M = window.OwnwordMediaModel;
  if (!storage || item.status !== 'published') return {count: 0, record: null};
  const record = mediaRecordFor(item, storage);
  if (!record) return {count: 0, record: null};
  const content = window.OwnwordContentModel?.load() || {records: [], drafts: []};
  const count = [...(content.records || []), ...(content.drafts || []).filter(entry => entry.authorBapId === item.authorBapId)]
    .filter(entry => M.isReferenced(entry.content || '', record)).length;
  return {count, record};
}
function mediaPublicationPending(item, operations = []) {
  return item?.status === 'publishing' || operations.some(operation => operation.itemId === item?.id && ['review', 'submitting', 'unknown', 'indexing'].includes(operation.phase));
}
function MediaStyleSheet() {return <style>{mediaLibraryCss}</style>;}
function MediaState({item, h, t}) {
  const status = item.status || 'draft';
  return <span className="media-state" data-state={status}><UiIcon name={status === 'published' ? 'Checkmark' : status === 'failed' ? 'AlertTriangle' : 'FileText'}/><span>{mediaText(h, t, mediaStatusKey(status))}</span></span>;
}
function MediaPreview({item, src, h, t, detail = false}) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [src, item.id]);
  const kind = item.kind || window.OwnwordMediaModel.kindOf(item.mime || item.type);
  const title = mediaTitle(item, h, t);
  let content;
  if (!src || failed) content = <span className="media-preview-fallback"><UiIcon name={kind === 'audio' ? 'Play' : 'FileText'}/><span>{mediaText(h, t, 'mediaPreviewUnavailable')}</span></span>;
  else if (kind === 'image') content = <img src={src} alt={title} loading="lazy" onError={() => setFailed(true)}/>;
  else if (kind === 'video') content = detail ? <video src={src} controls playsInline preload="metadata" aria-label={title} onError={() => setFailed(true)}/> : <span className="media-play-mark" aria-hidden="true"><UiIcon name="Play"/></span>;
  else content = detail ? <audio src={src} controls preload="metadata" aria-label={title} onError={() => setFailed(true)}/> : <span className="media-preview-fallback"><UiIcon name="Play"/><span>{mediaText(h, t, 'mediaAudio')}</span>{mediaDuration(item.duration) && <span>{mediaDuration(item.duration)}</span>}</span>;
  return <div className={'media-preview' + (detail ? ' detail' : '')} data-media-preview={item.id}>{!detail && <span className="media-type-badge">{mediaPublicKindLabel(h, t, kind)}</span>}{content}</div>;
}
function MediaCard({item, src, h, t, locale, onOpen, actions, usage = 0}) {
  const M = window.OwnwordMediaModel;
  const duration = mediaDuration(item.duration);
  const details = [item.mime || M.kindOf(item.mime), mediaBytes(item.size, locale), duration].filter(Boolean).join(' · ');
  return <li className="media-card" data-media-id={item.id} data-media-status={item.status}>
    <ContentRowLink className="media-card-open" href={'#/media/' + encodeURIComponent(item.id)} onClick={event => {if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {event.preventDefault(); onOpen(item.id);}}}>
      <MediaPreview item={item} src={src || item.src} h={h} t={t}/>
      <div className="media-card-body"><h3 className="media-card-title">{mediaTitle(item, h, t)}</h3><p className="media-card-meta">{details}</p><div className="media-card-foot"><MediaState item={item} h={h} t={t}/><span className="media-card-sep" aria-hidden="true">·</span><span>{mediaText(h, t, usage > 0 ? 'mediaUsageCount' : 'mediaNotUsed').replace('{count}', usage)}</span></div></div>
    </ContentRowLink>
    {actions && <div className="media-card-menu">{actions}</div>}
  </li>;
}

function MediaLibrary({actor, h, t, locale, identity, connected, onConnect, onIdentity, failCopy, settings, setSettings, onAccountEvent, selectedId, standalone=false}) {
  const library = useMediaLibrary(actor, settings);
  const label = key => mediaText(h, t, key);
  const [search, setSearch] = React.useState('');
  const [kind, setKind] = React.useState('all');
  const [detailId, setDetailId] = React.useState(selectedId || null);
  const [uploadFiles, setUploadFiles] = React.useState(null);
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState(null);
  const [publicationQueue, setPublicationQueue] = React.useState([]);
  const publicationItem = publicationQueue[0] || null;
  const queueRef = React.useRef(publicationQueue);
  queueRef.current = publicationQueue;
  React.useEffect(() => () => {for (const item of queueRef.current) if (item.src) URL.revokeObjectURL(item.src);}, []);
  const published = library.data.items.filter(item => item.status === 'published');
  const sources = useMediaPreviews(published);
  React.useEffect(() => {setDetailId(null); setDeleteId(null); setUploadOpen(false); setPublicationQueue([]); setSearch(''); setKind('all');}, [actor]);
  React.useEffect(() => {setDetailId(selectedId || null);}, [selectedId, actor]);
  // 详情弹窗与地址栏同步：浏览器后退关闭弹窗，关闭时返回打开前的历史位置。
  React.useEffect(() => {
    const sync = () => {
      const match = /^#\/media\/([^/?#]+)$/.exec(location.hash);
      setDetailId(match ? decodeURIComponent(match[1]) : null);
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  function openDetail(id) {
    setDetailId(id);
    const hash = '#/media/' + encodeURIComponent(id);
    if (location.hash !== hash) history.pushState({...(history.state || {}), ownwordMediaDetail: true}, '', hash);
  }
  function closeDetail() {
    setDetailId(null);
    if (!location.hash.startsWith('#/media/')) return;
    if (history.state?.ownwordMediaDetail) history.back();
    else history.replaceState(history.state, '', '#/media');
  }
  const failed = library.data.readFailure || settings.media === 'failure';
  const items = settings.media === 'empty' ? [] : published;
  const query = search.trim().toLocaleLowerCase();
  const visible = items.filter(item => (kind === 'all' || item.kind === kind) && (!query || [item.title, item.originalName, item.note, item.mime].some(value => (value || '').toLocaleLowerCase().includes(query))));
  const deleteItem = items.find(item => item.id === deleteId);
  const deleteUsage = deleteItem ? mediaUsage(deleteItem, mediaStore(library)) : {count: 0};
  const canDelete = ['draft', 'failed'].includes(deleteItem?.status) && !deleteUsage.count && !mediaPublicationPending(deleteItem, library.journal.operations);
  function retry() {setSettings(previous => ({...previous, media: 'normal', mediaStorage: 'normal'})); library.reload();}
  if (!identity) return <><MediaStyleSheet/><section className="media-library" data-media-screen="gate"><div className="media-empty"><h1 className="task-title" tabIndex="-1">{label('mediaGateTitle')}</h1><p>{label(connected ? 'mediaGateUnpublished' : 'mediaGateBody')}</p><div className="action-row"><Button variant="accent" data-action="media-connect" onClick={connected ? onIdentity : onConnect}>{label(connected ? 'mediaSetupIdentity' : 'connect')}</Button></div></div></section></>;
  return <><MediaStyleSheet/><section className="media-library" data-media-screen="library" data-standalone={standalone || undefined} aria-label={label('mediaLibrary')}>
    <header className="media-page-heading">
      <div className="media-page-heading-copy">
        {standalone ? <h1 className="media-library-title" tabIndex="-1">{label('mediaLibrary')}</h1> : <h2 className="media-library-title" tabIndex="-1">{label('mediaLibrary')}</h2>}
        <p>{label('mediaIntro')}</p>
        <p className="media-page-heading-hint" data-media-limit={window.OwnwordMediaModel.MAX_BYTES}>{label('mediaLimitShort').replace('{max}', mediaBytes(window.OwnwordMediaModel.MAX_BYTES, locale))}</p>
      </div>
      <div className="media-page-heading-action"><S2.FileTrigger acceptedFileTypes={window.OwnwordMediaModel.allowedTypes} allowsMultiple onSelect={files => {setUploadFiles(files); setUploadOpen(true);}}><Button variant="accent" data-action="media-upload"><UiIcon name="Upload"/>{label('mediaUpload')}</Button></S2.FileTrigger></div>
    </header>
    {!!items.length && !failed && <div className="media-toolbar">
      <S2.SearchField UNSAFE_className="media-search" aria-label={label('mediaSearch')} placeholder={label('mediaSearch')} value={search} onChange={setSearch} data-action="media-search"/>
      <S2.Picker UNSAFE_className="media-type-picker" aria-label={label('mediaTypeLabel')} selectedKey={kind} onSelectionChange={setKind} data-action="media-type">{mediaKinds.map(value => <S2.PickerItem key={value} id={value}>{mediaKindLabel(h, t, value)}</S2.PickerItem>)}</S2.Picker>
    </div>}
    {library.notice && <p className="draft-message" role="status" data-media-notice={library.notice}>{label(library.notice)}</p>}
    {failed ? <div className="media-empty" role="alert" data-media-error="load"><h2>{label('mediaLoadFailed')}</h2><p>{label('mediaLoadFailedBody')}</p><Button data-action="media-retry" onClick={retry}>{label('retry')}</Button></div> : !items.length ? <div className="media-empty" data-media-empty="library"><UiIcon name="Upload"/><h2>{label('mediaEmptyTitle')}</h2><p>{label('mediaEmptyBody')}</p></div> : !visible.length ? <div className="media-empty" data-media-empty="search"><h2>{label('mediaNoResults')}</h2><p>{label('mediaNoResultsBody')}</p><Button data-action="media-clear-filters" onClick={() => {setSearch(''); setKind('all');}}>{label('mediaClearFilters')}</Button></div> : <ul className="media-grid" aria-label={label('mediaLibrary')}>{visible.map(item => <MediaCard key={item.id} item={item} src={sources[item.id]} h={h} t={t} locale={locale} onOpen={openDetail} usage={mediaUsage(item, mediaStore(library)).count} actions={<S2.ActionMenu size="L" aria-label={label('mediaManage') + ' · ' + mediaTitle(item, h, t)} data-media-menu={item.id}><S2.MenuItem id="edit" data-action="media-edit" onAction={() => openDetail(item.id)}>{label('mediaEditDetails')}</S2.MenuItem>{item.status === 'published' && <S2.MenuItem id="public" data-action="media-view-public" onAction={() => window.open(mediaPageUrl(item, mediaRecordFor(item, mediaStore(library))), '_blank', 'noopener,noreferrer')}>{label('mediaViewPublic')}</S2.MenuItem>}<S2.MenuItem id="delete" isDestructive isDisabled={!['draft', 'failed'].includes(item.status) || mediaPublicationPending(item, library.journal.operations)} data-action="media-delete" onAction={() => setDeleteId(item.id)}>{label('mediaDelete')}</S2.MenuItem></S2.ActionMenu>}/>)}</ul>}
  </section>
  {uploadOpen && <MediaUploadDialog actor={actor} h={h} t={t} locale={locale} initialFiles={uploadFiles} onPublish={entries => {setPublicationQueue(entries); setUploadOpen(false); setUploadFiles(null);}} onClose={() => {setUploadOpen(false); setUploadFiles(null);}}/>}
  {publicationItem && <MediaPublicationDialog key={publicationItem.id} actor={actor} h={h} t={t} locale={locale} identity={identity} connected={connected} onConnect={onConnect} onIdentity={onIdentity} failCopy={failCopy} settings={settings} onAccountEvent={onAccountEvent} library={library} itemId={publicationItem.id} stagedItem={publicationItem} onUpdateStaged={(id,patch) => setPublicationQueue(previous => previous.map(item => item.id === id ? {...item, ...patch, updatedAt: new Date().toISOString()} : item))} onStagedPublished={id => setPublicationQueue(previous => previous.filter(item => item.id !== id))} onClose={() => setPublicationQueue([])}/>}
  {detailId && <MediaDetailDialog actor={actor} h={h} t={t} locale={locale} identity={identity} connected={connected} onConnect={onConnect} onIdentity={onIdentity} failCopy={failCopy} settings={settings} onAccountEvent={onAccountEvent} library={library} itemId={detailId} onClose={closeDetail} onDeleted={() => {closeDetail(); library.notify('mediaDeleted'); requestAnimationFrame(() => document.querySelector('.media-library-title')?.focus({preventScroll: true}));}}/>}
  {deleteItem && <Modal title={label('mediaDeleteTitle')} titleKey="media-delete" closeLabel={label('close')} onCancel={() => setDeleteId(null)}><p>{label(canDelete ? 'mediaDeleteBody' : mediaPublicationPending(deleteItem, library.journal.operations) ? 'mediaDeletePending' : !['draft', 'failed'].includes(deleteItem.status) ? 'mediaDeletePublished' : 'mediaDeleteReferenced')}</p><strong className="draft-dialog-title">{mediaTitle(deleteItem, h, t)}</strong><div className="action-row"><Button data-action="media-delete-cancel" onClick={() => setDeleteId(null)}>{label('cancel')}</Button><Button variant="negative" data-action="media-delete-confirm" disabled={!canDelete} onClick={async () => {try {await window.OwnwordMediaModel.deleteItem(library.storage(), actor, deleteItem.id); setDeleteId(null); library.reload(); library.notify('mediaDeleted');} catch (error) {library.notify(error.message === 'mediaStorage' ? 'mediaStorage' : 'mediaDeleteFailed');}}}>{label('mediaDelete')}</Button></div></Modal>}
  </>;

}

async function mediaFileMetadata(file) {
  if (!file?.type || (!file.type.startsWith('image/') && !file.type.startsWith('video/') && !file.type.startsWith('audio/'))) return {};
  return new Promise(resolve => {
    const url = URL.createObjectURL(file);
    const image = file.type.startsWith('image/');
    const probe = document.createElement(image ? 'img' : 'video');
    let done = false;
    const finish = details => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      probe.onload = probe.onerror = probe.onloadedmetadata = null;
      if (!image) {probe.removeAttribute('src'); probe.load();}
      URL.revokeObjectURL(url);
      resolve(details);
    };
    const timer = setTimeout(() => finish({}), 3000);
    probe.onload = () => finish({width: probe.naturalWidth, height: probe.naturalHeight});
    probe.onerror = () => finish({});
    probe.onloadedmetadata = () => finish({duration: probe.duration});
    probe.src = url;
  });
}

function MediaUploadDialog({actor, h, t, locale, initialFiles, onPublish, onClose}) {
  const M = window.OwnwordMediaModel;
  const label = key => mediaText(h, t, key);
  const [entries, setEntries] = React.useState([]);
  const returnFocus = React.useRef(document.activeElement);
  const active = React.useRef(true);
  React.useEffect(() => {active.current = true; return () => {active.current = false;};}, []);
  const ready = entries.filter(entry => entry.state === 'ready').length;
  const failed = entries.filter(entry => entry.state === 'failed').length;
  const busy = entries.some(entry => entry.state === 'validating');
  function update(id, patch) {if (active.current) setEntries(previous => previous.map(entry => entry.id === id ? {...entry, ...patch} : entry));}
  async function addFiles(files) {
    const selected = Array.from(files || []).map(file => {
      const id = crypto.randomUUID?.() || 'upload-' + Date.now() + '-' + Math.random().toString(36).slice(2);
      const preview = URL.createObjectURL(file);
      return {id, file, name: file.name, type: file.type, size: file.size, preview, state: 'validating', progress: 15, error: ''};
    });
    if (!selected.length) return;
    setEntries(previous => [...previous, ...selected]);
    const results = await Promise.all(selected.map(async entry => {
      try {
        const checked = M.validate(entry.file);
        if (!checked.ok) throw new Error(checked.error || 'mediaInvalid');
        if (entry.file.size > M.MAX_BYTES) throw new Error('mediaTooLarge');
        const metadata = await mediaFileMetadata(entry.file);
        const staged = {...M.stageItem(actor, entry.file, metadata), src: entry.preview};
        update(entry.id, {state: 'ready', progress: 100, staged});
        return staged;
      } catch (error) {
        console.warn('[Ownword media] upload rejected', {actor, name: entry.name, bytes: entry.size, issue: error.message});
        if (entry.preview) URL.revokeObjectURL(entry.preview);
        update(entry.id, {state: 'failed', progress: 100, error: error.message || 'mediaUploadFailed'});
        return false;
      }
    }));
    if (!active.current) return;
    return results.filter(Boolean);
  }
  const imported = React.useRef(false);
  React.useEffect(() => {
    if (imported.current) return;
    imported.current = true;
    if (initialFiles?.length) addFiles(initialFiles);
  }, []);
  function dropped(event) {
    const files = event.dataTransfer?.files || event.nativeEvent?.dataTransfer?.files;
    if (files?.length) addFiles(files);
  }
  return <Modal returnFocus={returnFocus.current} title={label('mediaUploadTitle')} titleKey="media-upload" context={label('mediaLibrary')} closeLabel={label('close')} onCancel={busy ? () => {} : onClose}>
    <MediaStyleSheet/>
    <p className="media-upload-intro">{label('mediaUploadIntro')}</p>
    <div onDropCapture={event => {if (event.dataTransfer?.files?.length) {event.preventDefault(); event.stopPropagation(); dropped(event);}}}>
      <S2.DropZone UNSAFE_className="media-upload-drop" data-compact={entries.length ? 'true' : undefined} aria-label={label('mediaDropzone')} data-action="media-dropzone" onDrop={dropped}>
        {entries.length ? <><p>{label('mediaDropMore')}</p><S2.FileTrigger acceptedFileTypes={M.allowedTypes} allowsMultiple onSelect={addFiles}><Button data-action="media-choose-files">{label('mediaAddMore')}</Button></S2.FileTrigger></> : <><UiIcon name="Upload"/><p>{label('mediaDropBody').replace('{max}', mediaBytes(M.MAX_BYTES, locale))}</p><S2.FileTrigger acceptedFileTypes={M.allowedTypes} allowsMultiple onSelect={addFiles}><Button variant="accent" data-action="media-choose-files">{label('mediaChooseFiles')}</Button></S2.FileTrigger><p className="media-upload-meta">{label('mediaLimit')}</p></>}
      </S2.DropZone>
    </div>
    {!!entries.length && <ul className="media-upload-list" aria-label={label('mediaUploadProgress')}>{entries.map(entry => <li className="media-upload-item" key={entry.id} data-upload-state={entry.state} data-upload-name={entry.name}>
      <span className="media-upload-thumb" aria-hidden="true">{entry.preview ? <img src={entry.preview} alt=""/> : <UiIcon name={entry.type.startsWith('video/') ? 'Play' : entry.type.startsWith('audio/') ? 'Play' : 'FileText'}/>}</span>
      <div className="media-upload-copy"><span className="media-upload-name">{entry.name}</span><span className="media-upload-meta">{entry.type || label('mediaUnknownType')} · {mediaBytes(entry.size, locale)}</span></div>
      <div className="media-upload-status">
        {entry.state === 'validating' ? <><S2.ProgressBar label={label('mediaValidating')} value={entry.progress} data-upload-progress={entry.progress}/><span className="media-upload-meta">{label('mediaValidating')}</span></> : <span className={entry.state === 'failed' ? 'field-error' : 'media-upload-meta'} role={entry.state === 'failed' ? 'alert' : 'status'}>{label(entry.state === 'ready' ? 'mediaReadyToPublish' : entry.error)}</span>}
      </div>
    </li>)}</ul>}
    {!!entries.length && <p className="media-upload-summary" role="status"><span>{label('mediaStagedSummary').replace('{ready}', ready).replace('{failed}', failed)}</span>{busy && <span className="hint">{label('mediaUploadKeepOpen')}</span>}</p>}
    <div className="action-row"><Button data-action="media-upload-close" disabled={busy} onClick={onClose}>{label('mediaCancel')}</Button><Button variant="accent" data-action="media-upload-publish" disabled={busy || !ready} onClick={() => onPublish(entries.filter(entry => entry.staged).map(entry => entry.staged))}>{label('mediaPublish')}</Button></div>
  </Modal>;
}

function MediaDetailDialog({actor, h, t, locale, identity, connected, onConnect, onIdentity, failCopy, settings, onAccountEvent, library, itemId, stagedItem, onUpdateStaged, onRemoveStaged, onStagedPublished, onClose, onDeleted}) {
  const M = window.OwnwordMediaModel;
  const label = key => mediaText(h, t, key);
  const item = stagedItem || library.data.items.find(entry => entry.id === itemId);
  const [title, setTitle] = React.useState(item?.title || '');
  const [note, setNote] = React.useState(item?.note || '');
  const [tags, setTags] = React.useState(item?.tags || []);
  const [message, setMessage] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [publication, setPublication] = React.useState(false);
  const returnFocus = React.useRef(document.activeElement);
  const sources = useMediaPreviews(item ? [item] : []);
  const store = mediaStore(library);
  const record = item ? mediaRecordFor(item, store) : null;
  const url = mediaPageUrl(item || {}, record);
  const [copyFeedback, copy] = useCopyValue(url, failCopy);
  React.useEffect(() => {setTitle(item?.title || ''); setNote(item?.note || ''); setTags(item?.tags || []); setMessage(''); setConfirmDelete(false);}, [itemId, actor, Boolean(item)]);
  if (publication) return <MediaPublicationDialog actor={actor} h={h} t={t} locale={locale} identity={identity} connected={connected} onConnect={onConnect} onIdentity={onIdentity} failCopy={failCopy} settings={settings} onAccountEvent={onAccountEvent} library={library} itemId={itemId} stagedItem={item.status === 'staged' ? item : undefined} onUpdateStaged={onUpdateStaged} onStagedPublished={onStagedPublished} onClose={() => setPublication(false)}/>;
  if (!item) return <Modal title={label('mediaMissing')} titleKey="media-missing" closeLabel={label('close')} onCancel={onClose}><MediaStyleSheet/><p>{label('mediaMissingBody')}</p><div className="action-row"><Button onClick={onClose}>{label('close')}</Button></div></Modal>;
  const usage = mediaUsage(item, store);
  const publicationPending = mediaPublicationPending(item, library.journal.operations);
  const dirty = title !== (item.title || '') || note !== (item.note || '') || JSON.stringify(tags) !== JSON.stringify(item.tags || []);
  const lockedStaged = item.status === 'staged' && ['accepted','unknown'].includes(item.operation?.phase);
  const protectedFromDelete = lockedStaged || (item.status !== 'staged' && (!['draft', 'failed'].includes(item.status) || usage.count > 0 || publicationPending));
  const duration = mediaDuration(item.duration);
  const dimensions = item.width && item.height ? item.width + ' × ' + item.height : '';
  const proofSetting = settings.proof || 'record';
  const proof = proofSetting === 'record' ? (record?.proof || record?.signature || 'valid') : proofSetting;
  const confirmation = settings.proofConfirmation === 'record' ? (record?.confirmation || 'pending') : settings.proofConfirmation || 'record';
  async function save() {
    setSaving(true); setMessage('');
    try {if (lockedStaged) return; if (item.status === 'staged') onUpdateStaged(item.id, {title: title.trim(), note: note.trim(), tags: window.OwnwordContentModel.normalizeTags(tags)}); else {M.updateItem(library.storage(), actor, item.id, {title: title.trim(), note: note.trim(), tags: window.OwnwordContentModel.normalizeTags(tags)}); library.reload();} setMessage('mediaDetailsSaved');}
    catch (error) {console.warn('[Ownword media] details save failed', {item: item.id, issue: error.message}); setMessage(error.message === 'mediaStorage' ? 'mediaStorage' : error.message === 'mediaPublicTagsLocked' ? 'mediaPublicTagsLocked' : 'mediaSaveFailed');}
    finally {setSaving(false);}
  }
  async function remove() {
    setDeleting(true);
    if (item.status === 'staged') {if(lockedStaged)return;if(item.src)URL.revokeObjectURL(item.src);onRemoveStaged(item.id); onDeleted?.(); return;}
    try {await M.deleteItem(library.storage(), actor, item.id); library.reload(); onDeleted?.();}
    catch (error) {console.warn('[Ownword media] delete failed', {item: item.id, issue: error.message}); setMessage('mediaDeleteFailed'); setDeleting(false);}
  }
  const needsPublication = ['staged', 'draft', 'failed'].includes(item.status) || publicationPending;
  const publish = () => {if (!identity) {connected ? onIdentity({action: 'media-publish', itemId}) : onConnect(); return;} setPublication(true);};
  return <Modal size="L" returnFocus={returnFocus.current} title={mediaTitle(item, h, t)} titleKey="media-detail" closeLabel={label('close')} onCancel={onClose} context={label('mediaTab') + ' · ' + label(mediaStatusKey(item.status))}>
    <MediaStyleSheet/>
    <div className="media-detail-layout">
      <section className="media-detail-preview" aria-label={mediaTitle(item, h, t)}>
        <MediaPreview item={item} src={sources[item.id]} h={h} t={t} detail/>
        <dl className="media-facts">
          <dt>{label('mediaOriginalName')}</dt><dd>{item.originalName || '—'}</dd>
          <dt>{label('mediaMime')}</dt><dd>{item.mime || '—'}</dd>
          <dt>{label('mediaSize')}</dt><dd>{mediaBytes(item.size, locale)}</dd>
          {(dimensions || duration) && <><dt>{label(dimensions ? 'mediaDimensions' : 'mediaDuration')}</dt><dd>{dimensions || duration}</dd></>}
        </dl>
      </section>
      <section className="media-detail-panel">
        <div className="media-detail-status"><MediaState item={item} h={h} t={t}/><span className="hint" data-media-usage={usage.count}>{label(usage.count ? 'mediaUsageCount' : 'mediaNotUsed').replace('{count}', usage.count)}</span></div>
        {item.status === 'published' && <div className="media-detail-proof"><ChainRecord variant="disclosure" title={label('mediaProof')} status={{state:proof==='valid'?'valid':proof==='failed'?'failed':'unknown',label:label('proof-' + proof)}} primary={record?.txid?{label:label('publishSampleTx'),value:record.txid,kind:'txid',copyLabel:t('copyTx')}:undefined} evidence={[{label:label('proofSignature'),status:{state:proof==='valid'?'valid':proof==='failed'?'failed':'unknown',label:label('proof-' + proof)}},{label:label('proofConfirmation'),status:confirmation==='confirmed'?{state:'valid',label:label('confirmed')}:{state:'pending',label:label('pendingConfirmation')}}]} note={label('proofSimulation')} t={t} failCopy={failCopy} target="media-proof"/></div>}
        <form className="media-detail-form" onSubmit={event => {event.preventDefault(); if (dirty && !saving) save();}}>
          <Field id="media-detail-title" label={label('mediaLocalTitle')} value={title} onChange={setTitle} maxLength={120} isDisabled={lockedStaged}/>
          <Field id="media-detail-note" label={label('mediaNote')} value={note} onChange={setNote} multiline maxLength={1000} isDisabled={lockedStaged}/>
          {item.status === 'published' ? <p className="hint" data-media-tags-locked>{label('mediaLocalAndTagsLockedNote')}</p> : <p className="hint">{label('mediaLocalNote')}</p>}
          <TagsField value={tags} onChange={setTags} h={label} t={t} locale={locale} isDisabled={lockedStaged || item.status === 'published'} showHint={false}/>
          <div className="media-detail-save"><Button type="submit" data-action="media-save-details" disabled={lockedStaged || !dirty || saving}>{label(saving ? 'mediaSaving' : 'mediaSaveDetails')}</Button>{message && <p className={message === 'mediaDetailsSaved' ? 'draft-message' : 'field-error'} role={message === 'mediaDetailsSaved' ? 'status' : 'alert'} data-media-detail-message={message}>{label(message)}</p>}</div>
        </form>
        <div className="media-detail-danger">
          {item.status === 'published' && <div className="media-detail-actions"><S2.Link variant="secondary" isStandalone href={url} target="_blank" rel="noopener noreferrer" data-action="media-view-public">{label('mediaViewPublic')}<UiIcon name="OpenIn"/></S2.Link><Button data-action="media-copy-link" onClick={copy}><UiIcon name={copyFeedback === 'copied' ? 'Checkmark' : 'Copy'}/>{label(copyFeedback === 'copied' ? 'mediaLinkCopied' : 'mediaCopyLink')}</Button></div>}
          <Button variant="quiet" data-action="media-delete-request" disabled={protectedFromDelete || deleting} onClick={() => setConfirmDelete(true)}>{label(lockedStaged ? 'mediaActionNeeded' : item.status === 'staged' ? 'mediaRemoveStaged' : 'mediaDelete')}</Button>
          {protectedFromDelete && <p className="hint" data-media-delete-protection>{label(lockedStaged ? item.operation?.phase==='unknown'?'mediaPublishUnknownBody':'mediaServerUpload' : publicationPending ? 'mediaDeletePending' : !['draft', 'failed'].includes(item.status) ? 'mediaDeletePublished' : 'mediaDeleteReferenced')}</p>}
          {copyFeedback === 'copyFailed' && <p className="field-error" role="alert">{label('copyManually')}</p>}
          {confirmDelete && <div className="media-delete-confirm" role="alert"><strong>{label(item.status === 'staged' ? 'mediaRemoveStaged' : 'mediaDeleteTitle')}</strong><p>{label(item.status === 'staged' ? 'mediaRemoveStagedBody' : 'mediaDeleteBody')}</p><div className="action-row"><Button data-action="media-delete-cancel" onClick={() => setConfirmDelete(false)}>{label('cancel')}</Button><Button variant="negative" data-action="media-delete-confirm" disabled={deleting} onClick={remove}>{label(deleting ? 'mediaDeleting' : item.status === 'staged' ? 'mediaRemoveStaged' : 'mediaDelete')}</Button></div></div>}
        </div>
      </section>
    </div>
    <div className="action-row">
      <Button data-action="media-detail-close" onClick={onClose}>{label('close')}</Button>
      {needsPublication && <Button variant="accent" data-action="media-publish" onClick={publish}>{label(publicationPending ? 'mediaCheckPublication' : 'mediaPublish')}</Button>}
    </div>
  </Modal>;
}

function MediaPickerDialog({actor, h, t, locale, onSelect, onClose}) {
  const library = useMediaLibrary(actor);
  const label = key => mediaText(h, t, key);
  const published = library.data.items.filter(item => item.status === 'published');
  const [search, setSearch] = React.useState('');
  const [kind, setKind] = React.useState('all');
  const returnFocus = React.useRef(document.activeElement);
  const sources = useMediaPreviews(published);
  const query = search.trim().toLocaleLowerCase();
  const visible = published.filter(item => (kind === 'all' || item.kind === kind) && (!query || [item.title, item.originalName, item.note].some(value => (value || '').toLocaleLowerCase().includes(query))));
  function select(item) {
    if (item.status !== 'published') return;
    const record = mediaRecordFor(item, mediaStore(library));
    onSelect({record, url: mediaPublicUrl(item, record), kind: item.kind});
  }
  return <Modal returnFocus={returnFocus.current} title={label('mediaPickerTitle')} titleKey="media-picker" closeLabel={label('close')} onCancel={onClose || (() => {})}>
    <MediaStyleSheet/>
    <p>{label('mediaPickerBody')}</p><p className="hint">{label('mediaInsertHint')}</p>
    <div className="media-toolbar" style={{marginTop: 'var(--s2-spacing-300)'}}><S2.SearchField UNSAFE_className="media-search" aria-label={label('mediaSearch')} placeholder={label('mediaSearch')} value={search} onChange={setSearch}/><S2.Picker UNSAFE_className="media-type-picker" aria-label={label('mediaTypeLabel')} selectedKey={kind} onSelectionChange={setKind}>{mediaKinds.map(value => <S2.PickerItem key={value} id={value}>{mediaKindLabel(h, t, value)}</S2.PickerItem>)}</S2.Picker></div>
    {library.data.readFailure ? <div className="media-empty" role="alert"><h2>{label('mediaLoadFailed')}</h2><Button onClick={() => library.reload()}>{label('retry')}</Button></div> : !visible.length ? <div className="media-empty"><h2>{label('mediaPickerEmpty')}</h2><p>{label('mediaPickerEmptyBody')}</p></div> : <ul className="media-picker-list" aria-label={label('mediaPickerTitle')}>{visible.map(item => <li key={item.id}><button type="button" className="media-picker-row" data-picker-media={item.id} disabled={item.status !== 'published'} onClick={() => select(item)} aria-label={mediaTitle(item, h, t) + ' · ' + label(mediaStatusKey(item.status))}>
      {sources[item.id] && item.kind === 'image' ? <img className="media-picker-thumb" src={sources[item.id]} alt=""/> : <span className="media-picker-thumb" style={{display: 'grid', placeItems: 'center'}} aria-hidden="true"><UiIcon name={item.kind === 'audio' ? 'Play' : 'FileText'}/></span>}
      <span className="media-picker-copy"><strong>{mediaTitle(item, h, t)}</strong><span className="media-upload-meta">{item.mime} · {mediaBytes(item.size, locale)}</span></span>
      <span className="media-state" data-state={item.status}>{item.status === 'published' ? label('mediaSelect') : label('mediaPublishFirst')}</span>
    </button></li>)}</ul>}
    <div className="action-row">{onClose && <Button data-action="media-picker-close" onClick={onClose}>{label('cancel')}</Button>}</div>
  </Modal>;
}

function MediaPublicationDialog({actor, h, t, locale, identity, connected, onConnect, onIdentity, failCopy, settings, onAccountEvent, library, itemId, stagedItem, onUpdateStaged, onStagedPublished, onClose}) {
  const M = window.OwnwordMediaModel;
  const label = key => mediaText(h, t, key);
  const staged = Boolean(stagedItem);
  const item = stagedItem || library.data.items.find(entry => entry.id === itemId);
  const existing = staged ? null : library.journal.operations.filter(operation => operation.itemId === itemId).at(-1);
  const initialView = item?.status === 'published' ? 'published' : stagedItem?.operation?.phase === 'accepted' ? 'upload-failed' : stagedItem?.operation?.phase === 'unknown' ? 'unknown' : staged ? 'review' : existing && ['review', 'submitting', 'unknown', 'indexing', 'published'].includes(existing.phase) ? (existing.phase === 'review' ? 'wallet' : existing.phase) : 'review';
  const [view, setView] = React.useState(initialView);
  const [operation, setOperation] = React.useState(stagedItem?.operation || existing || null);
  const [issue, setIssue] = React.useState(existing?.issue || '');
  const returnFocus = React.useRef(document.activeElement);
  const previousActor = React.useRef(actor);
  const serverFailureConsumed = React.useRef(Boolean(stagedItem?.operation));
  const stagedQueryAccepted = React.useRef(false);
  const sources = useMediaPreviews(item ? [item] : []);
  const store = mediaStore(library);
  const resultRecord = staged ? operation?.record || null : operation?.recordId ? mediaRecordFor({...item, recordId: operation.recordId, txid: operation.txid}, store) : item ? mediaRecordFor(item, store) : null;
  const url = mediaPageUrl(item || {}, resultRecord);
  const resultProof = settings.proof === 'record' ? (resultRecord?.proof || resultRecord?.signature || 'valid') : settings.proof || 'valid';
  const resultConfirmation = settings.proofConfirmation === 'record' ? (resultRecord?.confirmation || 'pending') : settings.proofConfirmation || 'pending';
  const [copyFeedback, copy] = useCopyValue(url, failCopy);
  const stagedStorage = () => ({getItem: key => library.storage().getItem(key), setItem: (key,value) => library.storage().setItem(key,value), removeItem: key => library.storage().removeItem(key)});
  React.useEffect(() => {
    if (view !== 'submitting' || !operation) return;
    const timer = setTimeout(async () => {
      try {
        let result;
        if (staged) {
          if (settings.publish === 'sign-failed' || settings.publish === 'broadcast-failed') {
            setIssue(settings.publish === 'sign-failed' ? 'publishSignFailed' : 'publishBroadcastFailed'); setView('failed'); return;
          }
          if (settings.publish === 'unknown' && !stagedQueryAccepted.current) {const unknown={...operation,phase:'unknown'};onUpdateStaged?.(item.id,{operation:unknown});setOperation(unknown); setIssue(''); setView('unknown'); return;}
          const accepted = M.acceptStagedOperation(operation);
          onUpdateStaged?.(item.id, {operation: accepted});
          setOperation(accepted); setView('uploading');
          const uploaded = await M.uploadAcceptedOperation(stagedStorage(), actor, accepted, item.file, {}, async () => {
            await new Promise(resolve => setTimeout(resolve, 600));
            if (settings.publish === 'server-failed' && !serverFailureConsumed.current) {serverFailureConsumed.current = true; throw new Error('mediaServerUpload');}
            return {};
          });
          setOperation(uploaded); setIssue(''); setView('published'); onStagedPublished?.(item.id); library.reload();
          console.info('[Ownword media] staged publication settled', {operation: operation.id, phase: uploaded.phase, actor: operation.actor});
          return;
        }
        if (settings.publish === 'sign-failed') result = M.failOperation(library.storage(), {...operation, issue: 'publishSignFailed'});
        else if (settings.publish === 'broadcast-failed') result = M.failOperation(library.storage(), {...operation, issue: 'publishBroadcastFailed'});
        else if (settings.publish === 'unknown') result = M.queryOperation(library.storage(), operation, 'unknown');
        else result = M.acceptOperation(library.storage(), operation, settings.mediaIndex !== 'delayed');
        const failureIssue = settings.publish === 'sign-failed' ? 'publishSignFailed' : settings.publish === 'broadcast-failed' ? 'publishBroadcastFailed' : '';
        setOperation(result.operation); setIssue(result.operation.issue || failureIssue); setView(result.operation.phase); library.reload();
        console.info('[Ownword media] publication settled', {operation: operation.id, phase: result.operation.phase, actor: operation.actor});
      } catch (error) {
        console.warn('[Ownword media] publication settlement failed', {operation: operation.id, issue: error.message});
        if (staged && ['mediaServerUpload','mediaStorage'].includes(error.message)) {setIssue(error.message === 'mediaStorage' ? 'publishStorage' : 'mediaServerUpload'); setView('upload-failed'); return;}
        if (error.message === 'mediaStorage') {setOperation({...operation, phase: 'unknown'}); setIssue('publishStorage'); setView('unknown');}
        else {
          if (error.message === 'mediaChanged') {try {M.failOperation(library.storage(), operation);} catch (failure) {console.warn('[Ownword media] stale operation could not be closed', {operation: operation.id, issue: failure.message});}}
          setIssue(error.message || 'mediaPublishFailed'); setView('failed');
        }
        library.reload();
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [view, operation?.id, actor, settings.publish, settings.mediaIndex, staged]);
  React.useEffect(() => {
    if (view !== 'review' || (settings.account || 'none') === 'none') return;
    const [phase, action] = settings.account.split('-');
    if (phase !== 'review' || !action) return;
    const timer = setTimeout(() => onAccountEvent(action), 900);
    return () => clearTimeout(timer);
  }, [view, settings.account]);
  React.useEffect(() => {
    if (view !== 'submitting' || (settings.account || 'none') === 'none') return;
    const [phase, action] = settings.account.split('-');
    if (phase !== 'submitting' || !action) return;
    const timer = setTimeout(() => onAccountEvent(action), 500);
    return () => clearTimeout(timer);
  }, [view, settings.account]);
  React.useEffect(() => {
    if (previousActor.current === actor) return;
    previousActor.current = actor;
    if (!staged && operation?.phase === 'review') {try {M.cancelOperation(library.storage(), operation);} catch (error) {console.warn('[Ownword media] review cancellation failed', {operation: operation.id, issue: error.message});}}
    library.notify('mediaIdentityChanged'); library.reload(); onClose();
  }, [actor]);
  if (!item) return <Modal title={label('mediaMissing')} titleKey="media-missing" closeLabel={label('close')} onCancel={onClose}><MediaStyleSheet/><p>{label('mediaMissingBody')}</p><div className="action-row"><Button onClick={onClose}>{label('close')}</Button></div></Modal>;
  function begin() {
    if (!identity) {connected ? onIdentity({action: 'media-publish', itemId}) : onConnect(); return;}
    if (stagedItem?.operation?.phase === 'accepted') {setOperation(stagedItem.operation); setIssue('mediaServerUpload'); setView('upload-failed'); return;}
    if (stagedItem?.operation?.phase === 'unknown') {setOperation(stagedItem.operation); setIssue('publishStillUnknown'); setView('unknown'); return;}
    try {const op = staged ? M.beginStagedOperation(item, actor) : M.beginOperation(library.storage(), actor, item.id); setOperation(op); setIssue(''); setView('wallet'); if (!staged) library.reload();}
    catch (error) {
      if (error.message === 'mediaPending') {
        const pending = M.loadOperations(actor, library.storage()).operations.filter(op => op.itemId === item.id && ['review', 'submitting', 'unknown', 'indexing'].includes(op.phase)).at(-1);
        if (pending) {setOperation(pending); setIssue(''); setView(pending.phase === 'review' ? 'wallet' : pending.phase); library.reload(); return;}
      }
      setIssue(error.message || 'mediaPublishFailed'); setView('failed'); library.reload();
    }
  }
  function cancel() {
    if (staged) {setView('cancelled'); return;}
    if (operation?.phase !== 'review') {setView('cancelled'); return;}
    try {const result = M.cancelOperation(library.storage(), operation); setOperation(result.operation); setView('cancelled'); setIssue(''); library.reload();}
    catch (error) {setIssue(error.message === 'mediaStorage' ? 'mediaStorage' : 'mediaPublishFailed');}
  }
  function approve() {
    try {const submitted = staged ? M.submitStagedOperation(operation, actor) : M.submitOperation(library.storage(), operation, actor); setOperation(submitted); setIssue(''); setView('submitting'); if (!staged) library.reload();}
    catch (error) {setIssue(error.message || 'mediaPublishFailed'); setView(error.message === 'mediaStorage' ? 'wallet' : 'failed'); library.reload();}
  }
  function query() {
    if (staged) {
      if (settings.query === 'accepted') {stagedQueryAccepted.current=true;setOperation({...operation,phase:'submitting'}); setIssue(''); setView('submitting');}
      else if (settings.query === 'not-received') {setIssue('publishNotReceived'); setView('failed');}
      else setIssue('publishStillUnknown');
      return;
    }
    try {const result = M.queryOperation(library.storage(), operation, settings.query || 'accepted'); setOperation(result.operation); setIssue(result.operation.phase === 'not-received' ? 'publishNotReceived' : result.operation.issue || ''); setView(result.operation.phase === 'not-received' ? 'failed' : result.operation.phase); library.reload();}
    catch (error) {setIssue(error.message === 'mediaStorage' ? 'publishStorage' : 'mediaPublishFailed');}
  }
  function retry() {setOperation(null); setIssue(''); setView('review');}
  async function retryUpload() {
    if (!operation || operation.phase !== 'accepted') return;
    setView('uploading'); setIssue('');
    try {
      const uploaded = await M.uploadAcceptedOperation(stagedStorage(), actor, operation, item.file, {}, async () => {
        await new Promise(resolve => setTimeout(resolve, 600));
        if (settings.publish === 'server-failed' && !serverFailureConsumed.current) {serverFailureConsumed.current = true; throw new Error('mediaServerUpload');}
        return {};
      });
      setOperation(uploaded); setView('published'); onStagedPublished?.(item.id); library.reload();
    } catch (error) {setIssue(error.message === 'mediaServerUpload' ? 'mediaServerUpload' : error.message === 'mediaStorage' ? 'publishStorage' : 'mediaPublishFailed'); setView('upload-failed');}
  }
  const titleKey = {review: 'mediaPublicationReview', wallet: 'mediaPublicationWalletTitle', submitting: 'mediaPublishing', uploading: 'mediaUploadingServer', published: 'mediaPublished', indexing: 'mediaIndexing', failed: 'mediaPublishFailed', unknown: 'mediaPublishUnknown', cancelled: 'mediaPublishCancelled', 'upload-failed': 'mediaUploadFailedTitle'}[view];
  const statusKey = {review: 'mediaPublicationReviewBody', wallet: 'mediaWalletBody', submitting: 'mediaSubmittingBody', uploading: 'mediaUploadingServerBody', published: 'mediaPublishedBody', indexing: 'mediaIndexingBody', failed: 'mediaPublishFailedBody', unknown: 'mediaPublishUnknownBody', cancelled: 'mediaPublishCancelledBody', 'upload-failed': 'mediaUploadFailedBody'}[view];
  const operationTxid = operation?.txid || item.txid || '';
  const previewTxid = operationTxid || (M.previewTxid ? M.previewTxid(actor, item) : '');
  const publicKindLabel = mediaPublicKindLabel(h, t, item.kind);
  const publicTitlePreview = M.publicTitleFor(item, previewTxid);
  return <Modal returnFocus={returnFocus.current} title={label(titleKey)} titleKey={'media-publication-' + view} context={view === 'wallet' ? label('mediaWallet') : label('mediaTab')} closeLabel={label('close')} onCancel={onClose}>
    <MediaStyleSheet/>
    {['review', 'wallet'].includes(view) && <div className="media-publication-summary"><span className="media-publication-thumb" aria-hidden="true">{sources[item.id] && item.kind === 'image' ? <img src={sources[item.id]} alt=""/> : <UiIcon name={item.kind === 'image' ? 'FileText' : 'Play'}/>}</span><div className="media-publication-summary-copy"><span className="hint">{label('mediaLocalTitle')} · {label('mediaLocalOnlyBadge')}</span><strong title={mediaTitle(item, h, t)}>{mediaTitle(item, h, t)}</strong></div></div>}
    <p className="media-publication-copy">{label(statusKey).replace('{name}', identity?.profile?.name || '')}</p>
    {['review', 'wallet'].includes(view) && <><p className="hint media-publication-footnote">{label('mediaPublicationImpact')} {label('publishSimulation')}</p><p className="media-publication-fields-heading">{label('mediaReviewPublicFields')}</p><dl className="media-publication-fields" data-media-public-fields><div><dt>{label('mediaPublicTitle')}</dt><dd><code className="media-publication-title-value">{publicTitlePreview}</code></dd></div><div><dt>{label('mediaPublicAuthor')}</dt><dd><span className="media-publication-author"><IdentityAvatar profile={identity?.profile || {name: ''}} size="md"/><strong>{identity?.profile?.name || ''}</strong></span><code className="media-publication-bap">{actor}</code></dd></div><div><dt>{label('mediaKind')}</dt><dd>{publicKindLabel}</dd></div><div><dt>{label('mediaMime')}</dt><dd>{item.mime}</dd></div><div><dt>{label('mediaSize')}</dt><dd>{mediaBytes(item.size, locale)}</dd></div><div><dt>{label('tags')}</dt><dd>{!!item.tags?.length ? <TagChips tags={item.tags} h={label} t={t} locale={locale}/> : '—'}</dd></div></dl><p className="hint media-publication-title-note">{label('mediaPublicTitleNote')}</p></>}
    {view === 'submitting' && <div className="media-publication-status"><LoadingMark small/><p role="status">{label('mediaSubmittingBody')}</p></div>}
    {view === 'uploading' && <div className="media-publication-status"><LoadingMark small/><p role="status">{label('mediaUploadingServerBody')}</p></div>}
    {view === 'published' && <div className="media-publication-links"><S2.Link variant="secondary" isStandalone href={url} target="_blank" rel="noopener noreferrer" data-action="media-publication-public">{label('mediaViewPublic')}<UiIcon name="OpenIn"/></S2.Link><Button data-action="media-publication-copy" onClick={copy}><UiIcon name={copyFeedback === 'copied' ? 'Checkmark' : 'Copy'}/>{label(copyFeedback === 'copied' ? 'mediaLinkCopied' : 'mediaCopyLink')}</Button></div>}
    {view === 'indexing' && <p className="hint" role="status">{label('mediaIndexingNote')}</p>}
    {issue && <p className="field-error" role="alert" data-media-publication-issue={issue}>{label(issue)}</p>}
    {copyFeedback === 'copyFailed' && <p className="field-error" role="alert">{label('copyManually')}</p>}
    {(operation?.txid || ['published', 'indexing'].includes(view)) && !['review', 'wallet'].includes(view) && <ChainRecord variant="disclosure" title={label('publishSampleRecord')} status={{state:['published','uploading','upload-failed'].includes(view)?'accepted':view==='indexing'?'pending':view==='failed'?'failed':view==='unknown'?'unknown':'pending',label:label(titleKey)}} primary={operation?.txid?{label:label('publishSampleTx'),value:operation.txid,kind:'txid',copyLabel:t('copyTx')}:undefined} evidence={[{label:label('proofSignature'),status:{state:resultProof==='valid'?'valid':resultProof==='failed'?'failed':'unknown',label:label('proof-' + resultProof)}},{label:label('proofConfirmation'),status:resultConfirmation==='confirmed'?{state:'valid',label:label('confirmed')}:{state:'pending',label:label('pendingConfirmation')}}]} note={label('proofSimulation')} t={t} failCopy={failCopy} target="media-publication-record"/>}
    <div className="action-row">
      {view === 'review' && <><Button data-action="media-publication-cancel" onClick={onClose}>{label('cancel')}</Button><Button variant="accent" data-action="media-publication-sign" onClick={begin}>{label('mediaSignPublish')}</Button></>}
      {view === 'wallet' && <><Button data-action="media-publication-cancel" onClick={cancel}>{label('cancel')}</Button><Button variant="accent" data-action="media-publication-approve" onClick={approve}>{label('publishAuthorize')}</Button></>}
      {view === 'unknown' && <><Button data-action="media-publication-close" onClick={onClose}>{label('close')}</Button><Button variant="accent" data-action="media-publication-query" onClick={query}>{label('publishQuery')}</Button></>}
      {view === 'indexing' && <><Button data-action="media-publication-close" onClick={onClose}>{label('close')}</Button><Button data-action="media-publication-query" onClick={query}>{label('publishQuery')}</Button></>}
      {view === 'upload-failed' && <><Button data-action="media-publication-close" onClick={onClose}>{label('close')}</Button><Button variant="accent" data-action="media-publication-retry-upload" onClick={retryUpload}>{label('mediaRetryUpload')}</Button></>}
      {['failed', 'cancelled'].includes(view) && <><Button data-action="media-publication-close" onClick={onClose}>{label('close')}</Button><Button variant="accent" data-action="media-publication-retry" onClick={retry}>{label('mediaReviewAgain')}</Button></>}
      {['submitting', 'published'].includes(view) && <Button data-action="media-publication-close" onClick={onClose}>{label('close')}</Button>}
    </div>
  </Modal>;
}

Object.assign(window, {useMediaLibrary, MediaLibrary, MediaUploadDialog, MediaDetailDialog, MediaPickerDialog, MediaPublicationDialog});

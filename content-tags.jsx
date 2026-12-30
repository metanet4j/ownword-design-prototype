/* Content tags share the bound Spectrum S2 controls and keep tag values out of Markdown. */
const MAX_CONTENT_TAGS = 5;
const MAX_CONTENT_TAG_LENGTH = 24;
const contentTagKey = value => String(value ?? '').trim().toLowerCase();

function normalizeTags(tags) {
  const seen = new Set();
  return (Array.isArray(tags) ? tags : []).map(value => String(value ?? '').trim()).filter(value => {
    const key = contentTagKey(value);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, MAX_CONTENT_TAGS);
}

function validateTag(value) {
  const text = String(value ?? '').trim();
  if (!text) return 'tagEmpty';
  if ([...text].length > MAX_CONTENT_TAG_LENGTH) return 'tagLong';
  return '';
}

function TagsField({value, onChange, h, t, locale, suggestions = [], isDisabled = false, showHint = true}) {
  const tags = React.useMemo(() => normalizeTags(value), [value]);
  const [input, setInput] = React.useState('');
  const [error, setError] = React.useState('');
  const inputRef = React.useRef(null);
  const labelId = React.useId();
  const atLimit = tags.length >= MAX_CONTENT_TAGS;
  const activeError = error || (atLimit ? 'tagLimit' : '');
  const availableSuggestions = React.useMemo(() => normalizeTags(suggestions).filter(suggestion =>
    !validateTag(suggestion) && !tags.some(tag => contentTagKey(tag) === contentTagKey(suggestion))
  ), [suggestions, tags]);

  function addTags(raw, clearInput = true) {
    if (atLimit) {setError('tagLimit'); return;}
    const values = String(raw ?? '').split(',').map(part => part.trim());
    if (!values.some(Boolean)) {setError('tagEmpty'); return;}
    const next = tags.slice();
    let nextError = '';
    for (const candidate of values) {
      if (!candidate) continue;
      if (next.length >= MAX_CONTENT_TAGS) {nextError = 'tagLimit'; break;}
      const invalid = validateTag(candidate);
      if (invalid) {nextError = invalid; break;}
      if (next.some(tag => contentTagKey(tag) === contentTagKey(candidate))) {
        nextError = 'tagDuplicate';
        break;
      }
      next.push(candidate);
    }
    if (next.length !== tags.length) onChange(normalizeTags(next));
    setError(nextError);
    if (!nextError && clearInput) setInput('');
  }

  function onInputKeyDown(event) {
    if (event.nativeEvent?.isComposing || event.isComposing || event.keyCode === 229) return;
    if (event.key !== 'Enter' && event.key !== ',') return;
    event.preventDefault();
    addTags(input);
  }

  function removeTags(keys) {
    const removed = new Set(keys);
    onChange(tags.filter(tag => !removed.has(tag)));
    setError('');
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  return <div className="content-tags-field" data-tag-count={tags.length} data-locale={locale}>
    <div className="content-tags-heading">
      <span id={labelId} className="field-label">{h('tags')}</span>
      <span className="hint">{h('tagPublic')}</span>
    </div>
    <div className="content-tags-editor">
      <S2.TagGroup aria-labelledby={labelId} items={tags} onRemove={isDisabled ? undefined : removeTags} renderEmptyState={() => null} UNSAFE_className="content-tags-group">
        {tag => <S2.Tag id={tag} textValue={tag} data-tag={tag}>#{tag}</S2.Tag>}
      </S2.TagGroup>
      <div className="content-tags-input">
        <S2.TextField
          ref={inputRef}
          aria-label={h('addTag')}
          placeholder={atLimit ? h('tagLimit') : h('tagPlaceholder')}
          value={input}
          onChange={next => {setInput(next); setError('');}}
          onKeyDown={onInputKeyDown}
          isDisabled={isDisabled || atLimit}
          isInvalid={!!activeError}
          errorMessage={activeError ? h(activeError) : undefined}
          description={showHint ? h('tagHint') : undefined}
          validationBehavior="aria"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          styles={fullWidth}
          UNSAFE_className="ownword-field content-tags-input-field"
        />
        <S2.ActionButton
          aria-label={h('addTag')}
          data-action="add-tag"
          isDisabled={isDisabled || atLimit || !input.trim()}
          onPress={() => addTags(input)}
          UNSAFE_style={{minWidth:44,minHeight:44,flexShrink:0}}
        ><UiIcon name="Add"/></S2.ActionButton>
      </div>
    </div>
    <div className="content-tags-footer">
      <span className="content-tags-count" role="status" aria-live="polite" data-tag-count-label>{tags.length} / {MAX_CONTENT_TAGS}</span>
    </div>
    {!!availableSuggestions.length && <div className="content-tags-suggestions" role="group" aria-label={h('tagSuggestions')}>
      <span className="hint">{h('tagSuggestions')}</span>
      {availableSuggestions.map(suggestion => <S2.ActionButton
        key={suggestion}
        size="S"
        isQuiet
        isDisabled={isDisabled || atLimit}
        data-suggestion={suggestion}
        onPress={() => addTags(suggestion, false)}
      >#{suggestion}</S2.ActionButton>)}
    </div>}
  </div>;
}

function TagChips({tags, onSelect, h, t, locale}) {
  const items = React.useMemo(() => normalizeTags(tags), [tags]);
  if (!items.length) return null;
  return <S2.TagGroup
    aria-label={h('tags')}
    items={items}
    size="S"
    UNSAFE_className="content-tag-chips"
    data-locale={locale}
  >
    {tag => <S2.Tag
      id={tag}
      textValue={tag}
      href={'#/tag/' + encodeURIComponent(tag)}
      onPress={() => onSelect?.(tag)}
      data-tag={tag}
    >#{tag}</S2.Tag>}
  </S2.TagGroup>;
}

function ContentTagResults({tag, records, h, t, locale, onOpen, onRetry}) {
  const failed = records instanceof Error || records?.error === true || records?.readFailure === true || records?.status === 'error';
  const loading = !failed && (records == null || records.status === 'loading');
  const source = Array.isArray(records) ? records : Array.isArray(records?.records) ? records.records : [];
  const entries = source.map(item => {
    if (!item) return null;
    const record = item.record || item;
    if (!record || typeof record !== 'object') return null;
    const requestedType = item.type || (record.mime ? 'media' : 'article');
    const media = requestedType === 'media' || !!record.mime || ['image','video','audio'].includes(requestedType);
    const kind = media ? (OwnwordHomepageModel?.kind?.(record) || (['image','video','audio'].includes(requestedType) ? requestedType : 'media')) : 'article';
    return {record, media, kind, key: record.id || record.txid || kind + '-' + source.indexOf(item)};
  }).filter(Boolean);
  const state = failed ? 'error' : loading ? 'loading' : entries.length ? 'ready' : 'empty';
  const count = entries.length.toLocaleString(locale === 'zh' ? 'zh-CN' : 'en-US');
  const countLabel = h('tagMatchCount').replaceAll('{count}', count).replaceAll('{total}', count);
  const tagName = String(tag ?? '').trim();
  const previousState = React.useRef(state);
  React.useEffect(() => {
    const was = previousState.current;
    previousState.current = state;
    if (was !== 'error' || state === 'error' || typeof document === 'undefined') return undefined;
    const frame = requestAnimationFrame(() => document.querySelector('.content-tag-results-heading h1')?.focus({preventScroll: true}));
    return () => cancelAnimationFrame(frame);
  }, [state]);

  return <section className="content-tag-results" data-tag-results-state={state} aria-busy={loading ? 'true' : undefined}>
    <header className="content-tag-results-heading">
      <h1 className="task-title" tabIndex="-1">{tagName ? '#' + tagName : h('tags')}</h1>
      {!failed && !loading && <p role="status" data-tag-match-count>{countLabel}</p>}
    </header>
    {failed ? <div className="content-tag-results-error" role="alert" data-tag-results-error>
      <p>{h('tagLoadFailed')}</p>
      {onRetry && <Button data-tag-action="retry" style={{marginTop:'var(--s2-spacing-200)'}} onClick={onRetry}>{h('retry')}</Button>}
    </div> : loading ? <div className="content-tag-results-loading"><LoadingMark small label={h('contentLoading')}/></div> : entries.length ? <ul className="content-tag-results-list" aria-label={h('tagResults')}>
      {entries.map(entry => {
        const {record, media, kind, key} = entry;
        const title = record.title || OwnwordContentModel.title(record.content) || h(media ? 'media' : 'article');
        const href = record.txid ? '#/content/' + encodeURIComponent(record.txid) : '#/read/' + encodeURIComponent(record.id || '');
        const date = new Date(record.publishedAt);
        const dateValid = !Number.isNaN(date.getTime());
        const summary = media ? '' : OwnwordContentModel.summary(record.content || '');
        return <li key={key} data-tag-result={record.id || record.txid} data-content-type={media ? kind : 'article'}>
          <p className="homepage-work-meta content-tag-result-meta"><span>{h(media ? kind : 'article')}</span>{dateValid ? <time dateTime={record.publishedAt}>{date.toLocaleDateString(locale === 'zh' ? 'zh-CN' : 'en-US', {year: 'numeric', month: 'short', day: 'numeric'})}</time> : <span>{h('dateUnknown')}</span>}{record.author?.name && <span>{record.author.name}</span>}</p>
          <S2.Link variant="secondary" isStandalone isQuiet href={href} onPress={() => onOpen?.(record)} UNSAFE_className="content-tag-result-link">
            <span className="content-tag-result-title">{title}</span>
          </S2.Link>
          {summary && <p className="content-tag-result-summary">{summary}</p>}
          {!!record.tags?.length && <div className="homepage-work-tags content-tag-result-tags"><TagChips tags={record.tags} h={h} t={t} locale={locale} onSelect={tag => {location.hash = '#/tag/' + encodeURIComponent(tag);}}/></div>}
        </li>;
      })}
    </ul> : <p className="content-tag-results-empty" data-tag-empty>{h('tagEmptyResults')}</p>}
  </section>;
}

Object.assign(window, {normalizeTags, validateTag, TagsField, TagChips, ContentTagResults});
if (typeof module !== 'undefined') module.exports = {normalizeTags, validateTag, TagsField, TagChips, ContentTagResults};

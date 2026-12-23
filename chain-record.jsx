// Evidence Passport: one record, one primary fact, then evidence and technical proof.
const chainRecordStatusLabels = {
  valid: 'Valid', pending: 'Pending', failed: 'Failed', unknown: 'Unknown', stable: 'Stable', accepted: 'Accepted'
};

function ChainRecordStatusIcon({state}) {
  const paths = {
    valid: <path d="m3.5 8 3 3 6-6"/>,
    pending: <><circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/></>,
    failed: <><circle cx="8" cy="8" r="5.5"/><path d="m5.8 5.8 4.4 4.4m0-4.4-4.4 4.4"/></>,
    unknown: <><circle cx="8" cy="8" r="5.5"/><path d="M6.4 6.2a1.8 1.8 0 0 1 3.5.6c0 1.3-1.9 1.4-1.9 2.6M8 11.6h.01"/></>,
    stable: <><rect x="3.5" y="3.5" width="9" height="9" rx="2"/><path d="m5.5 8 1.7 1.7L10.5 6"/></>,
    accepted: <><path d="M2.5 8.5 8 3l5.5 5.5M4.5 7v6h7V7M6.8 13V9.5h2.4V13"/></>
  };
  return <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">{paths[state] || paths.unknown}</svg>;
}

function ChainRecordStatus({status}) {
  if (!status) return null;
  const state = typeof status === 'string' ? status : status.state;
  const label = typeof status === 'string' ? chainRecordStatusLabels[status] || status : status.label || chainRecordStatusLabels[state] || state;
  if (!state || !label) return null;
  return <span className="chain-record-status" data-state={state}><ChainRecordStatusIcon state={state}/>{label}</span>;
}

function ChainRecordMark() {
  return <span className="chain-record-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" focusable="false"><rect x="4" y="4" width="16" height="16" rx="5"/><path d="M9 12h6M12 9v6"/></svg></span>;
}

function ChainRecordCopy({primary, feedback, copy, t, target}) {
  const copyLabel = primary.copyLabel || t?.('copy') || 'Copy';
  return <div className="chain-record-copy">
    <button type="button" className="chain-record-copy-action" onClick={copy}
      aria-label={copyLabel} data-action={primary.copyAction || 'copy-' + (target || 'record')} data-copy-target={target==='homepage-bap'?'bap':target || 'record'} data-copy-feedback={feedback || ''}>
      {window.UiIcon ? <window.UiIcon name={feedback === 'copied' ? 'Checkmark' : 'Copy'}/> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true" focusable="false">{feedback === 'copied' ? <path d="m5 12 4 4L19 6"/> : <><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></>}</svg>}
      <span>{copyLabel}</span>
    </button>
    <p className="chain-record-copy-feedback" role="status">{feedback === 'copied' ? t?.('copied') || 'Copied' : feedback === 'copyFailed' ? t?.('copyManually') || 'Copy unavailable. Select the full value to copy it manually.' : ''}</p>
  </div>;
}

function ChainRecordPrimary({primary, t, failCopy, target}) {
  const [feedback, copy] = window.useCopyValue(primary?.value, failCopy);
  if (!primary) return null;
  const value = primary.displayValue ?? primary.value;
  const copyable = primary.value !== undefined && primary.value !== null && primary.value !== '';
  const shown = feedback === 'copyFailed' ? primary.value : value;
  return <div className="chain-record-primary">
    {primary.label && <p className="chain-record-primary-label">{primary.label}</p>}
    <div className="chain-record-primary-row">
      {shown !== undefined && shown !== null && <code className="chain-record-primary-value" data-kind={primary.kind || 'identifier'}>{shown}</code>}
      {copyable && <ChainRecordCopy primary={primary} feedback={feedback} copy={copy} t={t} target={target}/>}
    </div>
  </div>;
}

function ChainRecordEvidence({evidence}) {
  if (!evidence?.length) return null;
  return <dl className="chain-record-evidence-grid">
    {evidence.map((item, index) => <div className="chain-record-evidence-item" key={item.id || index}>
      <dt>{item.label}</dt>
      <dd className={item.muted ? 'chain-record-evidence-muted' : undefined}>
        {item.status && <ChainRecordStatus status={item.status}/>}
        {item.value !== undefined && item.value !== null && <span className="chain-record-evidence-value">{item.value}</span>}
        {item.code && <code>{item.code}</code>}
      </dd>
    </div>)}
  </dl>;
}

function ChainRecordProof({proof, t}) {
  if (!proof) return null;
  const label = t?.('technicalProof') || 'Technical proof';
  return <details className="chain-record-disclosure">
    <summary><span>{label}</span></summary>
    <div className="chain-record-proof-body">{proof}</div>
  </details>;
}

function ChainRecordBody({primary, evidence, actions, note, t, failCopy, target}) {
  if (!primary && !evidence?.length && !actions && !note) return null;
  return <>
    <div className="chain-record-body">
      <ChainRecordPrimary primary={primary} t={t} failCopy={failCopy} target={target}/>
      <ChainRecordEvidence evidence={evidence}/>
    </div>
    {(note || actions) && <div className="chain-record-footer">
      {note && <p className="chain-record-note">{note}</p>}
      {actions && <div className="chain-record-actions">{actions}</div>}
    </div>}
  </>;
}

function ChainRecordHeader({title, context, status}) {
  if (!title && !context && !status) return null;
  return <header className="chain-record-header">
    <div className="chain-record-kind">
      <ChainRecordMark/>
      {(title || context) && <div className="chain-record-kind-copy">
        {title && <h3>{title}</h3>}
        {context && <p>{context}</p>}
      </div>}
    </div>
    <ChainRecordStatus status={status}/>
  </header>;
}

function ChainRecordComponent({title, context, status, primary, evidence, note, actions, proof, variant = 'record', t, failCopy, target, ...props}) {
  const shared = {primary, evidence, actions, note, proof, t, failCopy, target};
  if (variant === 'disclosure') return <details {...props} className="chain-record chain-record-variant-disclosure" data-state={status?.state || status || undefined}>
    <summary className="chain-record-disclosure-summary">
      <span className="chain-record-disclosure-label">{title || context || t?.('chainRecord') || 'Chain record'}</span>
      {title && context && <span className="chain-record-disclosure-context">{context}</span>}
      <ChainRecordStatus status={status}/>
    </summary>
    <div className="chain-record-disclosure-body">
      <ChainRecordBody {...shared}/>
      {proof && <div className="chain-record-proof-body">{proof}</div>}
    </div>
  </details>;
  if (variant === 'compact') return <article {...props} className="chain-record chain-record-variant-compact" aria-label={title || undefined} data-state={status?.state || status || undefined}>
    {title && <div className="chain-record-compact-heading"><h3>{title}</h3></div>}
    <div className="chain-record-compact-body">
      <ChainRecordPrimary primary={primary} t={t} failCopy={failCopy} target={target}/>
      <ChainRecordEvidence evidence={evidence}/>
      <ChainRecordStatus status={status}/>
      {actions && <div className="chain-record-actions">{actions}</div>}
    </div>
    {note && <p className="chain-record-note">{note}</p>}
  </article>;
  return <article {...props} className="chain-record chain-record-variant-record" aria-label={title || undefined} data-state={status?.state || status || undefined}>
    <ChainRecordHeader title={title} context={context} status={status}/>
    <ChainRecordBody {...shared}/>
    <ChainRecordProof proof={proof} t={t}/>
  </article>;
}

function ChainRecordGroup({title, context, children}) {
  return <section className="chain-record-group" aria-label={title || undefined}>
    {(title || context) && <header className="chain-record-group-header">
      {title && <h2>{title}</h2>}
      {context && <p>{context}</p>}
    </header>}
    <div className="chain-record-group-items">{children}</div>
  </section>;
}

window.ChainRecord = ChainRecordComponent;
window.ChainRecordGroup = ChainRecordGroup;

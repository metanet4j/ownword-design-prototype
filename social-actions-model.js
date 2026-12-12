/* 确定性社交动作样例；生产协议与身份归属以核心认知和 BitcoinSchema 为准。 */
(function(root) {
  const I = typeof module !== 'undefined' ? require('./model.js') : root.OwnwordModel;
  const C = typeof module !== 'undefined' ? require('./content-model.js') : root.OwnwordContentModel;
  const eventKey = 'ownword-v100-social-events';
  const operationPrefix = 'ownword-v100-social-ops:';
  const operationKey = actor => operationPrefix + actor;
  const kinds = ['like', 'unlike', 'repost', 'reply'];
  const phases = ['authorize', 'submitting', 'unknown', 'indexing', 'published', 'not-received', 'cancelled', 'failed'];
  const MAX_COMMENT_DEPTH = 3;
  const validId = value => typeof value === 'string' && /^[1-9A-HJ-NP-Za-km-z]{20,64}$/.test(value);
  const validTxid = value => typeof value === 'string' && /^[0-9a-f]{64}$/i.test(value);
  const validCommentId = value => value === '0' || validTxid(value);
  const validCommentCount = value => Number.isInteger(value) && value >= 0;
  const validOptionalRootChild = value => value === undefined || value === null || validTxid(value);
  const txidOr = (...values) => values.find(validTxid) || null;
  const pending = op => ['authorize', 'submitting', 'unknown', 'indexing'].includes(op?.phase);
  const active = events => (Array.isArray(events) ? events : Array.isArray(events?.events) ? events.events : []).filter(event => event?.indexed && event.signature === 'sample');
  const time = value => value?.publishedAt || value?.createdAt || '';
  const byOldest = (a, b) => time(a).localeCompare(time(b)) || (a.id || a.txid).localeCompare(b.id || b.txid);
  const byNewest = (a, b) => byOldest(b, a);

  function storage(value) {
    try {
      const result = value || root.localStorage;
      if (!result) throw Error('missing');
      return result;
    } catch { throw Error('socialStorage'); }
  }
  function read(value, key, fallback) {
    try {
      const raw = storage(value).getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch { throw Error('socialStorage'); }
  }
  function write(value, key, data) {
    try { storage(value).setItem(key, JSON.stringify(data)); }
    catch { throw Error('socialStorage'); }
  }
  function normalizeReplyRecord(record, target) {
    if (!record || typeof record !== 'object') return record;
    const replyTo = typeof record.replyTo === 'string' ? record.replyTo : validTxid(target) ? target : record.txid;
    const rootReply = typeof record.rootReply === 'boolean' ? record.rootReply : true;
    const rootChildReply = !rootReply && (typeof record.rootChildReply === 'boolean' ? record.rootChildReply : record.replyRootChildTxId === record.txid);
    const replyTxId = rootReply ? '0' : txidOr(record.replyTxId, rootChildReply ? record.replyRootTxId : null, replyTo) || '0';
    const replyRootTxId = rootReply ? record.txid : txidOr(record.replyRootTxId, rootChildReply ? replyTxId : null) || record.txid;
    const replyRootChildTxId = rootReply ? null : rootChildReply ? record.txid : txidOr(record.replyRootChildTxId, replyTxId);
    return {
      ...record, replyTo,
      contentTxId: txidOr(record.contentTxId, replyTo, record.txid),
      rootReply, rootChildReply, canReply: rootReply || rootChildReply,
      replyTxId, replyRootTxId, replyRootChildTxId,
      commentCount: validCommentCount(record.commentCount) ? record.commentCount : 0
    };
  }
  function canReply(record) {
    const normalized = normalizeReplyRecord(record, record?.replyTo);
    return !!(normalized?.rootReply || normalized?.rootChildReply);
  }
  function validRecord(record, event) {
    return !!(record && event && typeof record.id === 'string' && record.txid === event.txid && record.authorBapId === event.actor && validId(record.authorBapId) && typeof record.content === 'string' && typeof record.publishedAt === 'string' && record.replyTo === event.target
      && (record.contentTxId === undefined || validTxid(record.contentTxId))
      && (record.rootReply === undefined || typeof record.rootReply === 'boolean')
      && (record.rootChildReply === undefined || typeof record.rootChildReply === 'boolean')
      && (record.canReply === undefined || typeof record.canReply === 'boolean')
      && (record.replyTxId === undefined || validCommentId(record.replyTxId))
      && (record.replyRootTxId === undefined || validTxid(record.replyRootTxId))
      && validOptionalRootChild(record.replyRootChildTxId)
      && (record.commentCount === undefined || validCommentCount(record.commentCount)));
  }
  function validEvent(event) {
    return event && typeof event.id === 'string' && validId(event.actor) && validTxid(event.target) && validTxid(event.txid) && kinds.includes(event.kind) && event.signature === 'sample' && typeof event.indexed === 'boolean' && typeof event.publishedAt === 'string' && (event.kind !== 'reply' || validRecord(event.record, event));
  }
  function validOperation(op, actor) {
    return op && typeof op.id === 'string' && op.actor === actor && validId(actor) && validTxid(op.target) && validTxid(op.txid) && kinds.includes(op.kind) && phases.includes(op.phase) && (op.kind !== 'reply' || typeof op.content === 'string')
      && (op.socialCommentDepth === undefined || Number.isInteger(op.socialCommentDepth) && op.socialCommentDepth >= 1 && op.socialCommentDepth <= MAX_COMMENT_DEPTH)
      && (op.replyRootTxId === undefined || validTxid(op.replyRootTxId))
      && validOptionalRootChild(op.replyRootChildTxId);
  }

  function commentIndexes(events) {
    const rows = [], seen = new Set();
    for (const event of active(events).filter(event => event.kind === 'reply' && validEvent(event)).sort(byOldest)) {
      if (seen.has(event.txid) || event.target === event.txid) continue;
      seen.add(event.txid);
      rows.push({event, record: normalizeReplyRecord(event.record, event.target)});
    }
    const roots = new Map(), rootByTxid = new Map(), rowByTxid = new Map(rows.map(row => [row.event.txid, row]));
    for (const row of rows) {
      if (!row.record.rootReply) continue;
      const group = roots.get(row.event.target) || [];
      const node = {record: row.record, event: row.event, depth: 1, children: [], commentCount: 0};
      group.push(node);
      roots.set(row.event.target, group);
      rootByTxid.set(row.event.txid, node);
    }
    const childByRoot = new Map();
    for (const row of rows) {
      const {record, event} = row;
      if (record.rootReply || !record.rootChildReply) continue;
      const root = rootByTxid.get(record.replyTxId) || rootByTxid.get(record.replyRootTxId);
      if (!root || record.replyRootTxId !== root.event.txid) continue;
      const node = {record, event, depth: 2, children: [], commentCount: 0};
      root.children.push(node);
      const children = childByRoot.get(root.event.txid) || new Map();
      children.set(event.txid, node);
      childByRoot.set(root.event.txid, children);
    }
    for (const row of rows) {
      const {record, event} = row;
      if (record.rootReply || record.rootChildReply) continue;
      const root = rootByTxid.get(record.replyRootTxId);
      const siblings = root ? childByRoot.get(root.event.txid) : null;
      let parent = siblings?.get(record.replyRootChildTxId) || siblings?.get(record.replyTxId);
      const ancestors = new Set([event.txid]);
      let replyTo = record.replyTo;
      while (!parent && validTxid(replyTo) && !ancestors.has(replyTo)) {
        ancestors.add(replyTo);
        const ancestor = rowByTxid.get(replyTo);
        if (!ancestor) break;
        if (ancestor.record.rootChildReply && ancestor.record.replyRootTxId === root?.event.txid) {
          parent = siblings?.get(ancestor.event.txid);
          break;
        }
        if (ancestor.record.rootReply) break;
        replyTo = ancestor.record.replyTo;
      }
      if (!parent || parent.depth !== 2) continue;
      parent.children.push({record, event, depth: MAX_COMMENT_DEPTH, children: [], commentCount: 0});
    }
    const byTxid = new Map();
    for (const group of roots.values()) {
      for (const root of group) {
        byTxid.set(root.event.txid, root);
        for (const child of root.children) {
          byTxid.set(child.event.txid, child);
          child.commentCount = child.children.length;
          for (const reply of child.children) byTxid.set(reply.event.txid, reply);
        }
        root.commentCount = root.children.reduce((total, child) => total + 1 + child.commentCount, 0);
      }
    }
    return {roots, byTxid};
  }
  function replyContext(events, target) {
    return commentIndexes(events).byTxid.get(target) || null;
  }
  function commentTree(events, target) {
    return commentIndexes(events).roots.get(target) || [];
  }
  function commentCount(events, target) {
    const indexes = commentIndexes(events);
    const context = indexes.byTxid.get(target);
    if (context) return context.commentCount;
    return (indexes.roots.get(target) || []).reduce((total, node) => total + 1 + node.commentCount, 0);
  }

  function seedEvents() {
    const [a, b] = I.ids;
    const firstTxid = 'c3'.repeat(32);
    const secondTxid = 'd4'.repeat(32);
    const reply = {
      id: 'seed-social-reply', rootContentId: 'seed-social-reply', revisionNo: 1,
      authorBapId: b, author: {...I.fixtures[1]}, content: '# A small reply\n\nThank you for keeping the original words visible.',
      mediaType: 'text/markdown', encoding: 'UTF-8', status: 'published',
      publishedAt: '2026-09-16T12:00:00Z', txid: 'c4'.repeat(32), replyTo: firstTxid,
      confirmation: 'confirmed', proof: 'valid'
    };
    const event = (id, kind, actor, target, txid, publishedAt, record) => ({id, kind, actor, target, txid, publishedAt, signature: 'sample', indexed: true, ...(record ? {record} : {})});
    return {version: 1, events: [
      event('seed-like-first-a', 'like', a, firstTxid, '21'.repeat(32), '2026-09-16T10:00:00Z'),
      event('seed-like-first-b', 'like', b, firstTxid, '22'.repeat(32), '2026-09-16T10:05:00Z'),
      event('seed-like-second-a', 'like', a, secondTxid, '23'.repeat(32), '2026-09-16T10:10:00Z'),
      event('seed-repost-first-b', 'repost', b, firstTxid, '24'.repeat(32), '2026-09-16T11:00:00Z'),
      event('seed-reply-first-b', 'reply', b, firstTxid, reply.txid, reply.publishedAt, reply)
    ]};
  }
  function loadEvents(value) {
    const data = read(value, eventKey, null);
    if (data === null) return {...seedEvents(), readFailure: false};
    if (data.version !== 1 || !Array.isArray(data.events) || data.events.some(event => !validEvent(event))) throw Error('socialStorage');
    return {...data, readFailure: false};
  }
  function saveEvent(value, event) {
    if (!validEvent(event)) throw Error('socialInvalid');
    const data = loadEvents(value);
    const prior = data.events.find(item => item.id === event.id || item.txid === event.txid);
    if (prior && (prior.id !== event.id || prior.txid !== event.txid)) throw Error('socialConflict');
    if (prior && JSON.stringify({...prior, indexed: true}) !== JSON.stringify({...event, indexed: true})) throw Error('socialConflict');
    const next = {...data, events: prior ? data.events.map(item => item === prior ? {...prior, indexed: prior.indexed || event.indexed} : item) : [...data.events, event]};
    write(value, eventKey, next);
    return next;
  }
  function loadOperations(actor, value, recover = false) {
    if (!actor) return {operations: [], readFailure: false};
    if (!validId(actor)) throw Error('socialIdentity');
    const operations = read(value, operationKey(actor), []);
    if (!Array.isArray(operations) || operations.some(op => !validOperation(op, actor))) throw Error('socialStorage');
    return {operations: operations.map(op => ({...op, phase: recover ? op.phase === 'authorize' ? 'cancelled' : op.phase === 'submitting' ? 'unknown' : op.phase : op.phase})), readFailure: false};
  }
  function saveOperation(value, op) {
    if (!validOperation(op, op?.actor)) throw Error('socialInvalid');
    const loaded = loadOperations(op.actor, value);
    const operations = [...loaded.operations.filter(item => item.id !== op.id), op];
    write(value, operationKey(op.actor), operations);
    return operations;
  }
  function likeStates(events, target) {
    const states = new Map();
    for (const event of active(events).filter(event => event.target === target && ['like', 'unlike'].includes(event.kind)).sort(byOldest)) states.set(event.actor, event.kind);
    return states;
  }
  function counts(events, target) {
    const rows = active(events).filter(event => event.target === target);
    return {
      likeCount: [...likeStates(rows, target).values()].filter(kind => kind === 'like').length,
      repostCount: new Set(rows.filter(event => event.kind === 'repost').map(event => event.actor)).size,
      replyCount: commentCount(events, target)
    };
  }
  function state(events, actor, target) {
    return {
      liked: likeStates(events, target).get(actor) === 'like',
      reposted: active(events).some(event => event.actor === actor && event.target === target && event.kind === 'repost'),
      ...counts(events, target)
    };
  }
  function replies(events, target) {
    return active(events).filter(event => event.target === target && event.kind === 'reply').sort(byNewest);
  }
  function reposts(actor, events) {
    return active(events).filter(event => event.actor === actor && event.kind === 'repost').sort(byNewest);
  }
  function streamEntries(author, records = [], events = []) {
    const groups = new Map();
    for (const record of records.filter(record => record.authorBapId === author && record.status !== 'draft')) {
      const key = record.rootContentId || record.txid || record.id;
      const prior = groups.get(key);
      if (!prior || record.revisionNo > prior.revisionNo || record.revisionNo === prior.revisionNo && time(record) > time(prior)) groups.set(key, record);
    }
    const entries = [...groups.values()].map(record => ({type: 'post', record}));
    for (const event of reposts(author, events)) entries.push({type: 'repost', event, target: records.find(record => record.txid === event.target) || null});
    return entries.sort((a, b) => time(b.record || b.event).localeCompare(time(a.record || a.event)) || a.type.localeCompare(b.type) || (a.record?.txid || a.event?.txid).localeCompare(b.record?.txid || b.event?.txid));
  }

  function validateActionState(events, actor, target, kind) {
    const latest = state(events, actor, target);
    if (kind === 'like' && latest.liked) throw Error('socialAlreadyLiked');
    if (kind === 'unlike' && !latest.liked) throw Error('socialNotLiked');
    if (kind === 'repost' && latest.reposted) throw Error('socialChanged');
  }
  function beginOperation(value, actor, target, kind, content) {
    if (!validId(actor) || !validTxid(target)) throw Error('socialIdentity');
    if (!kinds.includes(kind)) throw Error('socialInvalid');
    if (kind === 'reply' && (typeof content !== 'string' || C.reviewError({content}))) throw Error('socialContent');
    const data = loadEvents(value), loaded = loadOperations(actor, value);
    if (loaded.operations.some(op => op.target === target && pending(op))) throw Error('socialPending');
    validateActionState(data.events, actor, target, kind);
    const context = kind === 'reply' ? replyContext(data.events, target) : null;
    const socialCommentDepth = context ? Math.min(context.depth + 1, MAX_COMMENT_DEPTH) : 1;
    const id = 'social-' + (root.crypto?.randomUUID?.() || C.newId().replace('draft-', ''));
    const op = {id, actor, target, kind, phase: 'authorize', createdAt: new Date().toISOString(), txid: id.replace(/[^a-f0-9]/gi, '').padEnd(64, '0').slice(0, 64),
      ...(kind === 'reply' ? {content, socialCommentDepth, ...(socialCommentDepth > 1 ? {replyRootTxId: context.record.replyRootTxId, replyRootChildTxId: socialCommentDepth === 2 ? null : context.record.replyRootChildTxId} : {})} : {})};
    saveOperation(value, op);
    return op;
  }
  function submitOperation(value, op, signer) {
    if (!op || signer !== op.actor) throw Error('socialMismatch');
    const loaded = loadOperations(op.actor, value);
    const original = loaded.operations.find(item => item.id === op.id);
    if (!original || original.phase !== 'authorize') throw Error('socialPending');
    if (loaded.operations.some(item => item.id !== op.id && item.target === op.target && pending(item))) throw Error('socialPending');
    validateActionState(loadEvents(value).events, original.actor, original.target, original.kind);
    const next = {...original, phase: 'submitting'};
    saveOperation(value, next);
    return next;
  }
  function eventFor(op, indexed, events = []) {
    const publishedAt = new Date().toISOString();
    const event = {id: op.id, actor: op.actor, target: op.target, kind: op.kind, txid: op.txid, publishedAt, signature: 'sample', indexed};
    if (op.kind === 'reply') {
      const context = replyContext(events, op.target);
      const depth = context ? Math.min(context.depth + 1, MAX_COMMENT_DEPTH) : Number.isInteger(op.socialCommentDepth) && op.socialCommentDepth >= 1 && op.socialCommentDepth <= MAX_COMMENT_DEPTH ? op.socialCommentDepth : 1;
      const replyRootTxId = depth === 1 ? op.txid : context ? context.record.replyRootTxId : txidOr(op.replyRootTxId) || op.txid;
      const replyRootChildTxId = depth === 1 ? null : depth === 2 ? op.txid : context ? context.record.replyRootChildTxId : txidOr(op.replyRootChildTxId);
      event.record = {
        id: 'content-' + op.id, rootContentId: 'content-' + op.id, revisionNo: 1,
        authorBapId: op.actor, author: {...(I.resolveIdentity(op.actor)?.profile || I.emptyProfile())}, content: op.content,
        mediaType: 'text/markdown', encoding: 'UTF-8', status: 'published', publishedAt, txid: op.txid,
        contentTxId: op.target, replyTo: op.target,
        rootReply: depth === 1, rootChildReply: depth === 2, canReply: depth < MAX_COMMENT_DEPTH,
        replyTxId: depth === 1 ? '0' : depth === 2 ? replyRootTxId : replyRootChildTxId || op.target,
        replyRootTxId, replyRootChildTxId, commentCount: 0,
        confirmation: 'confirmed', proof: 'valid'
      };
    }
    return event;
  }
  function acceptOperation(value, op, indexed = true) {
    const loaded = loadOperations(op?.actor, value);
    const original = loaded.operations.find(item => item.id === op?.id);
    if (!original || !['submitting', 'unknown', 'indexing', 'published'].includes(original.phase)) throw Error('socialPending');
    const data = loadEvents(value);
    const prior = data.events.find(event => event.id === original.id || event.txid === original.txid);
    if (prior && (prior.id !== original.id || prior.txid !== original.txid)) throw Error('socialConflict');
    const event = prior ? {...prior, indexed: prior.indexed || indexed} : eventFor(original, indexed, data.events);
    const next = saveEvent(value, event);
    const operation = {...original, phase: event.indexed ? 'published' : 'indexing'};
    saveOperation(value, operation);
    return {data: next, event, operation};
  }
  function cancelOperation(value, op) {
    const loaded = loadOperations(op?.actor, value);
    const original = loaded.operations.find(item => item.id === op?.id);
    if (!original || original.phase !== 'authorize') throw Error('socialPending');
    const next = {...original, phase: 'cancelled'};
    saveOperation(value, next);
    return next;
  }
  function failOperation(value, op) {
    const loaded = loadOperations(op?.actor, value);
    const original = loaded.operations.find(item => item.id === op?.id);
    if (!original || !pending(original) || loadEvents(value).events.some(event => event.id === original.id || event.txid === original.txid)) throw Error('socialPending');
    const next = {...original, phase: 'failed'};
    saveOperation(value, next);
    return next;
  }
  function queryOperation(value, op, result) {
    const loaded = loadOperations(op?.actor, value);
    const original = loaded.operations.find(item => item.id === op?.id);
    if (!original) throw Error('socialPending');
    const data = loadEvents(value);
    if (result === 'accepted') return acceptOperation(value, original, true);
    const event = data.events.find(item => item.id === original.id || item.txid === original.txid) || null;
    if (['indexing', 'published'].includes(original.phase)) return {data, event, operation: original};
    if (event) {
      const operation = {...original, phase: event.indexed ? 'published' : 'indexing'};
      saveOperation(value, operation);
      return {data, event, operation};
    }
    const operation = {...original, phase: result === 'not-received' ? 'not-received' : 'unknown'};
    saveOperation(value, operation);
    return {data, event: null, operation};
  }
  function reset(value) {
    const target = storage(value);
    target.removeItem(eventKey);
    if (typeof target.length === 'number' && typeof target.key === 'function') {
      for (let index = target.length - 1; index >= 0; index--) {
        const key = target.key(index);
        if (key?.startsWith(operationPrefix)) target.removeItem(key);
      }
    } else if (typeof target.keys === 'function') {
      for (const key of [...target.keys()]) if (key.startsWith(operationPrefix)) target.removeItem(key);
    } else {
      for (const actor of I.ids) target.removeItem(operationKey(actor));
    }
  }

  const api = {MAX_COMMENT_DEPTH, eventKey, operationKey, loadEvents, saveEvent, loadOperations, saveOperation, pending, state, counts, replies, reposts, streamEntries, normalizeReplyRecord, replyContext, canReply, commentTree, commentCount, validRecord, eventFor, beginOperation, submitOperation, acceptOperation, cancelOperation, failOperation, queryOperation, reset};
  if (typeof module !== 'undefined') module.exports = api;
  else root.OwnwordSocialModel = api;
})(typeof window !== 'undefined' ? window : globalThis);

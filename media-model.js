/* 仅供高保真原型使用；旧路径存 IndexedDB/localStorage，staged 路径先签名上链、后上传服务端。 */
(function (root) {
  const identity = typeof module !== 'undefined' ? require('./model.js') : root.OwnwordModel;
  const content = typeof module !== 'undefined' ? require('./content-model.js') : root.OwnwordContentModel;
  const MAX_BYTES = 20 * 1024 * 1024;
  const allowedTypes = Object.freeze(['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'audio/mpeg', 'audio/mp4', 'audio/mp3', 'audio/wav', 'audio/m4a']);
  const statuses = ['draft', 'publishing', 'published', 'failed'];
  const phases = ['review', 'submitting', 'unknown', 'indexing', 'published', 'cancelled', 'failed', 'not-received'];
  const pendingPhases = ['review', 'submitting', 'unknown', 'indexing'];
  const mediaPrefix = 'ownword-v100-media:';
  const operationPrefix = 'ownword-v100-media-operations:';
  const databaseName = 'ownword-media';
  const storeName = 'blobs';
  const knownActors = new Set();
  const objectUrls = new Map();
  let databasePromise = null;

  const fail = code => { throw new Error(code); };
  const now = () => new Date().toISOString();
  const newId = prefix => prefix + '-' + (root.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
  // 媒体发布的 TxID 由身份与媒体元数据确定性派生，Review 与签名后的记录显示同一个值。
  function stableTxid(seed) {
    const words = [];
    for (let round = 0; round < 8; round++) {
      const text = `${seed}|${round}`;
      let hash = 2166136261;
      for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 16777619) >>> 0;
      }
      words.push(hash.toString(16).padStart(8, '0'));
    }
    return words.join('');
  }
  function previewTxid(actor, item) {
    const tags = content?.normalizeTags?.(item?.tags) || [];
    return stableTxid([actor || '', item?.id || '', item?.originalName || '', item?.mime || '', item?.size ?? '', item?.kind || '', tags.join(',')].join('|'));
  }
  const mediaKey = actor => mediaPrefix + actor;
  const operationKey = actor => operationPrefix + actor;
  const kindOf = mime => {
    const kind = String(mime || '').trim().toLowerCase().split('/')[0];
    return ['image', 'video', 'audio'].includes(kind) ? kind : '';
  };

  function validate(file) {
    const mime = String(file?.type || '').trim().toLowerCase();
    const size = Number.isFinite(file?.size) ? file.size : 0;
    const kind = kindOf(mime);
    if (!file || typeof file.name !== 'string' || !file.name.trim() || !Number.isFinite(file.size) || file.size <= 0) {
      return {ok: false, kind, mime, size, error: 'mediaInvalid'};
    }
    if (!allowedTypes.includes(mime)) return {ok: false, kind, mime, size, error: 'mediaType'};
    if (size > MAX_BYTES) return {ok: false, kind, mime, size, error: 'mediaTooLarge'};
    return {ok: true, kind, mime, size, error: ''};
  }

  function getStorage(storage) {
    try { return storage || root.localStorage; }
    catch { return fail('mediaStorage'); }
  }

  function validItem(item, actor) {
    const tags = content?.normalizeTags?.(item?.tags) || [];
    return item && typeof item.id === 'string' && item.id && item.authorBapId === actor && typeof item.blobId === 'string' && item.blobId &&
      typeof item.originalName === 'string' && typeof item.title === 'string' && typeof item.note === 'string' &&
      allowedTypes.includes(item.mime) && kindOf(item.mime) === item.kind && Number.isFinite(item.size) && item.size > 0 &&
      (item.tags === undefined || (Array.isArray(item.tags) && item.tags.every(tag => typeof tag === 'string') &&
        JSON.stringify(tags) === JSON.stringify(item.tags) && tags.every(tag => !content?.validateTag?.(tag)))) &&
      (item.width === undefined || (Number.isFinite(item.width) && item.width > 0)) &&
      (item.height === undefined || (Number.isFinite(item.height) && item.height > 0)) &&
      (item.duration === undefined || (Number.isFinite(item.duration) && item.duration > 0)) &&
      statuses.includes(item.status) && typeof item.createdAt === 'string' && typeof item.updatedAt === 'string';
  }

  function readItems(storage, actor) {
    const raw = storage.getItem(mediaKey(actor));
    if (raw === null) return [];
    const items = JSON.parse(raw);
    if (!Array.isArray(items) || items.some(item => !validItem(item, actor))) return fail('mediaStorage');
    return items;
  }

  function writeItems(storage, actor, items) {
    storage.setItem(mediaKey(actor), JSON.stringify(items));
  }

  function load(actor, storage) {
    if (!actor) return {items: [], readFailure: false};
    try {
      storage = getStorage(storage);
      const items = readItems(storage, actor);
      knownActors.add(actor);
      return {items, readFailure: false};
    } catch { return {items: [], readFailure: true}; }
  }

  function saveItem(storage, actor, item) {
    storage = getStorage(storage);
    if (!item) return fail('mediaInvalid');
    if (!validItem(item, actor)) return fail(item.authorBapId !== actor ? 'mediaMismatch' : 'mediaInvalid');
    let items;
    try { items = readItems(storage, actor); }
    catch { return fail('mediaStorage'); }
    const index = items.findIndex(saved => saved.id === item.id);
    items = index < 0 ? [...items, item] : items.map(saved => saved.id === item.id ? item : saved);
    try { writeItems(storage, actor, items); }
    catch { return fail('mediaStorage'); }
    knownActors.add(actor);
    return item;
  }

  function updateItem(storage, actor, id, patch) {
    storage = getStorage(storage);
    if (!patch || typeof patch !== 'object' || Array.isArray(patch) || Object.keys(patch).some(key => !['title', 'note', 'tags'].includes(key)) ||
        Object.entries(patch).some(([key, value]) => key === 'tags' ? !Array.isArray(value) || value.some(tag => typeof tag !== 'string') : typeof value !== 'string')) return fail('mediaInvalid');
    if (patch.tags) {
      const tags = content?.normalizeTags?.(patch.tags) || [];
      if (tags.length !== patch.tags.length || tags.some((tag, index) => tag !== patch.tags[index]) || tags.some(tag => content?.validateTag?.(tag))) return fail('mediaInvalid');
    }
    let items;
    try { items = readItems(storage, actor); }
    catch { return fail('mediaStorage'); }
    const item = items.find(saved => saved.id === id);
    if (!item) return fail('mediaConflict');
    if (item.status === 'publishing') return fail('mediaPending');
    if (item.status === 'published' && patch.tags && JSON.stringify(content?.normalizeTags?.(patch.tags) || []) !== JSON.stringify(content?.normalizeTags?.(item.tags) || [])) return fail('mediaPublicTagsLocked');
    return saveItem(storage, actor, {...item, ...patch, updatedAt: now()});
  }

  function openDatabase() {
    if (typeof root.indexedDB === 'undefined') return Promise.reject(new Error('mediaStorage'));
    if (!databasePromise) {
      databasePromise = new Promise((resolve, reject) => {
        let request;
        try { request = root.indexedDB.open(databaseName, 1); }
        catch { reject(new Error('mediaStorage')); return; }
        request.onupgradeneeded = () => {
          const database = request.result;
          if (!database.objectStoreNames.contains(storeName)) database.createObjectStore(storeName);
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(new Error('mediaStorage'));
        request.onblocked = () => reject(new Error('mediaStorage'));
      }).catch(error => { databasePromise = null; throw error; });
    }
    return databasePromise;
  }

  function useBlobStore(mode, action) {
    return openDatabase().then(database => new Promise((resolve, reject) => {
      let transaction;
      try { transaction = database.transaction(storeName, mode); }
      catch { reject(new Error('mediaStorage')); return; }
      const store = transaction.objectStore(storeName);
      let result;
      try {
        const request = action(store);
        if (request) request.onsuccess = () => { result = request.result; };
      } catch { reject(new Error('mediaStorage')); return; }
      transaction.oncomplete = () => resolve(result);
      transaction.onerror = () => reject(new Error('mediaStorage'));
      transaction.onabort = () => reject(new Error('mediaStorage'));
    }));
  }

  const putBlob = (blob, blobId) => useBlobStore('readwrite', store => store.put(blob, blobId));
  const getBlob = blobId => useBlobStore('readonly', store => store.get(blobId));
  const removeBlob = blobId => useBlobStore('readwrite', store => store.delete(blobId));
  const clearBlobs = () => useBlobStore('readwrite', store => store.clear());

  function releaseSrc(item, url) {
    const blobId = typeof item === 'string' ? item : item?.blobId;
    const cached = objectUrls.get(blobId);
    if (!cached || (url && url !== cached)) return;
    root.URL?.revokeObjectURL?.(cached);
    objectUrls.delete(blobId);
  }

  async function addItem(actor, file, blob, storage, metadata = {}) {
    const checked = validate(file);
    if (!checked.ok) return fail(checked.error);
    if (!actor || !blob || typeof blob.slice !== 'function' || blob.size !== checked.size || String(blob.type || '').trim().toLowerCase() !== checked.mime) {
      return fail('mediaInvalid');
    }
    const timestamp = now();
    const id = newId('media');
    const item = {id, authorBapId: actor, title: file.name, note: '', originalName: file.name, mime: checked.mime,
      size: checked.size, kind: checked.kind, status: 'draft', createdAt: timestamp, updatedAt: timestamp, blobId: id, tags: []};
    for (const key of ['width', 'height', 'duration']) if (Number.isFinite(metadata?.[key]) && metadata[key] > 0) item[key] = metadata[key];
    await putBlob(blob, id);
    try { return saveItem(storage, actor, item); }
    catch (error) {
      try { await removeBlob(id); }
      catch (cleanupError) { console.warn('[Ownword media] orphan blob cleanup failed', {blobId: id, issue: cleanupError.message}); }
      throw error;
    }
  }

  async function getSrc(item) {
    if (item?.status === 'staged' && typeof item.src === 'string') return item.src;
    if (!item?.blobId) return '';
    if (objectUrls.has(item.blobId)) return objectUrls.get(item.blobId);
    try {
      const blob = await getBlob(item.blobId);
      if (!blob || typeof root.URL?.createObjectURL !== 'function') return '';
      const cached = objectUrls.get(item.blobId);
      if (cached) return cached;
      const url = root.URL.createObjectURL(blob);
      objectUrls.set(item.blobId, url);
      return url;
    } catch { return ''; }
  }

  async function resolveRecords(records) {
    return Promise.all((records || []).map(async record => ({...record, src: await getSrc(record)})));
  }

  async function deleteItem(storage, actor, id) {
    storage = getStorage(storage);
    let items, operations;
    try { items = readItems(storage, actor); operations = readOperations(storage, actor); }
    catch { return fail('mediaStorage'); }
    const item = items.find(saved => saved.id === id);
    if (!item) return fail('mediaConflict');
    if (item.status === 'published') return fail('mediaConflict');
    if (item.status === 'publishing' || operations.some(operation => operation.itemId === id && pendingPhases.includes(operation.phase))) return fail('mediaPending');
    try { writeItems(storage, actor, items.filter(saved => saved.id !== id)); }
    catch { return fail('mediaStorage'); }
    try { await removeBlob(item.blobId); }
    catch (error) { console.warn('[Ownword media] blob cleanup failed after metadata delete', {blobId: item.blobId, issue: error.message}); }
    releaseSrc(item.blobId);
    return item;
  }

  const publicTitleKinds = {image: 'Image', video: 'Video', audio: 'Audio'};
  // 公开标题是协议记录值，不随 UI locale 变化；Review 预显示与 recordFor 共用本函数。
  function publicTitleFor(item, txid) {
    const explicit = typeof item?.publicTitle === 'string' ? item.publicTitle.trim() : '';
    if (explicit) return explicit;
    return (publicTitleKinds[item?.kind] || 'Media') + ' · ' + (identity?.shortIdentifier?.(txid || '') || '');
  }

  function recordFor(item, source = 'Local upload · prototype') {
    const profile = item.publicAuthor || identity?.resolveIdentity?.(item.authorBapId)?.profile || identity?.emptyProfile?.() || {name: '', type: 'Person', bio: '', image: ''};
    const publicTitle = typeof item.publicTitle === 'string' && item.publicTitle.trim() ? item.publicTitle : '';
    const title = publicTitleFor(item, item.txid);
    return {
      id: item.id, rootContentId: item.id, revisionNo: 1, blobId: item.blobId,
      txid: item.txid, publicUrl: 'https://media.ownword.example/' + item.txid,
      mime: item.mime, kind: item.kind, size: item.size, status: 'published', author: {...profile}, authorBapId: item.authorBapId,
      title, content: item.publicContent || publicTitle || title,
      tags: content?.normalizeTags?.(item.publicTags ?? item.tags) || [],
      publishedAt: item.publishedAt, confirmation: 'pending', proof: 'valid', source
    };
  }

  function storageKeys(storage) {
    try {
      if (typeof storage.length !== 'number' || typeof storage.key !== 'function') return [];
      return Array.from({length: storage.length}, (_, index) => storage.key(index)).filter(Boolean);
    } catch { return []; }
  }

  function allActors(storage) {
    const actors = new Set(knownActors);
    for (const key of storageKeys(storage)) {
      if (key.startsWith(mediaPrefix)) actors.add(key.slice(mediaPrefix.length));
      if (key.startsWith(operationPrefix)) actors.add(key.slice(operationPrefix.length));
    }
    return [...actors];
  }

  function records(storage) {
    let actors;
    try { storage = getStorage(storage); actors = allActors(storage); }
    catch { return []; }
    const result = [];
    for (const actor of actors) {
      let items;
      try { items = readItems(storage, actor); }
      catch { return []; }
      result.push(...items.filter(item => item.status === 'published' && item.txid).map(recordFor));
    }
    return result.sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));
  }

  function reference(record) {
    const url = record?.publicUrl || (record?.txid ? 'https://media.ownword.example/' + record.txid : '');
    if (!url) return '';
    const title = String(record.title || record.content || 'Media').replace(/\\/g, '\\\\').replace(/\[/g, '\\[').replace(/\]/g, '\\]').replace(/[\r\n]+/g, ' ');
    return (record.kind || kindOf(record.mime)) === 'image' ? `![${title}](${url})` : `[${title}](${url})`;
  }

  function isReferenced(content, record) {
    const url = record?.publicUrl || (record?.txid ? 'https://media.ownword.example/' + record.txid : '');
    if (typeof content !== 'string' || !url) return false;
    const escaped = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(^|[\\s(\\[<"\'])' + escaped + '(?=$|[\\s)\\]>"\'])').test(content);
  }

  function readOperations(storage, actor) {
    const raw = storage.getItem(operationKey(actor));
    if (raw === null) return [];
    const operations = JSON.parse(raw);
    if (!Array.isArray(operations) || operations.some(op => !op || op.actor !== actor || typeof op.id !== 'string' ||
        typeof op.itemId !== 'string' || !phases.includes(op.phase))) return fail('mediaStorage');
    return operations;
  }

  function loadOperations(actor, storage) {
    if (!actor) return {operations: [], readFailure: false};
    try {
      storage = getStorage(storage);
      const operations = readOperations(storage, actor);
      knownActors.add(actor);
      return {operations, readFailure: false};
    } catch { return {operations: [], readFailure: true}; }
  }

  function saveOperation(storage, operation) {
    let operations;
    try { operations = readOperations(storage, operation.actor); }
    catch { return fail('mediaStorage'); }
    operations = [...operations.filter(saved => saved.id !== operation.id), operation];
    try { storage.setItem(operationKey(operation.actor), JSON.stringify(operations)); }
    catch { return fail('mediaStorage'); }
    knownActors.add(operation.actor);
    return operation;
  }

  function currentOperation(storage, op) {
    if (!op?.id || !op.actor) return fail('mediaMismatch');
    let operations;
    try { operations = readOperations(storage, op.actor); }
    catch { return fail('mediaStorage'); }
    const current = operations.find(saved => saved.id === op.id);
    if (!current) return fail('mediaMismatch');
    return current;
  }

  function sameSnapshot(item, snapshot) {
    return snapshot && ['id', 'authorBapId', 'title', 'note', 'originalName', 'mime', 'size', 'kind', 'blobId']
      .every(key => item[key] === snapshot[key]) && JSON.stringify(content?.normalizeTags?.(item.tags) || []) === JSON.stringify(content?.normalizeTags?.(snapshot.tags) || []);
  }

  function signaturePayload(item, txid) {
    const publicTitle = typeof item.publicTitle === 'string' && item.publicTitle.trim() ? item.publicTitle : '';
    return {authorBapId: item.authorBapId, txid, kind: item.kind, mime: item.mime, size: item.size,
      title: publicTitle, content: item.publicContent ?? '', tags: content?.normalizeTags?.(item.tags) || []};
  }

  function beginOperation(storage, actor, itemId) {
    storage = getStorage(storage);
    let items, operations;
    try { items = readItems(storage, actor); operations = readOperations(storage, actor); }
    catch { return fail('mediaStorage'); }
    const item = items.find(saved => saved.id === itemId);
    if (!item) return fail('mediaConflict');
    if (item.status === 'published') return fail('mediaConflict');
    if (item.status === 'publishing' || operations.some(op => op.itemId === itemId && pendingPhases.includes(op.phase))) return fail('mediaPending');
    const id = newId('media-op');
    const operation = {id, actor, itemId, phase: 'review', txid: previewTxid(actor, item),
      snapshot: {...item}, createdAt: now()};
    return saveOperation(storage, operation);
  }

  function submitOperation(storage, op, signer) {
    if (!op || signer !== op.actor) return fail('mediaMismatch');
    storage = getStorage(storage);
    const current = currentOperation(storage, op);
    if (current.phase !== 'review') return fail(current.phase === 'submitting' ? 'mediaPending' : 'mediaConflict');
    let items;
    try { items = readItems(storage, current.actor); }
    catch { return fail('mediaStorage'); }
    const item = items.find(saved => saved.id === current.itemId);
    if (!item) return fail('mediaConflict');
    if (item.status === 'published') return fail('mediaConflict');
    if (item.status === 'publishing') return fail('mediaPending');
    if (!sameSnapshot(item, current.snapshot)) return fail('mediaChanged');
    const timestamp = now();
    saveItem(storage, current.actor, {...item, status: 'publishing', updatedAt: timestamp});
    try {
      return saveOperation(storage, {...current, phase: 'submitting', signature: 'sample',
        signaturePayload: signaturePayload(current.snapshot, current.txid), submittedAt: timestamp});
    } catch (error) {
      try { saveItem(storage, current.actor, {...item, updatedAt: timestamp}); }
      catch (restoreError) { console.warn('[Ownword media] publishing state restore failed', {item: item.id, issue: restoreError.message}); }
      throw error;
    }
  }

  function stageItem(actor, file, metadata = {}) {
    const checked = validate(file);
    if (!checked.ok) return fail(checked.error);
    if (!actor) return fail('mediaMismatch');
    const tags = content?.normalizeTags?.(metadata?.tags) || [];
    if (metadata?.tags !== undefined && (!Array.isArray(metadata.tags) || tags.length !== metadata.tags.length ||
        tags.some((tag, index) => tag !== metadata.tags[index]) || tags.some(tag => content?.validateTag?.(tag)))) return fail('mediaInvalid');
    if ((metadata?.publicTitle !== undefined && typeof metadata.publicTitle !== 'string') ||
        (metadata?.publicContent !== undefined && typeof metadata.publicContent !== 'string')) return fail('mediaInvalid');
    const timestamp = now();
    const id = newId('media');
    const item = {id, authorBapId: actor, title: file.name, note: '', originalName: file.name, mime: checked.mime,
      size: checked.size, kind: checked.kind, status: 'staged', createdAt: timestamp, updatedAt: timestamp, blobId: id, tags, file};
    for (const key of ['width', 'height', 'duration']) if (Number.isFinite(metadata?.[key]) && metadata[key] > 0) item[key] = metadata[key];
    if (metadata?.publicTitle !== undefined) item.publicTitle = metadata.publicTitle;
    if (metadata?.publicContent !== undefined) item.publicContent = metadata.publicContent;
    if (typeof metadata?.src === 'string') item.src = metadata.src;
    return item;
  }

  function stagedSnapshot(item, actor) {
    const checked = validate(item?.file);
    if (!actor || item?.authorBapId !== actor) return fail('mediaMismatch');
    if (!checked.ok || item.status !== 'staged' || item.mime !== checked.mime || item.size !== checked.size || item.kind !== checked.kind ||
        typeof item.id !== 'string' || !item.id || item.blobId !== item.id) return fail('mediaInvalid');
    const {file, src, title, note, ...snapshot} = item;
    return snapshot;
  }

  function beginStagedOperation(stagedItem, actor) {
    const snapshot = stagedSnapshot(stagedItem, actor);
    const id = newId('media-op');
    const txid = previewTxid(actor, snapshot);
    return {id, actor, itemId: snapshot.id, phase: 'review', txid, snapshot, createdAt: now(),
      signaturePayload: signaturePayload(snapshot, txid)};
  }

  function submitStagedOperation(operation, actor) {
    if (!operation || actor !== operation.actor) return fail('mediaMismatch');
    if (operation.phase !== 'review') return fail(operation.phase === 'submitting' ? 'mediaPending' : 'mediaConflict');
    if (JSON.stringify(operation.signaturePayload) !== JSON.stringify(signaturePayload(operation.snapshot, operation.txid))) return fail('mediaMismatch');
    return {...operation, phase: 'submitting', signature: 'sample', submittedAt: now()};
  }

  function acceptStagedOperation(operation) {
    if (!operation || operation.signature !== 'sample' ||
        JSON.stringify(operation.signaturePayload) !== JSON.stringify(signaturePayload(operation.snapshot, operation.txid))) return fail('mediaMismatch');
    if (operation.phase !== 'submitting') return fail(operation.phase === 'review' ? 'mediaPending' : 'mediaConflict');
    const acceptedAt = now();
    const record = recordFor({...operation.snapshot, txid: operation.txid, publishedAt: acceptedAt}, 'Signed on-chain · prototype');
    return {...operation, phase: 'accepted', record, acceptedAt};
  }

  async function uploadAcceptedOperation(storage, actor, operation, file, metadata = {}, uploader = async () => ({})) {
    if (!operation || actor !== operation.actor || operation.phase !== 'accepted' || operation.signature !== 'sample' ||
        JSON.stringify(operation.signaturePayload) !== JSON.stringify(signaturePayload(operation.snapshot, operation.txid))) return fail('mediaMismatch');
    const snapshot = operation.snapshot;
    if (!file || String(file.type || '').trim().toLowerCase() !== snapshot.mime || file.size !== snapshot.size) return fail('mediaInvalid');
    let uploaded;
    try {
      if (typeof uploader !== 'function') return fail('mediaServerUpload');
      uploaded = await uploader(file, {...metadata, ...operation.signaturePayload});
    } catch { return fail('mediaServerUpload'); }
    if (uploaded === false) return fail('mediaServerUpload');
    const previewUrl = root.URL?.createObjectURL?.(file);
    if (previewUrl) objectUrls.set(snapshot.id, previewUrl);
    const timestamp = now();
    const publicTitle = typeof snapshot.publicTitle === 'string' ? snapshot.publicTitle.trim() : '';
    const item = {...snapshot, title: snapshot.originalName, note: '', status: 'published', txid: operation.txid,
      publishedAt: operation.acceptedAt || timestamp, updatedAt: timestamp,
      publicTitle, publicContent: snapshot.publicContent ?? publicTitle, publicTags: content?.normalizeTags?.(snapshot.tags) || [],
      publicAuthor: {...(identity?.resolveIdentity?.(actor)?.profile || identity?.emptyProfile?.() || {name: '', type: 'Person', bio: '', image: ''})}};
    saveItem(storage, actor, item);
    return {...operation, phase: 'published', item, record: recordFor(item, 'Server upload · prototype'), publishedAt: item.publishedAt};
  }

  function operationResult(storage, op, item, record) {
    return {item: item || null, record: record || null, operation: op};
  }

  function acceptOperation(storage, op, indexed = true) {
    storage = getStorage(storage);
    const current = currentOperation(storage, op);
    if (op.signature !== 'sample' || (current.signaturePayload && JSON.stringify(current.signaturePayload) !== JSON.stringify(signaturePayload(current.snapshot, current.txid)))) return fail('mediaMismatch');
    if (!['submitting', 'unknown', 'published', 'indexing'].includes(current.phase)) return fail(current.phase === 'review' ? 'mediaPending' : 'mediaConflict');
    let items;
    try { items = readItems(storage, current.actor); }
    catch { return fail('mediaStorage'); }
    const item = items.find(saved => saved.id === current.itemId);
    if (!item) return fail('mediaConflict');
    if (item.status === 'published') {
      if (item.txid !== current.txid) return fail('mediaConflict');
    } else if (!sameSnapshot(item, current.snapshot)) return fail('mediaChanged');
    const timestamp = now();
    const publicTitle = typeof current.snapshot.publicTitle === 'string' && current.snapshot.publicTitle.trim() ? current.snapshot.publicTitle : '';
    const accepted = {...item, status: 'published', txid: current.txid, publishedAt: item.publishedAt || timestamp,
      publicTitle, publicContent: current.snapshot.publicContent ?? publicTitle, publicTags: content?.normalizeTags?.(current.snapshot.tags) || [],
      publicAuthor: {...(identity?.resolveIdentity?.(current.actor)?.profile || identity?.emptyProfile?.() || {name: '', type: 'Person', bio: '', image: ''})}, updatedAt: timestamp};
    // 先落媒体记录对应的 item，再更新操作；后一步失败可按原操作查询恢复。
    saveItem(storage, current.actor, accepted);
    const operation = {...current, phase: indexed ? 'published' : 'indexing', recordId: accepted.id, issue: '', acceptedAt: timestamp};
    saveOperation(storage, operation);
    return operationResult(storage, operation, accepted, recordFor(accepted));
  }

  function cancelOperation(storage, op) {
    storage = getStorage(storage);
    const current = currentOperation(storage, op);
    if (current.phase !== 'review') return fail('mediaConflict');
    let item = null;
    try { item = readItems(storage, current.actor).find(saved => saved.id === current.itemId) || null; }
    catch { return fail('mediaStorage'); }
    const operation = {...current, phase: 'cancelled', issue: ''};
    saveOperation(storage, operation);
    return operationResult(storage, operation, item, item?.status === 'published' ? recordFor(item) : null);
  }

  function failOperation(storage, op) {
    storage = getStorage(storage);
    const current = currentOperation(storage, op);
    if (!['review', 'submitting', 'unknown'].includes(current.phase)) return fail('mediaConflict');
    let items;
    try { items = readItems(storage, current.actor); }
    catch { return fail('mediaStorage'); }
    const item = items.find(saved => saved.id === current.itemId);
    if (!item) return fail('mediaConflict');
    const failed = {...item, status: 'failed', updatedAt: now()};
    saveItem(storage, current.actor, failed);
    const operation = {...current, phase: 'failed'};
    saveOperation(storage, operation);
    return operationResult(storage, operation, failed, null);
  }

  function queryOperation(storage, op, result) {
    storage = getStorage(storage);
    const current = currentOperation(storage, op);
    if (result === 'accepted') return acceptOperation(storage, current, true);
    if (current.phase === 'published' || current.phase === 'indexing') {
      const item = readItems(storage, current.actor).find(saved => saved.id === current.itemId);
      return operationResult(storage, current, item, item?.status === 'published' ? recordFor(item) : null);
    }
    if (result === 'failed') return failOperation(storage, current);
    if (!['submitting', 'unknown'].includes(current.phase)) return fail('mediaConflict');
    let items;
    try { items = readItems(storage, current.actor); }
    catch { return fail('mediaStorage'); }
    const item = items.find(saved => saved.id === current.itemId);
    if (!item) return fail('mediaConflict');
    const notReceived = result === 'not-received';
    const updated = {...item, status: notReceived ? 'draft' : 'publishing', updatedAt: now()};
    saveItem(storage, current.actor, updated);
    const operation = {...current, phase: notReceived ? 'not-received' : 'unknown'};
    saveOperation(storage, operation);
    return operationResult(storage, operation, updated, null);
  }

  async function reset(storage) {
    storage = getStorage(storage);
    const keys = [...new Set([...storageKeys(storage), ...allActors(storage).flatMap(actor => [mediaKey(actor), operationKey(actor)])])]
      .filter(key => key.startsWith(mediaPrefix) || key.startsWith(operationPrefix));
    try { for (const key of keys) storage.removeItem(key); }
    catch { return fail('mediaStorage'); }
    knownActors.clear();
    for (const blobId of [...objectUrls.keys()]) releaseSrc(blobId);
    await clearBlobs();
  }

  const api = {MAX_BYTES, allowedTypes, kindOf, publicTitleFor, validate, mediaKey, operationKey, load, saveItem, updateItem, deleteItem,
    addItem, getSrc, releaseSrc, resolveRecords, records, reference, isReferenced, beginOperation, submitOperation, acceptOperation,
    cancelOperation, failOperation, queryOperation, loadOperations, stageItem, beginStagedOperation, submitStagedOperation,
    acceptStagedOperation, uploadAcceptedOperation, reset, previewTxid};
  if (typeof module !== 'undefined') module.exports = api;
  else root.OwnwordMediaModel = api;
})(typeof window !== 'undefined' ? window : globalThis);

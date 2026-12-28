const assert = require('node:assert/strict');
const M = require('./media-model.js');
const C = require('./content-model.js');
const I = require('./model.js');
const copy = require('./copy.js');

const values = new Map();
let failMetadata = false;
const storage = {
  getItem: key => values.has(key) ? values.get(key) : null,
  setItem: (key, value) => {if (failMetadata) throw new Error('metadata unavailable'); values.set(key, String(value));},
  removeItem: key => values.delete(key)
};
const actor = I.ids[0];
const otherActor = I.ids[1];
const image = {name: 'sample.jpg', type: 'image/jpeg', size: 12108};
const video = {name: 'sample.mp4', type: 'video/mp4', size: 1128375};
for (const type of ['audio/mpeg', 'audio/mp4', 'audio/mp3', 'audio/wav', 'audio/m4a']) {
  const checked = M.validate({name: 'sample-audio', type, size: 264644});
  assert.equal(checked.ok, true, type);
  assert.equal(checked.kind, 'audio', type);
}
assert.equal(M.validate(image).kind, 'image');
assert.equal(M.validate(video).kind, 'video');
assert.equal(M.validate({name: 'bad.svg', type: 'image/svg+xml', size: 10}).ok, false);
assert.equal(M.validate({name: 'big.jpg', type: 'image/jpeg', size: M.MAX_BYTES + 1}).error, 'mediaTooLarge');

const blobs = new Map();
let failBlobDelete = false;
let failBlobPut = false;
let blobSequence = 0;
const fakeDatabase = {
  objectStoreNames: {contains: () => true},
  transaction: (_name, mode) => {
    const transaction = {};
    transaction.objectStore = () => ({
      put: (blob, id) => {
        const request = {};
        queueMicrotask(() => {
          if (failBlobPut) {transaction.onerror?.(); return;}
          blobs.set(id, blob); request.result = id; request.onsuccess?.(); transaction.oncomplete?.();
        });
        return request;
      },
      get: id => {
        const request = {};
        queueMicrotask(() => {request.result = blobs.get(id); request.onsuccess?.(); transaction.oncomplete?.();});
        return request;
      },
      delete: id => {
        const request = {};
        queueMicrotask(() => {
          if (failBlobDelete) {transaction.onerror?.(); return;}
          blobs.delete(id); request.onsuccess?.(); transaction.oncomplete?.();
        });
        return request;
      },
      clear: () => {
        const request = {};
        queueMicrotask(() => {blobs.clear(); request.onsuccess?.(); transaction.oncomplete?.();});
        return request;
      }
    });
    return transaction;
  }
};
globalThis.indexedDB = {open: () => {
  const request = {};
  queueMicrotask(() => {request.result = fakeDatabase; request.onupgradeneeded?.(); request.onsuccess?.();});
  return request;
}};
const OriginalUrl = globalThis.URL;
const revoked = [];
globalThis.URL = {
  createObjectURL: () => 'blob:media-test-' + (++blobSequence),
  revokeObjectURL: url => revoked.push(url)
};

function draft(id, extra = {}) {
  return {id, authorBapId: actor, title: 'Private library title', note: 'Private library note', originalName: image.name,
    mime: image.type, size: image.size, kind: 'image', status: 'draft', createdAt: '2026-12-12T00:00:00.000Z',
    updatedAt: '2026-12-12T00:00:00.000Z', blobId: id, tags: ['Press'], ...extra};
}

(async () => {
  M.saveItem(storage, actor, draft('media-sample'));
  M.saveItem(storage, otherActor, draft('media-other', {authorBapId: otherActor}));
  assert.equal(M.load(actor, storage).items.length, 1);
  assert.equal(M.load(otherActor, storage).items.length, 1);
  M.updateItem(storage, actor, 'media-sample', {title: 'Renamed image', tags: ['Press', 'Notes']});
  assert.equal(M.load(actor, storage).items[0].title, 'Renamed image');
  assert.deepEqual(M.load(actor, storage).items[0].tags, ['Press', 'Notes']);
  assert.throws(() => M.updateItem(storage, actor, 'media-sample', {tags: ['one', 'two', 'three', 'four', 'five', 'six']}), /mediaInvalid/);

  const review = M.beginOperation(storage, actor, 'media-sample');
  const submitted = M.submitOperation(storage, review, actor);
  assert.equal(M.load(actor, storage).items.find(item => item.id === 'media-sample').status, 'publishing');
  assert.equal(submitted.signature, 'sample');
  assert.deepEqual(submitted.signaturePayload, {authorBapId: actor, txid: review.txid, kind: 'image', mime: image.type,
    size: image.size, title: '', content: '', tags: ['Press', 'Notes']});
  assert.equal(JSON.stringify(submitted.signaturePayload).includes('Private library'), false);
  await assert.rejects(() => M.deleteItem(storage, actor, 'media-sample'), /mediaPending/);

  const accepted = M.acceptOperation(storage, submitted, true);
  const record = accepted.record;
  assert.equal(record.tags[0], 'Press');
  assert.equal(record.title.includes('Renamed image'), false);
  assert.equal(record.title, 'Image · ' + I.shortIdentifier(review.txid));
  assert.equal(record.content.includes('Private library note'), false);
  assert.equal(M.records(storage).filter(item => item.authorBapId === actor).length, 1);
  M.updateItem(storage, actor, 'media-sample', {title: 'Changed after publication'});
  assert.equal(M.records(storage).find(item => item.id === 'media-sample').title, record.title);

  blobs.set(record.blobId, new Blob([new Uint8Array(image.size)], {type: image.type}));
  const firstSrc = await M.getSrc(record);
  assert.equal(firstSrc.startsWith('blob:'), true);
  assert.equal(await M.getSrc(record), firstSrc);
  M.releaseSrc(record, firstSrc);
  assert.deepEqual(revoked, [firstSrc]);
  assert.notEqual(await M.getSrc(record), firstSrc);

  M.saveItem(storage, actor, draft('media-legacy-operation'));
  const legacyItem = M.load(actor, storage).items.find(item => item.id === 'media-legacy-operation');
  const legacyOperation = {id: 'media-legacy-operation', actor, itemId: legacyItem.id, phase: 'submitting', txid: 'cd'.repeat(32),
    snapshot: {...legacyItem}, signature: 'sample', createdAt: '2026-12-12T00:00:00.000Z'};
  storage.setItem(M.operationKey(actor), JSON.stringify([legacyOperation]));
  assert.equal(M.acceptOperation(storage, legacyOperation, true).operation.phase, 'published');

  M.saveItem(storage, actor, draft('media-review-pending'));
  const pendingReview = M.beginOperation(storage, actor, 'media-review-pending');
  await assert.rejects(() => M.deleteItem(storage, actor, 'media-review-pending'), /mediaPending/);
  M.cancelOperation(storage, pendingReview);

  M.saveItem(storage, actor, draft('media-delete-blob-failure'));
  failBlobDelete = true;
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (...args) => warnings.push(args);
  let deleted;
  try { deleted = await M.deleteItem(storage, actor, 'media-delete-blob-failure'); }
  finally { console.warn = originalWarn; failBlobDelete = false; }
  assert.equal(deleted.id, 'media-delete-blob-failure');
  assert.equal(M.load(actor, storage).items.some(item => item.id === deleted.id), false);
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0][1].blobId, 'media-delete-blob-failure');

  const blobCount = blobs.size;
  failMetadata = true;
  await assert.rejects(() => M.addItem(actor, image, new Blob([new Uint8Array(image.size)], {type: image.type}), storage), /mediaStorage/);
  failMetadata = false;
  assert.equal(blobs.size, blobCount, 'failed metadata write must compensate the Blob');
  const withMetadata = await M.addItem(actor, image, new Blob([new Uint8Array(image.size)], {type: image.type}), storage, {width: 640, height: 480});
  assert.equal(withMetadata.width, 640);
  assert.equal(withMetadata.height, 480);

  M.saveItem(storage, actor, draft('media-delete-url'));
  const deletedUrlItem = M.load(actor, storage).items.find(item => item.id === 'media-delete-url');
  blobs.set(deletedUrlItem.blobId, new Blob([new Uint8Array(image.size)], {type: image.type}));
  const deletedUrl = await M.getSrc(deletedUrlItem);
  await M.deleteItem(storage, actor, 'media-delete-url');
  assert.equal(revoked.at(-1), deletedUrl);

  for (const key of ['mediaDeletePending', 'mediaPublicTitle', 'contentTagFilter', 'scenario-tagProof']) {
    assert.equal(typeof copy.en[key], 'string', key);
    assert.equal(typeof copy.zh[key], 'string', key);
  }
  assert.deepEqual(copy.keys.slice().sort(), Object.keys(copy.zh).sort());
  assert.equal(copy.en.tagLoadFailed.includes('Try again'), false);
  assert.equal(copy.zh.tagLoadFailed.includes('重试'), false);
  assert.equal(C.normalizeTags(['One', 'one', 'Two']).length, 2);

  const stagedValuesBefore = values.size;
  const stagedBlobsBefore = blobs.size;
  const stagedRecordsBefore = M.records(storage).length;
  const staged = M.stageItem(actor, image, {publicTitle: 'Public field note', publicContent: 'Public field description',
    tags: ['Press', 'Notes'], width: 640, height: 480, duration: 2, src: 'blob:staged-preview'});
  assert.equal(staged.status, 'staged');
  assert.equal(staged.file, image);
  assert.equal(staged.width, 640);
  assert.equal(staged.height, 480);
  assert.equal(staged.duration, 2);
  assert.equal(await M.getSrc(staged), 'blob:staged-preview');
  assert.equal(values.size, stagedValuesBefore, 'staging must not write localStorage');
  assert.equal(blobs.size, stagedBlobsBefore, 'staging must not write IndexedDB');
  const stagedReview = M.beginStagedOperation(staged, actor);
  assert.equal(stagedReview.phase, 'review');
  assert.match(stagedReview.txid, /^[a-f0-9]{64}$/);
  assert.equal('file' in stagedReview.snapshot, false);
  assert.equal('src' in stagedReview.snapshot, false);
  assert.equal('title' in stagedReview.snapshot, false);
  assert.equal('note' in stagedReview.snapshot, false);
  assert.equal(JSON.stringify(stagedReview.snapshot).includes('Private library'), false);
  assert.deepEqual(stagedReview.signaturePayload, {authorBapId: actor, txid: stagedReview.txid, kind: 'image', mime: image.type,
    size: image.size, title: 'Public field note', content: 'Public field description', tags: ['Press', 'Notes']});
  const stagedSubmitted = M.submitStagedOperation(stagedReview, actor);
  assert.equal(stagedSubmitted.phase, 'submitting');
  assert.equal(stagedSubmitted.signature, 'sample');
  const stagedAccepted = M.acceptStagedOperation(stagedSubmitted);
  assert.equal(stagedAccepted.phase, 'accepted');
  assert.equal(stagedAccepted.record.txid, stagedReview.txid);
  assert.equal(stagedAccepted.record.title, 'Public field note');
  assert.deepEqual(stagedAccepted.record.author, I.fixtures[0]);
  assert.equal(stagedAccepted.record.mime, image.type);
  assert.deepEqual(stagedAccepted.record.tags, ['Press', 'Notes']);
  assert.equal(stagedAccepted.record.confirmation, 'pending');
  assert.equal(stagedAccepted.record.proof, 'valid');
  assert.equal(values.size, stagedValuesBefore, 'accepted operation must not write localStorage');
  assert.equal(blobs.size, stagedBlobsBefore, 'accepted operation must not write IndexedDB');
  assert.equal(M.records(storage).length, stagedRecordsBefore, 'accepted operation must not publish local record');

  let uploadCalls = 0;
  let failUpload = true;
  let uploadedFile;
  let uploadedMetadata;
  const uploader = async (file, metadata) => {
    uploadCalls += 1;
    uploadedFile = file;
    uploadedMetadata = metadata;
    if (failUpload) throw new Error('server unavailable');
    return {url: 'https://media.ownword.example/' + metadata.txid};
  };
  await assert.rejects(() => M.uploadAcceptedOperation(storage, actor, stagedAccepted, staged.file, {}, uploader), /mediaServerUpload/);
  assert.equal(uploadCalls, 1);
  assert.equal(uploadedFile, staged.file);
  assert.equal(uploadedMetadata.txid, stagedReview.txid);
  assert.equal(values.size, stagedValuesBefore, 'failed upload must not publish local record');
  assert.equal(stagedAccepted.txid, stagedReview.txid);
  failUpload = false;
  const stagedPublished = await M.uploadAcceptedOperation(storage, actor, stagedAccepted, staged.file, {}, uploader);
  assert.equal(stagedPublished.phase, 'published');
  assert.equal(stagedPublished.txid, stagedReview.txid);
  assert.equal(uploadCalls, 2);
  assert.equal(stagedPublished.item.status, 'published');
  assert.equal(stagedPublished.record.txid, stagedReview.txid);
  assert.equal(M.records(storage).find(record => record.id === staged.id).txid, stagedReview.txid);
  assert.equal('file' in M.load(actor, storage).items.find(item => item.id === staged.id), false);
  assert.equal(blobs.size, stagedBlobsBefore, 'server upload must not write IndexedDB');

  console.log('媒体模型检查通过：音频 MIME、Tags、发布状态保护、公开签名范围、标题回退、Blob 补偿、URL 缓存、staged 不落盘、先 accepted 后 uploaded、上传失败重试且 txid 不变。');
})().catch(error => {console.error(error); process.exitCode = 1;}).finally(() => {globalThis.URL = OriginalUrl;});

const assert = require('node:assert/strict');
const M = require('./media-model.js');
const I = require('./model.js');

const values = new Map();
const storage = {getItem: key => values.has(key) ? values.get(key) : null, setItem: (key, value) => values.set(key, String(value)), removeItem: key => values.delete(key)};
const actor = I.ids[0];
const image = {name: 'sample.jpg', type: 'image/jpeg', size: 12108};
const video = {name: 'sample.mp4', type: 'video/mp4', size: 1128375};
const audio = {name: 'sample.wav', type: 'audio/wav', size: 264644};
assert.equal(M.validate(image).kind, 'image');
assert.equal(M.validate(video).kind, 'video');
assert.equal(M.validate(audio).kind, 'audio');
assert.equal(M.validate({name: 'bad.svg', type: 'image/svg+xml', size: 10}).ok, false);
assert.equal(M.validate({name: 'big.jpg', type: 'image/jpeg', size: M.MAX_BYTES + 1}).error, 'mediaTooLarge');

const draft = {id: 'media-sample', authorBapId: actor, title: 'Sample image', note: '', originalName: image.name, mime: image.type, size: image.size, kind: 'image', status: 'draft', createdAt: '2026-12-12T00:00:00.000Z', updatedAt: '2026-12-12T00:00:00.000Z', blobId: 'media-sample'};
M.saveItem(storage, actor, draft);
assert.equal(M.load(actor, storage).items.length, 1);
assert.equal(M.load(I.ids[1], storage).items.length, 0);
M.updateItem(storage, actor, draft.id, {title: 'Renamed image'});
assert.equal(M.load(actor, storage).items[0].title, 'Renamed image');

const record = {id: draft.id, rootContentId: draft.id, revisionNo: 1, authorBapId: actor, author: {...I.fixtures[0]}, title: 'Sample image', content: 'Sample image', mime: image.type, kind: 'image', status: 'published', publishedAt: '2026-12-12T00:01:00.000Z', txid: 'ab'.repeat(32), blobId: draft.blobId, publicUrl: 'https://media.ownword.example/' + 'ab'.repeat(32), confirmation: 'pending', proof: 'valid', source: 'Local upload · prototype'};
const item = {...draft, status: 'published', txid: record.txid, recordId: record.id};
M.saveItem(storage, actor, item);
assert.equal(M.records(storage).length, 1);
assert.equal(M.reference(record), '![Sample image](' + record.publicUrl + ')');
assert.equal(M.isReferenced('![Sample](' + record.publicUrl + ')', record), true);
assert.equal(M.isReferenced('No media here', record), false);
console.log('媒体模型检查通过：类型/大小校验、身份隔离、资料更新、公开记录与引用。');

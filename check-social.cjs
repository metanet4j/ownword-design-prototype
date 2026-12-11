const assert = require('node:assert/strict');
const M = require('./social-actions-model.js');
const I = require('./model.js');

function memoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
    clear: () => values.clear(),
    key: index => [...values.keys()][index] ?? null,
    get length() { return values.size; }
  };
}

const storage = memoryStorage();
const [actor, other] = I.ids;
const target = 'c3'.repeat(32);
let events = M.loadEvents(storage);
assert.equal(events.readFailure, false);
assert.equal(M.counts(events.events, target).likeCount, 2);
assert.equal(M.state(events.events, actor, target).liked, true);

const second = 'd4'.repeat(32);
const unlike = M.beginOperation(storage, actor, second, 'unlike');
M.submitOperation(storage, unlike, actor);
assert.equal(M.acceptOperation(storage, unlike).operation.phase, 'published');
assert.equal(M.state(M.loadEvents(storage).events, actor, second).liked, false);

const repostTarget = require('./content-model.js').seed().records[1].txid;
const repost = M.beginOperation(storage, other, repostTarget, 'repost');
M.submitOperation(storage, repost, other);
assert.equal(M.acceptOperation(storage, repost).operation.phase, 'published');
assert.equal(M.state(M.loadEvents(storage).events, other, repostTarget).reposted, true);
assert.throws(() => M.beginOperation(storage, other, repostTarget, 'repost'), /socialChanged/);

const reply = M.beginOperation(storage, other, target, 'reply', '# A reply\n\nA signed response.');
M.submitOperation(storage, reply, other);
const accepted = M.acceptOperation(storage, reply);
assert.equal(accepted.event.kind, 'reply');
assert.equal(accepted.event.record.replyTo, target);
assert.equal(accepted.event.record.authorBapId, other);
assert.equal(M.replies(M.loadEvents(storage).events, target).length, 2);

const unknown = M.beginOperation(storage, other, target, 'like');
M.submitOperation(storage, unknown, other);
M.queryOperation(storage, unknown, 'unknown');
assert.equal(M.loadOperations(other, storage).operations.find(op => op.id === unknown.id).phase, 'unknown');
assert.equal(M.queryOperation(storage, unknown, 'accepted').operation.phase, 'published');

const pending = M.beginOperation(storage, actor, target, 'like');
M.cancelOperation(storage, pending);
assert.equal(M.loadOperations(actor, storage).operations.find(op => op.id === pending.id).phase, 'cancelled');

const failedTarget = 'e5'.repeat(32);
const failed = M.beginOperation(storage, actor, failedTarget, 'like');
M.submitOperation(storage, failed, actor);
M.failOperation(storage, failed);
assert.equal(M.loadOperations(actor, storage).operations.find(op => op.id === failed.id).phase, 'failed');

const isolated = M.loadOperations(actor, storage);
assert.equal(isolated.operations.some(op => op.actor === other), false);
assert.equal(M.loadEvents(storage).events.some(event => event.actor === other), true);

M.reset(storage);
assert.equal(M.loadEvents(storage).events.length, 5);
assert.equal(M.loadOperations(actor, storage).operations.length, 0);
console.log('社交动作模型检查通过：点赞/取消点赞、转发去重、回复、未知查询、身份隔离与重置。');

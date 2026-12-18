const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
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
assert.equal(M.MAX_COMMENT_DEPTH, 3);
const seedReply = events.events.find(event => event.kind === 'reply');
assert.equal(seedReply.record.rootReply, undefined);
const normalizedSeed = M.normalizeReplyRecord(seedReply.record, target);
assert.equal(normalizedSeed.rootReply, true);
assert.equal(normalizedSeed.rootChildReply, false);
assert.equal(normalizedSeed.canReply, true);
assert.equal(normalizedSeed.replyTo, target);
assert.equal(normalizedSeed.contentTxId, target);
assert.equal(normalizedSeed.replyTxId, '0');
assert.equal(normalizedSeed.replyRootTxId, seedReply.txid);
assert.equal(normalizedSeed.replyRootChildTxId, null);
assert.equal(normalizedSeed.commentCount, 0);
assert.equal(M.canReply(normalizedSeed), true);
assert.equal(M.replyContext(events.events, target), null);
assert.equal(M.commentTree(events.events, target)[0].record.id, seedReply.record.id);
assert.equal(M.commentTree(events.events, target)[0].depth, 1);
assert.equal(M.commentCount(events.events, target), 1);
assert.equal(M.validRecord(seedReply.record, seedReply), true);

assert.throws(() => M.beginOperation(storage, actor, target, 'like'), /socialAlreadyLiked/);
assert.equal(M.loadOperations(actor, storage).operations.length, 0);
const pendingLikeTarget = 'b1'.repeat(32);
const pendingLike = M.beginOperation(storage, actor, pendingLikeTarget, 'like');
assert.throws(() => M.beginOperation(storage, actor, pendingLikeTarget, 'like'), /socialPending/);
M.cancelOperation(storage, pendingLike);
assert.throws(() => M.beginOperation(storage, actor, pendingLikeTarget, 'unlike'), /socialNotLiked/);

const second = 'd4'.repeat(32);
const unlike = M.beginOperation(storage, actor, second, 'unlike');
M.submitOperation(storage, unlike, actor);
assert.equal(M.acceptOperation(storage, unlike).operation.phase, 'published');
assert.equal(M.state(M.loadEvents(storage).events, actor, second).liked, false);
assert.throws(() => M.beginOperation(storage, actor, second, 'unlike'), /socialNotLiked/);

const recheckTarget = 'b2'.repeat(32);
M.saveEvent(storage, {id: 'recheck-like', actor, target: recheckTarget, kind: 'like', txid: 'b3'.repeat(32), publishedAt: '2026-09-16T12:00:00Z', signature: 'sample', indexed: true});
const recheckUnlike = M.beginOperation(storage, actor, recheckTarget, 'unlike');
M.saveEvent(storage, {id: 'recheck-unlike', actor, target: recheckTarget, kind: 'unlike', txid: 'b4'.repeat(32), publishedAt: '2026-09-16T12:01:00Z', signature: 'sample', indexed: true});
assert.throws(() => M.submitOperation(storage, recheckUnlike, actor), /socialNotLiked/);
assert.equal(M.loadOperations(actor, storage).operations.find(op => op.id === recheckUnlike.id).phase, 'authorize');
M.cancelOperation(storage, recheckUnlike);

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
assert.equal(reply.socialCommentDepth, 1);
assert.deepEqual({
  contentTxId: accepted.event.record.contentTxId,
  rootReply: accepted.event.record.rootReply,
  rootChildReply: accepted.event.record.rootChildReply,
  canReply: accepted.event.record.canReply,
  replyTxId: accepted.event.record.replyTxId,
  replyRootTxId: accepted.event.record.replyRootTxId,
  replyRootChildTxId: accepted.event.record.replyRootChildTxId,
  commentCount: accepted.event.record.commentCount
}, {
  contentTxId: target, rootReply: true, rootChildReply: false, canReply: true,
  replyTxId: '0', replyRootTxId: accepted.event.txid, replyRootChildTxId: null, commentCount: 0
});
assert.equal(M.replies(M.loadEvents(storage).events, target).length, 2);

const secondReply = M.beginOperation(storage, other, accepted.event.txid, 'reply', '# Second level\n\nReply to the root comment.');
M.submitOperation(storage, secondReply, other);
const acceptedSecond = M.acceptOperation(storage, secondReply);
assert.equal(secondReply.socialCommentDepth, 2);
assert.deepEqual({
  contentTxId: acceptedSecond.event.record.contentTxId,
  replyTo: acceptedSecond.event.record.replyTo,
  rootReply: acceptedSecond.event.record.rootReply,
  rootChildReply: acceptedSecond.event.record.rootChildReply,
  canReply: acceptedSecond.event.record.canReply,
  replyTxId: acceptedSecond.event.record.replyTxId,
  replyRootTxId: acceptedSecond.event.record.replyRootTxId,
  replyRootChildTxId: acceptedSecond.event.record.replyRootChildTxId
}, {
  contentTxId: accepted.event.txid, replyTo: accepted.event.txid,
  rootReply: false, rootChildReply: true, canReply: true,
  replyTxId: accepted.event.txid, replyRootTxId: accepted.event.txid, replyRootChildTxId: acceptedSecond.event.txid
});
assert.equal(M.canReply(acceptedSecond.event.record), true);

const thirdReply = M.beginOperation(storage, other, acceptedSecond.event.txid, 'reply', '# Third level\n\nReply to the second level.');
M.submitOperation(storage, thirdReply, other);
const acceptedThird = M.acceptOperation(storage, thirdReply);
assert.equal(thirdReply.socialCommentDepth, 3);
assert.deepEqual({
  contentTxId: acceptedThird.event.record.contentTxId,
  replyTo: acceptedThird.event.record.replyTo,
  rootReply: acceptedThird.event.record.rootReply,
  rootChildReply: acceptedThird.event.record.rootChildReply,
  canReply: acceptedThird.event.record.canReply,
  replyTxId: acceptedThird.event.record.replyTxId,
  replyRootTxId: acceptedThird.event.record.replyRootTxId,
  replyRootChildTxId: acceptedThird.event.record.replyRootChildTxId,
  commentCount: acceptedThird.event.record.commentCount
}, {
  contentTxId: acceptedSecond.event.txid, replyTo: acceptedSecond.event.txid,
  rootReply: false, rootChildReply: false, canReply: false,
  replyTxId: acceptedSecond.event.txid, replyRootTxId: accepted.event.txid,
  replyRootChildTxId: acceptedSecond.event.txid, commentCount: 0
});
assert.equal(M.canReply(acceptedThird.event.record), false);
assert.equal(M.replyContext(M.loadEvents(storage).events, acceptedThird.event.txid).depth, 3);

const flattenedReply = M.beginOperation(storage, other, acceptedThird.event.txid, 'reply', '# Flattened third level\n\nStill belongs to the second level.');
M.submitOperation(storage, flattenedReply, other);
const acceptedFlattened = M.acceptOperation(storage, flattenedReply);
assert.equal(flattenedReply.socialCommentDepth, 3);
assert.equal(acceptedFlattened.event.target, acceptedThird.event.txid);
assert.equal(acceptedFlattened.event.record.replyTo, acceptedThird.event.txid);
assert.equal(acceptedFlattened.event.record.contentTxId, acceptedThird.event.txid);
assert.equal(acceptedFlattened.event.record.replyTxId, acceptedSecond.event.txid);
assert.equal(acceptedFlattened.event.record.replyRootTxId, accepted.event.txid);
assert.equal(acceptedFlattened.event.record.replyRootChildTxId, acceptedSecond.event.txid);
assert.equal(acceptedFlattened.event.record.canReply, false);
const directThirdEvent = M.eventFor(flattenedReply, false);
assert.equal(directThirdEvent.record.replyTxId, acceptedSecond.event.txid);
assert.equal(directThirdEvent.record.replyRootChildTxId, acceptedSecond.event.txid);

const commentedEvents = M.loadEvents(storage).events;
const tree = M.commentTree(commentedEvents, target);
const rootNode = tree.find(node => node.event.txid === accepted.event.txid);
assert.equal(tree.length, 2);
assert.equal(rootNode.depth, 1);
assert.equal(rootNode.children.length, 1);
assert.equal(rootNode.commentCount, 3);
const secondNode = rootNode.children[0];
assert.equal(secondNode.depth, 2);
assert.equal(secondNode.commentCount, 2);
assert.equal(secondNode.children.length, 2);
assert.deepEqual(secondNode.children.map(node => node.depth), [3, 3]);
assert.equal(secondNode.children.every(node => node.children.length === 0 && node.commentCount === 0), true);
assert.deepEqual(Object.keys(rootNode).sort(), ['children', 'commentCount', 'depth', 'event', 'record']);
assert.equal(M.replyContext(commentedEvents, accepted.event.txid).commentCount, 3);
assert.equal(M.replyContext(commentedEvents, acceptedSecond.event.txid).commentCount, 2);
assert.equal(M.replyContext(commentedEvents, acceptedThird.event.txid).commentCount, 0);
assert.equal(M.commentCount(commentedEvents, target), 5);
assert.equal(M.commentCount(commentedEvents, accepted.event.txid), 3);
assert.equal(M.commentCount(commentedEvents, acceptedSecond.event.txid), 2);
assert.equal(M.commentCount(commentedEvents, acceptedThird.event.txid), 0);
assert.equal(M.commentCount(commentedEvents, 'ff'.repeat(32)), 0);
assert.equal(M.counts(commentedEvents, target).replyCount, 5);
assert.equal(M.state(commentedEvents, actor, target).replyCount, 5);
assert.equal(M.replies(commentedEvents, target).length, 2);
assert.equal(M.commentTree({events: commentedEvents}, target).length, 2);
const assertDepthLimit = node => {
  assert.ok(node.depth >= 1 && node.depth <= M.MAX_COMMENT_DEPTH);
  node.children.forEach(assertDepthLimit);
};
tree.forEach(assertDepthLimit);

M.saveEvent(storage, accepted.event);
assert.equal(M.acceptOperation(storage, reply).operation.phase, 'published');
assert.equal(M.loadEvents(storage).events.filter(event => event.id === reply.id).length, 1);
assert.throws(() => M.saveEvent(storage, {...accepted.event, id: 'conflicting-id'}), /socialConflict/);
assert.throws(() => M.saveEvent(storage, {...accepted.event, record: {...accepted.event.record, content: 'Changed'}}), /socialConflict/);

const unknownTarget = 'b5'.repeat(32);
const unknown = M.beginOperation(storage, other, unknownTarget, 'like');
M.submitOperation(storage, unknown, other);
M.queryOperation(storage, unknown, 'unknown');
assert.equal(M.loadOperations(other, storage).operations.find(op => op.id === unknown.id).phase, 'unknown');
assert.equal(M.queryOperation(storage, unknown, 'accepted').operation.phase, 'published');

const indexingTarget = 'b6'.repeat(32);
const indexing = M.beginOperation(storage, other, indexingTarget, 'like');
M.submitOperation(storage, indexing, other);
const delayed = M.acceptOperation(storage, indexing, false);
assert.equal(delayed.operation.phase, 'indexing');
assert.equal(delayed.event.indexed, false);
const stillIndexing = M.queryOperation(storage, indexing, 'unknown');
assert.equal(stillIndexing.operation.phase, 'indexing');
assert.equal(stillIndexing.event.indexed, false);
assert.equal(M.loadEvents(storage).events.find(event => event.id === indexing.id).indexed, false);
const notReceivedWhileIndexing = M.queryOperation(storage, indexing, 'not-received');
assert.equal(notReceivedWhileIndexing.operation.phase, 'indexing');
assert.equal(notReceivedWhileIndexing.event.indexed, false);
assert.equal(M.loadOperations(other, storage).operations.find(op => op.id === indexing.id).phase, 'indexing');
assert.equal(M.loadEvents(storage).events.find(event => event.id === indexing.id).indexed, false);
const indexed = M.queryOperation(storage, indexing, 'accepted');
assert.equal(indexed.operation.phase, 'published');
assert.equal(indexed.event.indexed, true);
assert.equal(M.queryOperation(storage, indexing, 'unknown').operation.phase, 'published');
assert.equal(M.queryOperation(storage, indexing, 'not-received').operation.phase, 'published');
assert.equal(M.loadEvents(storage).events.filter(event => event.id === indexing.id).length, 1);

const notReceivedTarget = 'b7'.repeat(32);
const notReceived = M.beginOperation(storage, other, notReceivedTarget, 'like');
M.submitOperation(storage, notReceived, other);
const notReceivedResult = M.queryOperation(storage, notReceived, 'not-received');
assert.equal(notReceivedResult.operation.phase, 'not-received');
assert.equal(notReceivedResult.event, null);
assert.equal(M.loadEvents(storage).events.some(event => event.id === notReceived.id), false);

const pendingTarget = 'b9'.repeat(32);
const pending = M.beginOperation(storage, actor, pendingTarget, 'like');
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

const legacyStorage = memoryStorage();
legacyStorage.setItem(M.eventKey, JSON.stringify({version: 1, events: [seedReply]}));
assert.equal(M.loadEvents(legacyStorage).readFailure, false);
assert.equal(M.loadEvents(legacyStorage).events[0].record.rootReply, undefined);
assert.equal(M.commentTree(M.loadEvents(legacyStorage).events, target)[0].record.rootReply, true);
assert.equal(M.replyContext(M.loadEvents(legacyStorage).events, seedReply.txid).record.rootReply, true);
assert.equal(M.counts(M.loadEvents(legacyStorage).events, target).replyCount, 1);
M.saveEvent(legacyStorage, seedReply);
const legacyOperation = {id: 'legacy-social-reply', actor: other, target, kind: 'reply', phase: 'submitting', txid: 'ab'.repeat(32), content: '# Legacy operation\n\nNo depth metadata.'};
legacyStorage.setItem(M.operationKey(other), JSON.stringify([legacyOperation]));
assert.equal(M.loadOperations(other, legacyStorage).operations.length, 1);
const migrated = M.acceptOperation(legacyStorage, legacyOperation);
assert.equal(migrated.event.record.rootReply, true);
assert.equal(migrated.event.record.replyTxId, '0');
assert.equal(migrated.event.record.replyRootTxId, legacyOperation.txid);
assert.equal(migrated.event.record.canReply, true);
assert.equal(M.commentCount(M.loadEvents(legacyStorage).events, target), 2);

const invalidFields = [
  ['contentTxId', 1], ['rootReply', 'true'], ['rootChildReply', 1], ['canReply', 'yes'],
  ['replyTxId', 1], ['replyRootTxId', 'bad'], ['replyRootChildTxId', '0'],
  ['commentCount', -1], ['commentCount', 1.5]
];
for (const [field, value] of invalidFields) {
  const invalidRecord = {...seedReply.record, [field]: value};
  assert.equal(M.validRecord(invalidRecord, seedReply), false, field);
  legacyStorage.setItem(M.eventKey, JSON.stringify({version: 1, events: [{...seedReply, record: invalidRecord}]}));
  assert.throws(() => M.loadEvents(legacyStorage), /socialStorage/, field);
}
assert.equal(M.validRecord(null, seedReply), false);
assert.equal(M.validRecord(seedReply.record, null), false);

function syntheticReply(id, txid, replyTo, publishedAt, fields = {}, indexed = true) {
  const record = {id: 'record-' + id, txid, authorBapId: actor, content: '# Synthetic\n\nDefensive tree data.', publishedAt, replyTo, ...fields};
  return {id, kind: 'reply', actor, target: replyTo, txid, publishedAt, record, signature: 'sample', indexed};
}
const syntheticTarget = 'f1'.repeat(32);
const syntheticRoot = 'a1'.repeat(32);
const syntheticSecond = 'a2'.repeat(32);
const syntheticThird = 'a3'.repeat(32);
const syntheticRootEvent = syntheticReply('synthetic-root', syntheticRoot, syntheticTarget, '2026-09-16T01:00:00Z');
const syntheticSecondEvent = syntheticReply('synthetic-second', syntheticSecond, syntheticRoot, '2026-09-16T02:00:00Z', {
  rootReply: false, rootChildReply: true, canReply: true, replyTxId: syntheticRoot,
  replyRootTxId: syntheticRoot, replyRootChildTxId: syntheticSecond, commentCount: 99
});
const syntheticThirdEvent = syntheticReply('synthetic-third', syntheticThird, syntheticSecond, '2026-09-16T03:00:00Z', {
  rootReply: false, rootChildReply: false, canReply: false, replyTxId: syntheticSecond,
  replyRootTxId: syntheticRoot, replyRootChildTxId: syntheticSecond, commentCount: 99
});
const syntheticFlattened = syntheticReply('synthetic-flattened', 'a4'.repeat(32), syntheticThird, '2026-09-16T04:00:00Z', {
  rootReply: false, rootChildReply: false, canReply: false, replyTxId: syntheticSecond,
  replyRootTxId: syntheticRoot, replyRootChildTxId: syntheticSecond
});
const damagedThird = syntheticReply('synthetic-damaged-third', 'a5'.repeat(32), syntheticThird, '2026-09-16T05:00:00Z', {
  rootReply: false, rootChildReply: false, canReply: false, replyTxId: syntheticThird,
  replyRootTxId: syntheticRoot, replyRootChildTxId: null
});
const syntheticEvents = [
  syntheticRootEvent,
  syntheticReply('synthetic-later-root', 'a6'.repeat(32), syntheticTarget, '2026-09-16T06:00:00Z'),
  syntheticSecondEvent, syntheticThirdEvent, syntheticFlattened, damagedThird,
  syntheticReply('synthetic-orphan', 'a7'.repeat(32), syntheticRoot, '2026-09-16T07:00:00Z', {
    rootReply: false, rootChildReply: true, replyTxId: syntheticRoot, replyRootTxId: 'ff'.repeat(32), replyRootChildTxId: 'a7'.repeat(32)
  }),
  syntheticReply('synthetic-cycle', 'a8'.repeat(32), 'a8'.repeat(32), '2026-09-16T08:00:00Z', {
    rootReply: false, rootChildReply: false, replyTxId: 'a8'.repeat(32), replyRootTxId: syntheticRoot, replyRootChildTxId: 'a8'.repeat(32)
  }),
  syntheticReply('synthetic-inactive', 'a9'.repeat(32), syntheticSecond, '2026-09-16T09:00:00Z', {
    rootReply: false, rootChildReply: false, replyTxId: syntheticSecond, replyRootTxId: syntheticRoot, replyRootChildTxId: syntheticSecond
  }, false),
  syntheticReply('synthetic-malformed', 'aa'.repeat(32), syntheticSecond, '2026-09-16T10:00:00Z', {contentTxId: 7}),
  {...syntheticRootEvent, id: 'synthetic-duplicate', record: {...syntheticRootEvent.record, content: 'Duplicate'}}
];
const syntheticTree = M.commentTree(syntheticEvents, syntheticTarget);
assert.deepEqual(syntheticTree.map(node => node.event.txid), [syntheticRoot, 'a6'.repeat(32)]);
syntheticTree.forEach(assertDepthLimit);
const syntheticRootNode = syntheticTree[0];
assert.equal(syntheticRootNode.commentCount, 4);
assert.equal(syntheticRootNode.children.length, 1);
assert.equal(syntheticRootNode.children[0].commentCount, 3);
assert.equal(syntheticRootNode.children[0].children.length, 3);
assert.equal(syntheticRootNode.children[0].record.commentCount, 99);
assert.equal(M.commentCount(syntheticEvents, syntheticTarget), 6);
assert.equal(M.commentCount(syntheticEvents, syntheticRoot), 4);
assert.equal(M.commentCount(syntheticEvents, syntheticSecond), 3);
assert.equal(M.replyContext(syntheticEvents, 'a8'.repeat(32)), null);
assert.equal(M.commentTree(null, syntheticTarget).length, 0);
assert.equal(M.commentTree([null, {}, {kind: 'reply'}], syntheticTarget).length, 0);

function socialComponentRuntime() {
  const slots = [];
  let cursor = 0;
  const React = {
    createElement: (type, props, ...children) => ({type, props: {...props, children}}),
    useState(initial) {
      const index = cursor++;
      if (!slots[index]) slots[index] = {value: typeof initial === 'function' ? initial() : initial};
      return [slots[index].value, next => { slots[index].value = typeof next === 'function' ? next(slots[index].value) : next; }];
    },
    useRef(initial) {
      const index = cursor++;
      if (!slots[index]) slots[index] = {current: initial};
      return slots[index];
    },
    useEffect() { cursor++; }
  };
  const context = {
    React,
    window: {},
    OwnwordSocialModel: M,
    OwnwordContentModel: require('./content-model.js'),
    Button: 'Button', Field: 'Field', Modal: 'Modal', Identifier: 'Identifier', MarkdownBody: 'MarkdownBody', CommentList: 'CommentList', UiIcon: 'UiIcon',
    document: {activeElement: null},
    localStorage: storage,
    sessionStorage: {getItem: () => null, setItem: () => {}, removeItem: () => {}},
    requestAnimationFrame: callback => callback(),
    setTimeout,
    clearTimeout
  };
  const Babel = require('./vendor/babel.min.js');
  const source = fs.readFileSync(path.join(__dirname, 'social-actions.jsx'), 'utf8');
  const code = Babel.transform(source, {presets: ['react'], filename: 'social-actions.jsx'}).code;
  vm.runInNewContext(code, context, {filename: 'social-actions.jsx'});
  return {components: context.window, render(Component, props) { cursor = 0; return Component(props); }};
}

function findElements(node, predicate, found = []) {
  if (Array.isArray(node)) {
    for (const child of node) findElements(child, predicate, found);
    return found;
  }
  if (!node || typeof node !== 'object' || !node.props) return found;
  if (predicate(node)) found.push(node);
  findElements(node.props.children, predicate, found);
  return found;
}

const composerTarget = 'b8'.repeat(32);
const componentProps = {
  record: {txid: composerTarget, title: 'Composer target', content: '# Composer target'},
  h: key => key, t: key => key, locale: 'en',
  identity: {bapId: actor, profile: {name: 'Actor'}},
  connected: true,
  social: {
    data: {events: M.loadEvents(storage).events, readFailure: false},
    journal: {operations: [], readFailure: false},
    storage: () => storage,
    reload: () => {},
    notify: () => {}
  },
  settings: {},
  setSettings: () => {},
  failCopy: () => {},
  onAccountEvent: () => {}
};
const runtime = socialComponentRuntime();
let componentTree = runtime.render(runtime.components.SocialActionBar, componentProps);
assert.deepEqual(findElements(componentTree, node => node.props['data-social-action']).map(node => node.props['data-social-action']), ['like', 'reply', 'repost']);
findElements(componentTree, node => node.props['data-social-action'] === 'reply')[0].props.onClick({});
componentTree = runtime.render(runtime.components.SocialActionBar, componentProps);
let composer = findElements(componentTree, node => node.type === runtime.components.ReplyComposer)[0];
assert.ok(composer);
assert.equal(composer.props.value, '');
const replyDraft = '# Kept draft\n\nRestore this after Review.';
composer.props.onChange(replyDraft);
componentTree = runtime.render(runtime.components.SocialActionBar, componentProps);
composer = findElements(componentTree, node => node.type === runtime.components.ReplyComposer)[0];
composer.props.onReview(replyDraft);
componentTree = runtime.render(runtime.components.SocialActionBar, componentProps);
assert.equal(findElements(componentTree, node => node.type === runtime.components.ReplyComposer).length, 0);
const reviewDialog = findElements(componentTree, node => node.type === runtime.components.SocialOperationDialog)[0];
assert.equal(reviewDialog.props.operation.kind, 'reply');
assert.equal(reviewDialog.props.operation.content, replyDraft);
reviewDialog.props.onCancel();
componentTree = runtime.render(runtime.components.SocialActionBar, componentProps);
composer = findElements(componentTree, node => node.type === runtime.components.ReplyComposer)[0];
assert.ok(composer);
assert.equal(composer.props.value, replyDraft);

const replyOnlyRuntime = socialComponentRuntime();
const replyOnlyTree = replyOnlyRuntime.render(replyOnlyRuntime.components.SocialActionBar, {...componentProps, replyOnly: true});
assert.deepEqual(findElements(replyOnlyTree, node => node.props['data-social-action']).map(node => node.props['data-social-action']), ['reply']);

console.log('社交动作模型与组件检查通过：点赞/取消点赞去重与提交复核、查询相位、回复草稿恢复、replyOnly、三层评论树、三级只读与展平、旧数据迁移、计数、未知状态、损坏数据防御与重置。');

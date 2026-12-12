# v1.0.0-r5 review 修复浏览器回归

- 日期：2026-12-12（Asia/Shanghai）
- 预览：<http://127.0.0.1:4311/>
- 浏览器：Chrome `/home/haodev/.cache/puppeteer/chrome/linux-local/chrome-linux64/chrome`，agent-browser 0.39.1
- 独立 session：`review-fixes-20261212-r5`
- `XDG_RUNTIME_DIR=/home/haodev/ownword/.cache/agent-browser`
- 范围：只读业务回归；仅在本目录保存截图、日志、夹具与报告。未提交。

## 结论

13 项中 **10 项通过，3 项失败**。失败为：

1. **#2 编辑器 Insert media 预览失败**：图片节点存在，但 `src` 被剥离，`naturalWidth=0`。
2. **#3 私有阅读页图片失败**：文章阅读页有 `img` 节点，但同样 `src=null`、`naturalWidth=0`，截图显示破图。
3. **#13 axe 未全绿**：390/320 均无横向溢出；Media 区域存在 `heading-order`（moderate / best-practice）违规，Media 深链外壳还存在 `page-has-heading-one`。

未发现其它失败。MP3/M4A 使用明确标注的 MIME 夹具验证“上传与公开 reader 不再 unsupported”；不声称验证真实 MP3/M4A 编解码播放。

## 方法与环境限制

- 真实点击、填写、选择、发布、签名授权、查询、筛选、导航均通过 agent-browser 完成。
- 当前沙箱中 `agent-browser upload` 会把本机文件传成 **0 字节**，并在随后导致 daemon 退出。最小复现见 `09-upload.log` 与 `upload-probe.html` 相关诊断。因此上传改用页面内 `DataTransfer` + 真实 `input/change` 事件，文件字节从同源 fixtures 读取；这仍走应用真实 FileTrigger/上传/IndexedDB 流程。
- 图片与视频使用真实 fixtures：`fixtures/homepage/painted-hand.jpg`、`fixtures/homepage/flower.mp4`；WAV 使用真实 `fixtures/homepage/four-notes.wav`。
- MP3/M4A 为明确标注的 MIME 夹具：`mime-fixture-review-tone.mp3` 与 `mime-fixture-review-tone.m4a`，二者均为既有 `review-tone.m4a` 的 WAV 字节，仅声明 `audio/mpeg` / `audio/m4a`。哈希见 `mime-fixtures.sha256`。
- 测试期间观察到并发工作区样式变更（`content.css` 22:34、`vendor/styles.css` 22:38）；不是本 agent 修改。业务源文件未由本 agent 改动。

## 逐项结果

| # | 项目 | 结果 | 实际验证与证据 |
|---|---|---|---|
| 1 | Media 上传后标签数量立即更新 | **PASS** | Media 0 → 上传图片立即 Media 1；再加入 MP3/M4A/WAV 后 Media 4；加入 MP4 后 Media 5。`15-image-only-upload.json`、`17-audio-upload-results.json`、`48-video-upload.json` |
| 2 | 发布图片后编辑器 Insert media 预览 `naturalWidth>0` | **FAIL** | 图片发布后经 Media → Insert media 选入草稿；编辑器 Preview 中 `img` 为 `src=null, naturalWidth=0, naturalHeight=0`。`36-editor-insert-preview.json`、`37-editor-insert-preview.png`、`39-editor-preview-after-reload.json` |
| 3 | 私有阅读页出现 img | **FAIL（功能判定）** | 文章发布后 Read 私有阅读页存在 `img` 节点，但 `src=null, naturalWidth=0`，截图破图。若仅断言 DOM 节点存在则为通过，但图片未实际显示。`42-private-reader-image.json`、`43-private-reader-image.png` |
| 4 | `/media/:id` 深链打开详情 | **PASS** | 无其它内容工作区时，直接打开 `#/media/media-19d7…`，连接钱包后自动打开详情，标题、Tags、状态正确，无 workspace lock。`119-media-deeplink-clean.json`、`120-media-deeplink-clean.png` |
| 5 | Media Tags 编辑/保存/发布/公开详情/标签结果 | **PASS** | 添加 `MediaReview`、`Visual`，保存成功；发布后公开详情显示两标签；点击 `#MediaReview` 显示 `1 public items with this tag` 与公开媒体卡片。`24-media-tags-saved.json`、`31-media-public-detail.json`、`33-media-tag-results.json` |
| 6 | Published 标签筛选 | **PASS** | Published → Filter published content by tag → `#TagOnlyAuto`，结果从 3 条收窄为 1 条。`46-published-tag-filter.json`、`47-published-tag-filter.png` |
| 7 | Tags-only 自动保存 | **PASS** | 草稿正文不变，仅添加 `TagOnlyAuto`；localStorage 中该草稿 tags 更新，UI 显示 Saved in this browser。`40-tags-only-autosave.json` |
| 8 | 本地标题不成为公开标题；公开页显示类型 + 短 TxID | **PASS** | 本地 `LOCAL-ONLY Media Review Title` 与 note 不出现在公开页；公开标题分别为 `Image · eda3668c…f4c1f50`、`Audio · edaafab5…7d2c5a5`、`Audio · edab918f…4f1b394`、`Video · eda6775b…32f302b`。`31-media-public-detail.json`、`52-mp3-public-reader.json`、`55-m4a-public-reader.json`、`58-video-public-reader.json` |
| 9 | pending publication 时删除禁用 | **PASS** | MP3 发布进入 review 后关闭发布弹窗，详情 Delete 禁用并显示 “Media with a pending publication cannot be deleted.”；操作 phase=`review`。`49-media-pending-operation.json`、`50-pending-delete-disabled.json` |
| 10 | MP3/M4A 上传与公开 reader 不再 unsupported | **PASS（MIME 夹具）** | 两种 MIME 均上传成功；公开 reader 出现带 `src` 的 `<audio controls>`，无 “This media format is not supported.”。`16-audio-event-injection.json`、`52-mp3-public-reader.json`、`55-m4a-public-reader.json` |
| 11 | 社交 duplicate Like / indexing unknown / Reply Review Cancel | **PASS** | 真实 Like 后 UI 变为 Unlike；重复 `beginOperation(...,'like')` 抛 `socialAlreadyLiked`，操作数不增、事件仍 1。delayed indexing 下查询 unknown 后 phase 仍 `indexing`、`indexed=false`。Reply Review Cancel 后草稿完整恢复且未产生 reply 事件。`66-like-published.json`、`72-social-indexing-unknown-query.json`、`76-reply-cancel-restores-draft.json`、`82-duplicate-like-guard.json` |
| 12 | 回复者主页回复卡片标题显示 Reply | **PASS** | 发布回复后进入 Maya Chen 公开主页，回复卡片 `h3` 为 `Reply`，内容与目标正确。`80-responder-reply-card.json`、`81-responder-reply-card.png` |
| 13 | 390/320 无横向溢出，相关区域 axe | **FAIL（axe 部分）** | 溢出全部通过；Media scoped axe 在 390/320 均报 `heading-order`，目标为 `.media-card-title` 的 `h3`。Editor、Reader、Profile、Tag results 的整页 axe 均为 0 violations；Profile/Reader 有 `aria-prohibited-attr` incomplete。`107-axe-summary.txt`、`111-media-region-390-axe.json`、`112-media-region-320-axe.json`、`118-tag-results-axe-summary.txt` |

## 失败复现

### F-01 / F-02：编辑器与私有阅读页的 blob 图片被 sanitize 掉

1. 连接钱包，进入 Media，上传真实 JPEG 并发布。
2. Media → Insert media → 选择已发布图片，生成 Markdown：`![Image · …](https://media.ownword.example/<txid>)`。
3. 编辑器切到 Preview。
4. 预期：图片 `naturalWidth>0`。
5. 实际：`<img alt="Image · …">`，无 `src`，`naturalWidth=0`。
6. 将该草稿发布并点 Read。
7. 预期：私有阅读页显示图片。
8. 实际：同样无 `src`、`naturalWidth=0`，显示破图。

根因证据：浏览器直接执行 `OwnwordEditorTools.renderMarkdown('![x](blob:http://127.0.0.1:4311/test)',{media:true})` 返回 `<p data-line="1"><img alt="x"></p>`。`content-editor.jsx:32-33` 先把媒体 URL 替换为 blob URL，随后 `markdown-tools.mjs:44` 使用默认 `rehypeSanitize`，blob 协议不在允许列表中，`src` 被删除。

### F-03：Media 区域 axe heading-order

1. 390×844 或 320×800 打开 My content → Media。
2. 运行 `agent-browser a11y --selector '.media-library' --json`。
3. 实际：1 个 `heading-order` violation（moderate，best-practice），节点为 `li[data-media-status="published"]:nth-child(1) > .media-card-open > .media-card-body > h3`。
4. 深链 `#/media/:id` 外壳整页扫描另有 `page-has-heading-one`；常规 Media tab 整页扫描为 `heading-order`。

## 响应式与 axe 明细

| 区域 | 390 overflow | 320 overflow | 390 axe | 320 axe |
|---|---:|---:|---|---|
| Responder profile | PASS (390) | PASS (320) | 0 violations；1 incomplete | 0 violations；1 incomplete |
| Media library | PASS (390) | PASS (320) | scoped 1 heading-order；整页 1 heading-order | scoped 1 heading-order；整页 1 heading-order |
| Editor | PASS (390) | PASS (320) | 0 violations | 0 violations |
| Public audio reader | PASS (390) | PASS (320) | 0 violations；1 incomplete | 0 violations；1 incomplete |
| Tag results | PASS (390) | PASS (320) | 0 violations | 0 violations |

## 证据索引

- 上传与 Media：`08-media-before-upload.json` 至 `19-media-library-four.png`
- Media Tags / 发布 / 公开详情：`23-media-tags-edited.json` 至 `34-media-tag-results.png`
- 编辑器图片失败：`36-editor-insert-preview.json`、`37-editor-insert-preview.png`
- Tags-only：`40-tags-only-autosave.json`
- 私有阅读器图片失败：`42-private-reader-image.json`、`43-private-reader-image.png`
- Published 筛选：`46-published-tag-filter.json`
- pending 删除保护：`50-pending-delete-disabled.json`
- MP3/M4A/Video 公开 reader：`52-`、`55-`、`58-` JSON 与对应 PNG
- Media 深链：`119-media-deeplink-clean.json`、`120-media-deeplink-clean.png`
- 社交：`66-`、`72-`、`76-`、`78-`、`80-`、`82-`
- 响应式与 axe：`83-` 至 `118-`

# v1.0.0-r5 review 修复复测

- 日期：2026-12-12（Asia/Shanghai）
- 预览：<http://127.0.0.1:4311/>
- 独立 session：`review-fixes-20261212-r5-retest`
- 仅复测修复项；未修改业务文件、未提交。

## 结论

**全部通过。** 编辑器 Insert media 预览与私有阅读页图片均实际显示，`naturalWidth=298`；Media scoped axe 在 390/320 均为 0 violations；Media 深链外壳整页 axe 在 390/320 也均为 0 violations。

## 复测明细

### 1. 编辑器 Insert media 预览：PASS

真实流程：上传并发布 `fixtures/homepage/painted-hand.jpg` → Media → Insert media → 选择已发布图片 → 编辑器 Preview。

```json
{
  "src": "blob:http://127.0.0.1:4311/07b9e884-cbda-4246-916a-a5b0d1469c6a",
  "naturalWidth": 298,
  "naturalHeight": 332,
  "complete": true,
  "pass": true
}
```

证据：[retest-08-editor-preview.json](<retest-08-editor-preview.json>)、[retest-09-editor-preview.png](<retest-09-editor-preview.png>)

### 2. 私有阅读页图片显示：PASS

真实流程：将含媒体引用的草稿发布 → 发布完成页 Read → 私有阅读页。

```json
{
  "src": "blob:http://127.0.0.1:4311/07b9e884-cbda-4246-916a-a5b0d1469c6a",
  "naturalWidth": 298,
  "naturalHeight": 332,
  "complete": true,
  "pass": true
}
```

截图已确认图片实际可见，不再破图。

证据：[retest-10-private-reader.json](<retest-10-private-reader.json>)、[retest-11-private-reader.png](<retest-11-private-reader.png>)

### 3. Media scoped axe：PASS

| 宽度 | Scoped `.media-library` | Media tab 整页 |
|---|---|---|
| 390×844 | 0 violations | 0 violations |
| 320×800 | 0 violations | 0 violations |

证据：[retest-12-media-region-390-axe.json](<retest-12-media-region-390-axe.json>)、[retest-14-media-region-320-axe.json](<retest-14-media-region-320-axe.json>)、[retest-16-media-axe-summary.txt](<retest-16-media-axe-summary.txt>)

### 4. Media 深链外壳整页 axe：PASS

直接打开 `#/media/media-dbc2cb01-fb8e-4144-95b5-289f911459ac`，确认详情自动打开；关闭详情后扫描 standalone MediaLibrary 外壳。

标题结构现在为：

```text
H1.sr-only: Media library
H2.sr-only: Media library
H3: painted-hand.jpg
```

| 宽度 | 深链外壳整页 axe |
|---|---|
| 390×844 | 0 violations |
| 320×800 | 0 violations |

证据：[retest-18-media-deeplink.json](<retest-18-media-deeplink.json>)、[retest-19-media-deeplink-390-axe.json](<retest-19-media-deeplink-390-axe.json>)、[retest-20-media-deeplink-320-axe.json](<retest-20-media-deeplink-320-axe.json>)、[retest-21-media-deeplink-axe-summary.txt](<retest-21-media-deeplink-axe-summary.txt>)、[retest-22-media-deeplink-390.png](<retest-22-media-deeplink-390.png>)

## 备注

沿用前次沙箱限制下的上传方式：从同源 fixture 读取真实 JPEG 字节，通过 `DataTransfer` 触发真实 `input/change` 事件。未使用 `agent-browser upload`，因为该命令在当前沙箱会传成 0 字节。

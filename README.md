# 开讲 · Teaching Studio

一个高中英语教资面试练习小网页。选课型、随机抽题、读材料，开始自己的十分钟课堂。

原生 HTML / CSS / JavaScript，无构建、无后端、无账号、无外部字体或 CDN。双击 `index.html` 即可使用，也能部署在 GitHub Pages 项目子路径。

## 功能

- 按年份、课型筛选，不重复随机抽题；抽完后手动重置当前范围。
- 每张题卡包含题目、文章/图片和原题教学要求，不包含翻译、参考教案或逐字稿。
- 保留 Word 材料中的划线、加粗和嵌入图片；PDF 显示裁切后的原题图，保留图表和划线。
- 备课 / 试讲 / 复盘计时，默认 20 / 10 / 5 分钟，可调整、暂停、重置。时长是练习预设。
- 收藏、逐题笔记、完成记录、题库搜索。
- JSON 题库导入导出，练习进度备份与恢复。
- 电脑和手机响应式布局。无统计服务、无文件上传接口。

## 直接使用

解压完整的“个人练习版”，然后双击 `index.html`。该版本自动加载同目录的 `local-bank.js`。

公开代码包仅含三道明确标注的原创演示题，不是历史真题。点击右上角题库按钮，选择个人题库 JSON 即可练习。导入题库仅在当前页面生效，刷新后需要重新导入；个人版的 `local-bank.js` 则会在每次打开时自动加载。

收藏、抽题记录、笔记和完成记录存储在当前浏览器的 localStorage。更换浏览器、网页地址或清除浏览器数据后，不会自动同步。可在“练习记录”导出备份，再从题库管理窗口恢复。恢复会替换当前进度。私密浏览或禁用本地存储时请及时导出备份。

## GitHub Pages 发布

1. 新建自己的 GitHub 仓库，建议命名为 `teaching-studio`，默认分支使用 `main`。
2. 解压“GitHub 开源版”，将里面的文件放在仓库根目录，包含 `.github/workflows/pages.yml`。
3. 在仓库 **Settings → Pages** 中将发布来源设为 **GitHub Actions**。
4. 推送到 `main`，等待 `Publish Teaching Studio` 工作流成功。部署地址会显示在工作流及 Pages 页面中。

工作流只发布 `index.html`、`style.css`、`app.js`、`demo-bank.js` 和 `.nojekyll`，不会将本地题库发布到站点。

发布流程参考 [GitHub Pages 官方工作流说明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。代码包已配置工作流；尚未替你创建仓库或执行线上部署。

也可以使用 Pages 的分支发布方式，选择 `main` 的根目录；此时请仅上传开源版文件。`.gitignore` 对网页手动上传不生效。

开源代码采用 MIT。第三方题库和课文的权利归原作者或权利人所有，不包含在代码许可证中。`private/` 和 `local-bank.js` 默认被 Git 忽略；不要把个人练习版整包上传公开仓库。

## 生成自己的本地题库

网页运行本身不依赖 Python。重新提取资料时，需要 Python 3.10+、Pillow，以及 PATH 中的 Poppler `pdftotext` / `pdftoppm`。

```powershell
python -m pip install Pillow
python tools/build_bank.py '你的真题资料目录'
```

输出：

- `local-bank.js`：自动加载的个人题库；
- `private/bank.json`：可在公开网页中本地导入的题库；
- `private/extraction-report.json`：每份来源的提取数量和未收录原因；
- `private/cache/`：中间页面和坐标数据。

工具针对本项目提供的资料结构：`题目 → 内容 → 基本要求`；2025 下半年优先采用纯题本，跳过同批重复逐字稿 PDF。2026 Word 在“翻译/逐字稿”之前截断。它不是通用 OCR，不会识别纯扫描 PDF 中的文字，也不能保证自动适配所有新版文档。导入后请对新格式抽查原题。

旧合集以 `2017–2023` 整体标记，不推断每道题的具体年份。同一场次中，材料和要求相同的题目合并；不同年份保留。题库中的检索文字来自提取结果，PDF 原图是核对依据。

## JSON 题库格式

```json
[
  {
    "id": "my-reading-001",
    "title": "阅读教学 · 自拟标题",
    "type": "阅读",
    "year": "2026 上半年",
    "source": "资料名称或原创材料",
    "article": "完整文章内容",
    "requirements": "原题基本要求",
    "blocks": [],
    "images": []
  }
]
```

`id` 必须唯一。`images` 支持 PNG/JPEG/WebP/GIF 的 base64 data URI；填入图片时，网页显示原题图。Word 富文本可用 `blocks: [[{"text":"word","underline":true,"bold":true}]]`，每个内层数组是一段；图片使用 `{"image":"data:image/png;base64,..."}`。不会执行题库中的 HTML 或脚本，也不会加载远程图片。

## 检查

```powershell
node --check app.js
python tools/check_bank.py
python tools/package_release.py
```

`check_bank.py` 检查个人题库字段、重复 ID、材料与要求，以及逐字稿边界；`package_release.py` 在上级目录生成两个独立 ZIP，公开版使用明确的文件白名单。

# Auditory Entity Tracks

[中文项目主页](https://auditoryentitytracks.github.io/AET.github.io/) · [English project page](https://auditoryentitytracks.github.io/AET.github.io/en.html) · [论文 PDF](https://auditoryentitytracks.github.io/AET.github.io/assets/auditory-entity-tracks.pdf)

本目录是论文的双语 GitHub Pages 主页。用浏览器打开 [index.html](index.html) 阅读中文页，或打开 [en.html](en.html) 阅读英文页。网页、字体、插图、示例音频、论文 PDF 和 BibTeX 均随项目提供。

## 发布到 GitHub Pages

1. 解压发布包，将其中的 `index.html`、`en.html`、`style.css`、`interactions.js`、`.nojekyll` 和整个 `assets/` 目录放入目标仓库。例如，可提交到 `main` 分支的根目录。若仓库已有其他主页，可将这些文件放在该分支的 `docs/` 目录中。
2. 在仓库的 **Settings → Pages** 中，将 **Source** 设为 **Deploy from a branch**。选择包含页面的分支，并选择与上一步一致的 **/(root)** 或 **/docs**，然后点击 **Save**。
3. 在 Pages 设置页面查看部署状态和发布地址。中文页是默认入口，英文页可通过页首的 **English** 进入。

所有站内资源均使用相对路径，可在仓库子路径下运行。[GitHub Pages 官方发布说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 更新内容

- 中英文正文和结果表分别在 `index.html` 和 `en.html` 中。两页共用 `style.css` 与 `interactions.js`。
- 论文原文为 `assets/auditory-entity-tracks.pdf`。引用采用手稿条目。更新引用时，同时修改两个页面的 BibTeX 区块和 `assets/auditory-entity-tracks.bib`。
- 配对诊断图和架构图取自随稿文件。首页声景是为讲解方法而合成的十秒示例，频谱由这段音频计算，三个事件区间为手工标注。
- 西文字体 STIX Two Text 随站点提供。[字体许可](assets/FONT-LICENSE.txt)

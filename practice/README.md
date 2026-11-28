# Claro · 巴塞罗那的第一杯咖啡

西语零基础主题样章：从点咖啡、付款、闲聊到自我介绍。手机与电脑均可使用。

分享地址：https://jasminelxj.github.io/claro-spanish/practice/

## 内容与交互

- 中文主题介绍，以及“课前学习”和“主动回忆”两个入口。
- 三语场景对话、语法笔记、动词变位、名词阴阳性与常用句式共用同一阅读布局；左侧选择栏目，右侧显示当前栏目的目录。正文仍保留原有内容及收起交互。
- 课前学习顶部可搜索五个栏目的全部内容，支持中文、西语、英文和省略元音重音；结果显示出处，可展开对应栏目并定位条目。
- 动词原形及六个人称变位可直接点击发音，自复变位按完整词组朗读；点击正在播放的词可停止。
- 语法说明按两到三个短要点呈现；全部动词统一为六个人称的对照表，原形列配中文，每个动词下方保留西语句子及中文译文。桌面并排展示六个人称；窄屏改为每组三个人称上下排版，单词不拆分，不依赖横向滚动条。
- 左右聊天气泡以 J / W 标识人物，连续发言合并，句内按西语、英文、中文排列。每句保留独立朗读按钮。
- 人工校对三语词义片段，按西语词类／短语作用固定为词类配色，在“场景对话”展开内容中展示图例和语速滑块。点击、聚焦或悬停可同步突出同一组词义；没有直译关系的词不强行对应。
- 23 句题库，每组 10 句。完成后可练习下一组；有足够新句和待巩固句时安排 6 句新内容、4 句待巩固内容，不足时补其他句子，同组不重复。待巩固句按上次练习的组次轮换，最新独立答对后转为普通复习。
- 第二等级根据整句首答逐词对齐：保留已写对且顺序正确的词，只挖错词和漏词；从已收录自然说法中选择最接近的表达。重复词按出现次数匹配，词序和多余词另做修正；填空草稿可保存。
- 忽略大小写、标点和元音重音；区分 ñ 与 n。按已收录答案判分，不使用收费 AI 服务。
- 独立答对、提示后完成和看过答案分别统计，支持继续进度与重练待巩固句子。
- 测试题干不显示括号内的限定提示；输入框只保留上方的“看中文，写出西语”。每题解析以两条要点呈现，保留句意和关键用法。结果页直接展示成绩和练习操作。
- 正确的自然表达 `Soy china, soy de Guangzhou` 和不带逗号的写法均计为独立答对。移除题干限定后，补充了相关常用说法及性别形式。

语音使用随页面提供的固定 Mónica（es-ES）音频，与旧手账的内置内容采用同样的播放方式。全部对话、测试参考句、动词原形及变位共对应 267 段音频。语速滑块位于“场景对话”展开内容中，拖动时实时调整播放速度。首次播放需联网加载音频文件。

## 编辑与验证

`topic-search.js` 管理五栏目的搜索索引；`topic-reading.js` 管理人工词义对应、对话分组；`topic-audio.js` 为音频索引；`tools/build-audio.py` 可在装有 Mónica 的 Mac 上生成音频；`topic-data.js` 管理内容；`topic-core.js` 管理学习状态、分组与自适应填空；`topic-app.js` 管理页面；`topic.css` 管理样式。

本目录不需要安装依赖或构建。在这里执行 `python3 -m http.server 8766 --bind 127.0.0.1` 即可预览。执行 `node --test tests/*.cjs` 运行 47 项主题、搜索、分组、自适应填空、旧进度迁移、同步及固定音频播放检查。

内部状态已升至 version 3。旧 version 2 会自动转为每组不超过 10 句，并保留全部已完成题目的历史、当前首答和整句草稿。旧固定空格与新空格位置不同，迁移时重置旧填空草稿。

答案库修订号为 `answerRevision: 1`。升级时重新校验本组保存的首答，将已被新答案库接受的完整首答恢复为独立答对，同时修正对应的本组统计和最新历史。正在进行的旧填空按新答案库重建一次；此后的填空草稿正常保存。

本课进度键为 `claro-barcelona-lesson-v2`，记录只在当前浏览器保存，不与个人手账记录合并。不同域名间的旧预览进度不会自动迁移。

这是公开的免费体验样章，没有账号、付款或已购权限核验。正式付费产品的题库和权限应由服务端管理；GitHub 可以继续保存代码，正式服务应选用允许商业应用的托管。

## 2.7.0 阅读布局

保留原有正文、配色和字体。五个栏目的路由是 `#learn/dialogue`、`#learn/grammar`、`#learn/verbs`、`#learn/nouns` 和 `#learn/phrases`；旧的 `#learn/order` 等场景链接继续可用。搜索仍覆盖全部栏目。

- 正文和页脚随整页滚动；两侧导航使用原位 sticky，受文章布局底部约束。
- 开场区域的底边离开屏幕后，原页头转为浮动白色半透明栏，使用 18px 背景模糊；进入 320ms、退出 120ms，滚动反向时取消退出。原位占位避免正文跳动。
- 左侧列表独立滚动并隐藏滚动条；仅在边缘有更多内容时显示渐隐和鼠标箭头。导航位置保存在 sessionStorage，`/` 聚焦搜索。
- 阅读位置按视口高度 20% 的线判断，以 `aria-current="location"` 标记目录。
- 文章末尾保留开始测试入口，并提供真实 GitHub Issues 反馈链接和按标题显示的前后栏目导航。第一栏目返回主题首页。
- 1100px 及以下隐藏右侧目录、显示底部导航；740px 及以下同时隐藏左侧列表。底部双入口用原生 `showModal()` 打开透明背景的列表弹层，可点击条目、关闭按钮、外部区域或 Esc 关闭。
- 尊重 prefers-reduced-motion，关闭平滑滚动和页头、弹层动画。

已通过 47 项原有回归检查及 11 组真实 Chrome 浏览器检查，包含页首、页中、页尾、手机宽度、8 个屏幕宽度、矮窗口边缘提示、导航位置恢复、减少动态效果和测试入口。浏览器脚本位于 `tools/check-layout.cjs`；通过 `PLAYWRIGHT_MODULE` 指定测试环境已有的 Playwright 模块、`CHROME_EXECUTABLE` 指定本机 Chrome、`LAYOUT_SCREENSHOTS` 指定截图目录。产品代码未增加运行依赖或滚动、动画库。

### 本轮修改文件

| 文件 | 修改范围 |
| --- | --- |
| `index.html` | 页头原位容器；加载共享布局 CSS / JS；资源版本 2.7.0。 |
| `topic-app.js` | 五栏目共享布局、左右导航、底部导航与弹层、前后链接及反馈卡片；路由和跨栏目搜索定位。 |
| `topic-layout.css` | 下列全部布局选择器、响应式规则和动态效果。 |
| `topic-layout.js` | 页头状态、导航滚动边缘、目录阅读位置、列表会话位置、弹层与键盘操作；切换页面时移除监听器。 |
| `tests/sync.test.cjs` | 测试环境增加 body / classList 和真实路由切换行为，继续覆盖跨栏目搜索跳转。 |
| `tools/check-layout.cjs` | 浏览器交互、布局边界与截图检查，不作为产品运行依赖。 |
| `package.json` | 包版本更新为 0.7.0。 |
| `README.md` | 使用、验证和本轮文件及选择器完整清单。 |

### 新增或修改的结构与状态选择器

`#content.learning-view`、`body.is-learning`、`.site-header-slot`、`.site-header.is-floating`、`.site-header.is-visible`、`#learn-opening`、`.learn-layout`、`.learn-article`、`.learn-pages`、`.learn-outline`、`.rail-title`、`.page-list-frame`、`.page-list-scroll`、`.list-edge`、`.edge-above`、`.edge-below`、`.outline-scroll`、`.article-end`、`.lesson-help`、`.article-pagination`、`.learn-mobile-bar`、`#mobile-section-name`、`.learn-sheet`、`#learn-sheet-title`、`.sheet-list`、`body.learn-sheet-open`、`.lesson-section[data-learn-page]`、`#noun-masculine`、`#noun-feminine`、`#noun-people`、`[id^="phrase-group-"]`、`.search-target`、`[data-layout-action]`、`[data-section]`、`[data-sheet-link]`、`[aria-current="page"]`、`[aria-current="location"]`、`[data-more-above]`、`[data-more-below]`。原有 `#lesson-search`、`#lesson-query` 与栏目条目锚点接入新布局。

### CSS 选择器完整清单

以下为本轮 `topic-layout.css` 实际规则的完整选择器，包含媒体查询内的选择器；原 `topic.css` 未修改。

```css
.site-header-slot {}
.is-learning .site-header {}
.learning-view {}
.learn-opening {}
.learn-layout {}
.learn-article {}
.learn-pages, .learn-outline {}
.rail-title {}
.page-list-frame {}
.page-list-scroll, .outline-scroll {}
.page-list-scroll::-webkit-scrollbar, .outline-scroll::-webkit-scrollbar, .sheet-list::-webkit-scrollbar {}
.page-list-scroll a, .outline-scroll a {}
.page-list-scroll a:hover, .outline-scroll a:hover {}
.page-list-scroll a[aria-current="page"], .outline-scroll a[aria-current="location"] {}
.outline-scroll a {}
.page-list-scroll {}
.page-list-scroll[data-more-above] {}
.page-list-scroll[data-more-below] {}
.list-edge {}
.list-edge svg {}
.edge-above {}
.edge-above svg {}
.edge-below {}
.page-list-frame[data-more-above] .edge-above, .page-list-frame[data-more-below] .edge-below {}
.site-header.is-floating {}
.site-header.is-floating.is-visible {}
.learning-view :is(.lesson-section, .dialogue-scene, .knowledge-card, tbody[id], .noun-group, .phrases, [tabindex="-1"]) {}
.learning-view .lesson-section {}
.article-end {}
.lesson-help {}
.lesson-help h3 {}
.lesson-help a {}
.lesson-help svg {}
.article-pagination {}
.article-pagination a {}
.article-pagination a:last-child {}
.article-pagination a:hover {}
.article-pagination svg {}
.article-end .lesson-end {}
.learn-mobile-bar {}
.learn-sheet {}
.learn-sheet::backdrop {}
.learn-sheet[open] {}
.learn-sheet > header {}
.learn-sheet h2 {}
.learn-sheet > header button {}
.sheet-list {}
.sheet-list a {}
.sheet-list a[aria-current] {}
.learn-sheet-open {}
.learn-outline {}
.learn-mobile-bar button {}
.learn-mobile-bar button + button {}
.learn-mobile-bar small {}
.learn-mobile-bar span {}
.learn-mobile-bar svg {}
.is-learning .site-footer {}
.learn-pages {}
html {}
.site-header.is-floating, .site-header.is-floating.is-visible, .learn-sheet[open] {}
.progress-track span, .chevron {}
```

另有 `@keyframes learn-sheet-enter`；响应式断点为 1100px、740px 和 600px。

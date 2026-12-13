# Claro · 巴塞罗那场景化西语学习

三组衔接的西语场景：第一组在咖啡店点单、闲聊与自我介绍；第二组离开咖啡店，安排高迪建筑的一日漫步；第三组游览途中与航班延误的同事通话、拍照并约晚餐。三组共用完整页面、学习与测试功能，手机与电脑均可使用。

分享地址：https://jasminelxj.github.io/claro-spanish/practice/

## 内容与交互

- 中文主题介绍，以及“课前学习”和“主动回忆”两个入口。
- “主动回忆”先进入模块选择：先用词语与常用短语闪卡，再进入整句回忆，两个模块可以自由切换。三组分别有 77 / 83 / 89 张闪卡，来自现有名词、常用短语和动词原形；每轮最多 10 张，看中文后翻看西语，自评“记住了／还没记住”。支持断点恢复、待巩固复习和下一组新旧词混合；原有整句答题进度独立保留。
- 三语场景对话、语法笔记、动词变位、名词阴阳性与常用句式共用同一阅读布局；左侧选择栏目，右侧显示当前栏目的目录。正文仍保留原有内容及收起交互。
- 课前学习顶部可搜索五个栏目的全部内容，支持中文、西语、英文和省略元音重音；结果显示出处，可展开对应栏目并定位条目。
- 动词原形及六个人称变位可直接点击发音，自复变位按完整词组朗读；点击正在播放的词可停止。
- 语法说明按两到三个短要点呈现，冠词和天气额外使用对照表；全部动词统一为六个人称的对照表，原形列配中文，每个动词下方保留西语句子及中文译文。桌面并排展示六个人称；窄屏改为每组三个人称上下排版，单词不拆分，不依赖横向滚动条。
- 左右聊天气泡以人物首字母标识人物（Jasmine / Wendy / Clara / Visitante），连续发言合并，句内按西语、英文、中文排列。每句保留独立朗读按钮。
- 人工校对三语词义片段，按西语词类／短语作用固定为词类配色，在“场景对话”展开内容中展示图例和语速滑块。点击、聚焦或悬停可同步突出同一组词义；没有直译关系的词不强行对应。
- 第一组有 54 道练习，第二组有 57 道练习，第三组有 60 道练习；保留重复表达的每次出现，每次测试 10 题。完成后可练习下一组；有足够新句和待巩固句时安排 6 句新内容、4 句待巩固内容，不足时补其他句子，同轮同一题号不重复，来自不同位置的重复表达可分别练习。待巩固句按上次练习的组次轮换，最新独立答对后转为普通复习。
- 第二等级根据整句首答逐词对齐：保留已写对且顺序正确的词，只挖错词和漏词；从已收录自然说法中选择最接近的表达。重复词按出现次数匹配，词序和多余词另做修正；填空草稿可保存。
- 忽略大小写、标点和元音重音；区分 ñ 与 n。按已收录答案判分，不使用收费 AI 服务。
- 独立答对、提示后完成和看过答案分别统计，支持继续进度与重练待巩固句子。
- 测试题干不显示括号内的限定提示；输入框只保留上方的“看中文，写出西语”。每题解析以两条要点呈现，保留句意和关键用法。结果页直接展示成绩和练习操作。
- 正确的自然表达 `Soy china, soy de Guangzhou` 和不带逗号的写法均计为独立答对。移除题干限定后，补充了相关常用说法及性别形式。

三组全部场景对话与动词点读使用随页面提供的 ElevenLabs 音频。169 句对话中，Jasmine 使用 Olivia - Friendly & Natural，Wendy 使用 Alma - Soothing & Warm，Clara 使用 Clara - young, warm and friendly，女游客使用 Lucia España；630 个动词原形与六个人称变位按钮统一使用 Olivia。通过已授权插件使用 eleven_v4 生成，语言明确设为 es。按文字与声音复用文件：三组共用 462 段动词音频，Wendy 重复说的 Diseñadora. 共用一段；不同人物的相同问候保留各自的声音。全部三组共 630 个独立 MP3，其中第三组新生成 143 段、复用已有的 105 段动词音频。每次点击只播放当前句或词条，结束后不自动播放下一条。

三组全部 171 道整句题的答题解析和本组结果页直接复用已生成的 ElevenLabs 对话音频，不需要再次生成。118 题可按答案直接播放，其中两道合并答案按同一人物的两段录音依次播放；53 题为节选或改写，保留原参考答案，并明确列出可播放的“场景原句”，不把不同文本的录音伪装成逐字答案。按题目覆盖来源匹配人物，两个相同的早上好仍分别使用 Jasmine 与 Wendy 的声音。闪卡可朗读已有的动词／短语录音，或播放所显示的真实场景例句。

原 683 段 Mónica（es-ES）索引保留为兼容后备。语速滑块位于“场景对话”展开内容中，只保留 0.6 / 0.8 / 1 三档及数字刻度，拖动时实时调整播放速度。ElevenLabs 文件为自然速度（baseRate 1），原音频保持原来的速度换算。旧 0.9 档会回到默认 0.8 档。首次播放需联网加载音频文件；日常播放直接读取静态 MP3。

## 编辑与验证

`topic-search.js` 管理五栏目的搜索索引；`topic-reading.js` 管理人工词义对应、对话分组；`topic-audio.js` 为原音频索引，`topic-dialogue-audio.js` 为逐句角色音频索引；`tools/build-audio.py` 可在装有 Mónica 的 Mac 上生成音频，`tools/import-elevenlabs-sample.cjs` 导入已生成的 10 个 MP3，并使用文件摘要命名；`topic-data.js` 管理内容；`topic-core.js` 管理学习状态、分组与自适应填空；`topic-app.js` 管理页面；`topic.css` 管理样式。

本目录不需要安装依赖或构建。在这里执行 `python3 -m http.server 8766 --bind 127.0.0.1` 即可预览。执行 `node --test tests/*.cjs` 运行 85 项检查，覆盖主题、搜索、动态填空、旧进度、闪卡状态与复习分组、171 题的原句音频对应、合并答案的播放／停止，以及全部对话和动词的 MP3 文件与摘要。`tools/import-elevenlabs-lessons.cjs` 按生成计划中的组别范围、完整生成记录和文件摘要导入音频，并接入已核验的复用文件。

主动回忆路由为 `#test`（模块选择）、`#test/cards`（闪卡）和 `#test/sentences`（整句回忆）。切换学习组时保留模块，浏览器前进后退可恢复。整句沿用原存储键与 version 3；闪卡用各组原键追加 `-flashcards-v1` 的独立记录，互不覆盖。`topic-practice-core.js` 管理闪卡、例句和原句音频对应；`topic-practice.css` 仅作用于新增练习界面。`tools/check-recall.cjs` 验证三组翻卡、自评、刷新、跨标签页同步、旧填空恢复、全部 171 题实际音频、结果页和响应式布局；通过 `PLAYWRIGHT_MODULE` 指定本机 Playwright，`RECALL_URL` 指定预览地址，`RECALL_SCREENSHOTS` 指定截图目录。

发布前手机检查使用 `tools/check-mobile-release.cjs`，覆盖 Chromium 与 WebKit 两种引擎、320 / 360 / 375 / 390 / 412 / 430px 竖屏、812×375 横屏和 375×420 矮视口；三组共 528 个页面状态。检查模块入口、长闪卡正反面、自评结果、整句输入与聚焦、提示填空、答案回看、结果列表、场景对话和动词表，逐项验证水平边界及按钮中心是否被其他元素遮挡。通过 `PLAYWRIGHT_MODULE` 指定 Playwright；WebKit 需已安装，可用 `PLAYWRIGHT_BROWSERS_PATH` 指定测试浏览器目录。`MOBILE_URL`、`MOBILE_SCREENSHOTS` 和 `MOBILE_ENGINES` 分别指定预览地址、报告目录和引擎。

内部状态已升至 version 3。旧 version 2 会自动转为每组不超过 10 句，并保留全部已完成题目的历史、当前首答和整句草稿。旧固定空格与新空格位置不同，迁移时重置旧填空草稿。

答案库修订号为 `answerRevision: 1`。升级时重新校验本组保存的首答，将已被新答案库接受的完整首答恢复为独立答对，同时修正对应的本组统计和最新历史。正在进行的旧填空按新答案库重建一次；此后的填空草稿正常保存。

第一组保留原进度键 `claro-barcelona-lesson-v2`，第二组使用独立键 `claro-barcelona-gaudi-lesson-v1`，第三组使用独立键 `claro-barcelona-call-lesson-v1`；记录只在当前浏览器保存，不与个人手账记录合并。不同域名间的旧预览进度不会自动迁移。

这是公开的免费体验样章，没有账号、付款或已购权限核验。正式付费产品的题库和权限应由服务端管理；GitHub 可以继续保存代码，正式服务应选用允许商业应用的托管。

## 2.7.1 阅读布局

保留原有正文、配色和字体。五个栏目的路由是 `#learn/dialogue`、`#learn/grammar`、`#learn/verbs`、`#learn/nouns` 和 `#learn/phrases`；旧的 `#learn/order` 等场景链接继续可用。搜索仍覆盖全部栏目。

- 正文和页脚随整页滚动；两侧导航使用原位 sticky，受文章布局底部约束。
- 页头随页面正常滚动离开，不再浮动。
- 左侧列表独立滚动并隐藏滚动条；仅在边缘有更多内容时显示渐隐和鼠标箭头。导航位置保存在 sessionStorage，`/` 聚焦搜索。
- 阅读位置按视口高度 20% 的线判断，以 `aria-current="location"` 标记目录。
- 文章末尾保留开始测试入口和按标题显示的前后栏目导航。第一栏目返回主题首页；已移除帮助和问题反馈卡片。
- 1100px 及以下隐藏右侧目录、显示底部导航；740px 及以下同时隐藏左侧列表。底部双入口用原生 `showModal()` 打开透明背景的列表弹层，可点击条目、关闭按钮、外部区域或 Esc 关闭。
- 尊重 prefers-reduced-motion，关闭平滑滚动和弹层动画。

已通过 47 项原有回归检查及 11 组真实 Chrome 浏览器检查，包含页首、页中、页尾、手机宽度、8 个屏幕宽度、矮窗口边缘提示、导航位置恢复、减少动态效果和测试入口。浏览器脚本位于 `tools/check-layout.cjs`；通过 `PLAYWRIGHT_MODULE` 指定测试环境已有的 Playwright 模块、`CHROME_EXECUTABLE` 指定本机 Chrome、`LAYOUT_SCREENSHOTS` 指定截图目录。产品代码未增加运行依赖或滚动、动画库。

### 本轮修改文件

| 文件 | 修改范围 |
| --- | --- |
| `index.html` | 页头原位容器；加载共享布局 CSS / JS；资源版本 2.7.1。 |
| `topic-app.js` | 五栏目共享布局、左右导航、底部导航与弹层、前后链接；路由和跨栏目搜索定位。 |
| `topic-layout.css` | 下列全部布局选择器、响应式规则和动态效果。 |
| `topic-layout.js` | 导航滚动边缘、目录阅读位置、列表会话位置、弹层与键盘操作；切换页面时移除监听器。 |
| `tests/sync.test.cjs` | 测试环境增加 body / classList 和真实路由切换行为，继续覆盖跨栏目搜索跳转。 |
| `tools/check-layout.cjs` | 浏览器交互、布局边界与截图检查，不作为产品运行依赖。 |
| `package.json` | 包版本更新为 0.7.1。 |
| `README.md` | 使用、验证和本轮文件及选择器完整清单。 |

### 新增或修改的结构与状态选择器

`#content.learning-view`、`body.is-learning`、`.site-header-slot`、`#learn-opening`、`.learn-layout`、`.learn-article`、`.learn-pages`、`.learn-outline`、`.rail-title`、`.page-list-frame`、`.page-list-scroll`、`.list-edge`、`.edge-above`、`.edge-below`、`.outline-scroll`、`.article-end`、`.article-pagination`、`.learn-mobile-bar`、`#mobile-section-name`、`.learn-sheet`、`#learn-sheet-title`、`.sheet-list`、`body.learn-sheet-open`、`.lesson-section[data-learn-page]`、`#noun-masculine`、`#noun-feminine`、`#noun-people`、`[id^="phrase-group-"]`、`.search-target`、`[data-layout-action]`、`[data-section]`、`[data-sheet-link]`、`[aria-current="page"]`、`[aria-current="location"]`、`[data-more-above]`、`[data-more-below]`。原有 `#lesson-search`、`#lesson-query` 与栏目条目锚点接入新布局。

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
.learning-view :is(.lesson-section, .dialogue-scene, .knowledge-card, tbody[id], .noun-group, .phrases, [tabindex="-1"]) {}
.learning-view .lesson-section {}
.article-end {}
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
.progress-track span, .chevron {}
```

另有 `@keyframes learn-sheet-enter`；响应式断点为 1100px、740px 和 600px。

## 2.8.0 课前学习内容与控件精简

- 语速使用原生 range 的 0.6、0.8、1 三档；移除上方的语速文字和下方的“慢／适中／正常”文字。当前速度通过 aria-valuetext 提供给辅助技术。
- 删除场景正文顶部重复的三个场景跳转按钮；目录导航和旧场景链接继续可用。仅删除图例前的“按西语分类”字样，保留词类颜色图例。
- 从语法笔记移除“遇到生词怎么问”，对应表达继续保留在“常用短语与句式”。
- 将“天气与味道”拆成“怎么描述天气”和“描述食物的味道”。天气小节解释 hacer 的无人称用法、现在时为何用 hace，并对照 frío / calor / viento、llueve / nieva、estar / hay 等常用句式；同时区分 Tengo frío / calor 表达人的感受。
- 冠词用表格明确显示阳性单数、阴性单数、阳性复数、阴性复数，并分别列出定冠词与不定冠词。
- 语法条目允许第四项为可选表格数据 `{kind, headers, rows, note}`。页面与搜索索引同时读取，表格内容不会漏出搜索范围。

49 项自动检查通过；另用实际 Chrome 验证了三档原生滑块、正在播放音频的速度变化、旧语速偏好恢复、重复信息移除、新内容搜索，以及 320 / 390 / 768 / 1101 / 1440px 下的表格布局。运行依赖未增加。

天气用法依据 [RAE《hacer(se)》第 2 节](https://www.rae.es/dpd/hacer) 和 [RAE-ASALE《verbo impersonal》](https://www.rae.es/gtg/verbo-impersonal) 核对；冷、热等天气表达中的 hacer 使用无人称第三人称单数，llover / nevar 也按天气动词的无人称用法介绍。

## 3.0.0 两组统一模板与组别切换

右上角原 BARCELONA 位置改为原生下拉选择器：第一组“咖啡店初遇”、第二组“高迪一日漫步”。`?lesson=1` 选择第一组，`?lesson=2` 选择第二组；不带参数的旧链接继续打开第一组。切换时保留当前的首页／学习栏目／测试入口，清除属于上一组的具体条目锚点。浏览器前进、后退也会恢复正确的菜单与答题进度。

两组共享 `topic-app.js`、`topic-core.js`、`topic-layout.js` 和两个原有样式表。第二组复用 2.8.0 的三语聊天、颜色图例、三档语速、左右导航、手机底部弹层、五栏全文搜索、动词变位点读、每次 10 句的主动回忆、动态填空、两条解析、结果和新旧题混合练习。没有另建页面样式或新增运行依赖。

第二组包含 5 个场景、59 段独立三语句子、14 个语法小节、32 个动词的六个人称变位、名词与常用句式，以及 33 道主动回忆题。人物沿用已确认动机：Jasmine 期待参观圣家堂、关心建筑与摄影，并希望参观后步行回酒店；没有询问“圣家堂是什么”。门票采用对话草稿中的官网起价／基础票价，具体日期与可约时段仍在语法说明中明确。

- `topic-data-two.js`：第二组完整内容和题库。
- `topic-reading-two.js`：第二组三语人工词义对应。
- `topic-reading.js`：提供 `create()`，两组共用分句、词边界、词类与聊天合并引擎，分别持有词义索引。
- `topic-catalog.js`：组别、界面文案、内容、阅读器、进度键和导航滚动键的映射。
- `topic-audio.js`：两组共用的 493 段 Mónica 音频索引；`tools/build-audio.py` 同时处理两组并复用同文本片段。
- `tests/lessons.test.cjs`：检查两组隔离、第二组逐句三语对应、新题动态填空、音频覆盖和元音重音。
- `tools/check-lessons.cjs`：验证第一组旧进度、第二组独立进度、下拉切换、前进后退、样式一致、真实音频、测试完整流程及手机导航；配置方式与 check-layout 相同，另支持 `LESSONS_URL`、`LESSONS_SCREENSHOTS`。

第一组数据文件未改动，旧答题记录继续可用；第二组的答题、展开栏目、语速和导航位置独立保存。元音重音统一处理（包括 Milà / Mila、Gràcia / Gracia），ñ 仍然与 n 区分。

当前验证：58 项自动检查通过；8 组实际 Chrome 跨组交互检查通过，覆盖五个栏目与 320 / 390 / 768 / 1101 / 1440px 宽度。截图由浏览器实际渲染生成。

新增界面选择器仅用于右上角下拉：`.lesson-switcher`、`.lesson-switcher select`、`.lesson-switcher svg`、`#lesson-choice`。其他页面继续使用统一模板中的现有选择器。

## 3.0.1 第一组天气笔记补充

整合“怎么描述天气”的已有对照表：明确 hace + calor / frío / viento / sol、estar + nublado、hay + nubes / nieve / niebla，以及 llover → llueve、nevar → nieva。补充 El cielo está nublado、Hay muchas nubes、Hay nieve 和 Está nevando；区分时间天气 tiempo 与多年气候规律 clima、形容词 nublado 与名词 nubes，以及下雪和有雪。说明 ser / estar 不能简单归为永久／暂时。内容沿用原来的三个短要点、表格和补充说明，自动纳入第一组搜索。


## 3.1.0 第三组：旅途来电

第三组沿用已确认的 4 个场景、45 句三语对话：Clara 在伦敦因风雨遇到航班延误；Jasmine 走向巴特罗之家，请女游客帮忙拍照；到米拉之家发照片和语音；最后在圣家堂前约好晚上九点半在酒店餐厅见。天气、航班延误和时间是虚构情节。

- `topic-data-three.js`：4 个场景、15 个语法小节、29 个动词的六个人称现在时、名词和 4 组常用句式、40 道主动回忆题。完整动词表之外，无人称天气动词 llover 在天气笔记中专门说明。
- `topic-reading-three.js`：45 句人工三语词义对应，沿用既有词类与片段匹配引擎。
- `topic-catalog.js`、`index.html`：新增 `?lesson=3` 和右上角“第三组 · 旅途来电”选项；三组数据与阅读索引独立，旧进度键不变。
- `topic-app.js`：聊天气泡保持原样，支持女游客的无障碍中文人物名称；没有新增样式选择器。
- `topic-audio.js`、`tools/build-audio.py`：按注册组别生成并复用固定 Mónica 音频，共 667 段；已有片段不重建。未接入付费语音服务。
- `tests/third-lesson.test.cjs`：检查三组隔离、人物与剧情、词义对应、语法表格搜索、40 句的多轮练习、自然变体、数字时间与标点、任意漏词后的动态填空及音频覆盖。
- `tools/check-third-lesson.cjs`：使用独立 Chrome 配置检查三组进度、样式一致、实际音频播放、五栏搜索与导航、测试流程、手机弹层和 320 / 390 / 768 / 1101 / 1440px 下的布局；截图包含顶部、中段、文章末尾、手机、填空和结果页。

本次验证：65 项自动检查通过，8 组浏览器检查通过。第一、第二组内容文件和样式表均未改动。


## 3.2.0 统一检查三组主动回忆覆盖范围

按对话的每次实际出现复核：有完整表达价值的问句、陈述、请求、问候、告别和祝愿均保留。重复句式以及完全相同的表达，不按文字去重；长对话拆出有独立句义的短练习。跳过独立的 Sí、Claro、Perfecto、简单致谢、单个词语的释义／跟读和孤立数量回答。

| 主题 | 原题数 | 新增 | 当前题数 |
| --- | ---: | ---: | ---: |
| 第一组 | 23 | 31 | 54 |
| 第二组 | 33 | 24 | 57 |
| 第三组 | 40 | 20 | 60 |
| 合计 | 96 | 75 | 171 |

三份 `topic-data*.js` 中的 `practiceCoverage` 记录每条原对话的覆盖题号或跳过原因。同一句“Buenos días”出现两次，对应独立题号、成绩与历史。第二组原有的简短屋顶句和第三组原有的简短等待句继续保留，同时补充原对话里的完整表达。

原有 96 道题的 ID、题干、答案、参考句与提示保持不变；新增题全部追加。进度键、学习状态版本和核心分组逻辑均未变动：当前每轮仍为 10 题，旧成绩、当前队列、首答和填空草稿可以继续使用；旧题全部练过的用户可在下一轮得到新增题。原三语对话、词义对应、语法、动词和页面样式均未改动。

新增参考句补充了 16 段固定 Mónica 音频，总索引为 683 段。测试覆盖价格的小数表示、句子标点、重复表达独立计分、逐条覆盖、旧记录恢复、新题进入后续练习、全部新增题的动态挖空和音频。金额 3,50 不会因忽略普通句子标点而误把 350 欧元判成正确。

69 项自动检查通过；`tools/check-practice-bank.cjs` 的 6 组浏览器检查通过，包含 75 道新增题在 320px 宽度下的回忆／填空显示、三组旧草稿恢复、真实音频播放、重复问候分别计分和长题干的手机／平板／桌面布局。未修改任何样式选择器。

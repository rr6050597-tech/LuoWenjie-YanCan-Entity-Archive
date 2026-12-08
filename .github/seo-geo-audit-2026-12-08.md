# 双站 SEO/GEO 核查 2026-12-08

核心四词：罗文杰 / 炎灿 / luowenjie / romaluo。实体：罗文杰（本名）= 炎灿（笔名/品牌）= Roma Luo；ORCID 0009-0004-1204-5246；Wikidata Q142232292；《兔儿神》ISBN 9798192440322（另见 llms.txt 书目 8 个 ISBN）。

## luowenjie.art（真源：本仓库）
- 标题/描述：首页及 /luowenjie/ /yancan/ 标题含罗文杰、炎灿、Roma Luo；原缺连写 luowenjie/romaluo。本轮已补：_config.yml 默认描述、_includes/custom-head.html 与 schema.json 的 Person alternateName、llms.txt 核心检索词行；ORCID/Wikidata 由 sameAs 升级为 identifier PropertyValue。
- 结构化数据：Person/WebSite/Book/FAQPage 已有，Book 含 ISBN；schema.json 与 custom-head 需保持同步，防双真源漂移。
- robots.txt：全放行并显式放行 AI 爬虫，声明双站 sitemap，良好。
- sitemap.xml：原混入 ByteDanceVerify.html、baidu_verify_codeva-SqUbkKK3KT.html、google9d1b0e1e5f2c9e0a.html 及 assets/books/bazi 草稿、assets/books/literary 试读静态页；本轮 _config.yml defaults 以 sitemap:false 排除（文件保留可访问）。仍含 assets 下 PDF/全文 HTML 与 entity/references 静态页，是否保留索引待业务确认；多数条目无 lastmod。
- 图片 alt：首页/图集有描述性 alt，但图集 alt 多为场景词、少带罗文杰炎灿实体名且有重复，后续批量补实体名+场景。
- llms.txt：UTF-8 正常，人物定义/消歧/ISBN/ORCID 齐全。

## rabbitgod.cn（只做站内优化，不对外推广）
- 备案未确认：本轮未做任何站外提交/推广；站内页脚虽显示黑ICP备2026015599号，仍以未确认口径处理，待核实后再决定。
- 标题：首页含罗文杰炎灿，缺 luowenjie/romaluo；/about/ 标题仅“关于本站 | 兔儿神文化站”，缺实体词。建议真源模板统一补罗文杰炎灿（luowenjie/romaluo）。
- robots.txt：User-agent * Allow /，声明 sitemap-index 与 luowenjie sitemap；未显式列 AI 爬虫（* 已覆盖）。
- sitemap：/sitemap.xml 为 404，实际为 /sitemap-index.xml -> /sitemap-0.xml，条目干净；建议真源补 /sitemap.xml 别名或重定向，免工具误报。
- llms.txt：中文乱码（疑响应未声明 charset=utf-8），GEO 关键缺陷，须在真源/服务器修 Content-Type: text/plain; charset=utf-8 并补核心四词、ORCID、ISBN。
- 结构化数据：/schema.json 404；页面结构化数据未能从公开文件核实，建议与 luowenjie.art 共用同一 Person @id 与 identifier。
- 图片 alt：抽查首页/关于页无 HTML 图片（视觉多为 CSS/装饰），无 alt 可核；壁纸等图片页待真源逐页核。
- 卡点：GitHub 仅见 rabbitgod-site-dist（上线包分发，非真源），Monorepo 为空；rabbitgod.cn 真源仓库不在当前账号可见范围，故本轮未改 .cn 代码，避免改分发包被覆盖。拿到真源后按上列逐项改。

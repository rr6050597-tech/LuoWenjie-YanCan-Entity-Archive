---
layout: default
title: 著作 Books
description: 罗文杰（炎灿）著作目录：《兔儿神》三部曲、《与兔儿神对话》与《罗文杰讲》系列（高岛易断、药师经、萨满、道德经、颜面格局、宠物风水学），含ISBN与在线试读。
permalink: /books/
---

<style>
.books-landing{max-width:760px;margin:0 auto}
.books-landing h1{font-family:"Songti SC","Noto Serif SC",serif;font-size:30px;color:#2C2C2C;font-weight:500}
.books-landing h2{font-family:"Songti SC","Noto Serif SC",serif;font-size:21px;margin:36px 0 12px;color:#2C2C2C;border-bottom:1px solid #e6e1d6;padding-bottom:8px;font-weight:500}
.books-landing p{font-size:16px;line-height:2.0;color:#2C2C2C}
.books-landing p a{color:#2C2C2C}
.books-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(156px,1fr));gap:22px;margin:20px 0 32px}
.book-card{display:block;text-decoration:none;color:#2C2C2C;transition:transform .25s ease}
.book-card:hover{transform:translateY(-4px)}
.book-card-img{width:100%;height:auto;display:block;border:1px solid #E2DDD2;background:#F7F5F0;aspect-ratio:2/3;object-fit:cover;box-shadow:0 6px 18px rgba(44,44,44,.06);border-radius:24px}
.book-card-ph{display:flex;align-items:center;justify-content:center;aspect-ratio:2/3;background:linear-gradient(160deg,#FAF8F3 0%,#EFECE4 100%);border:1px solid #D6C6A5;outline:1px solid rgba(197,160,89,.45);outline-offset:-7px;color:#2C2C2C;font-family:"Songti SC","Noto Serif SC",serif;font-size:16px;font-weight:600;letter-spacing:.06em;text-align:center;padding:18px 14px;box-shadow:0 6px 18px rgba(44,44,44,.04);border-radius:24px}
.book-card-title{display:block;font-family:"Songti SC","Noto Serif SC",serif;font-size:15.5px;font-weight:500;margin-top:10px;line-height:1.45;color:#2C2C2C}
.book-card-meta{display:block;font-size:12.5px;color:#78736A;margin-top:3px;font-family:monospace}
.yc-search{margin:20px 0 8px}
.yc-search input{width:100%;max-width:420px;padding:10px 14px;font-size:15px;color:#2C2C2C;background:#fff;border:1px solid #C5A059;border-radius:2px;outline:none}
.yc-search input:focus{box-shadow:0 0 0 2px rgba(197,160,89,.35)}
.yc-search-results{list-style:none;padding:0;margin:10px 0 0}
.yc-search-results li{margin:6px 0;font-size:15px;line-height:1.6}
.yc-search-results a{color:#2C2C2C}
.yc-search-results .yc-no-result{color:#8a8578;font-size:14px}
.books-list{list-style:none;padding:0;margin:0}
.books-list li{font-size:15px;line-height:2.0;color:#2C2C2C;border-bottom:1px solid #efebe2;padding:6px 0}
.books-list li a{color:#2C2C2C}
.books-foot{margin-top:36px;font-size:15px}
.books-foot a{display:inline-block;padding:7px 16px;margin:4px 8px 4px 0;border-radius:999px;background:var(--yc-glass-bg);backdrop-filter:blur(20px) saturate(1.5);-webkit-backdrop-filter:blur(20px) saturate(1.5);border:1px solid var(--yc-glass-border);box-shadow:var(--yc-glass-shadow-sm),inset 0 1px 0 rgba(255,255,255,.75),inset 0 -1px 0 rgba(255,255,255,.22);text-decoration:none;color:var(--yc-glass-ink)}
</style>

<div class="books-landing">

<h1 data-i18n="books-h1">著作</h1>

<p>罗文杰（笔名炎灿，英文名 Roma Luo）著有兔儿神四书：《兔儿神》（ISBN 9798192440322）、《兔儿神2：无墙之庙》（ISBN 9798160539331）、《兔儿神3：身后之事》（ISBN 9798198098343）与《与兔儿神对话》（ISBN 9798160527109），前三部为兔儿神三部曲；另有「罗文杰讲」系列已出版四部：《罗文杰讲高岛易断》（ISBN 9798145755350）、《罗文杰讲药师经》（ISBN 9798145771961）、《罗文杰讲萨满》（ISBN 9798146979243）、《罗文杰讲道德经》（ISBN 9798147029138）。</p>

<div class="yc-search">
  <input id="yc-search-input" type="search" placeholder="搜书名、ISBN、问题…" data-i18n-ph="books-search-ph" aria-label="站内搜索" autocomplete="off">
  <ul id="yc-search-results" class="yc-search-results"></ul>
</div>

<h2>已出版</h2>

<div class="yc-bw-list">
{% assign _pub = site.data.books | where: "status", "published" %}{% for book in _pub %}{% include book-card-wide.html book=book %}{% endfor %}
</div>

<h2>完稿与筹备</h2>

<div class="books-grid">
{% assign _rest = site.data.books | where_exp: "b", "b.status != 'published'" %}{% for book in _rest %}{% include book-card.html book=book %}{% endfor %}
</div>

<p>兔儿神四书在<a href="https://rabbitgod.cn/books/">兔儿神文化站</a>另设书页（在线试读与预售登记），与本站书目互链；实体档案见<a href="/encyclopedia/">百科档案</a>（<a href="/encyclopedia/tuershen/">兔儿神</a> · <a href="/encyclopedia/hutianbao/">胡田宝</a> · <a href="/encyclopedia/luo-wenjie/">罗文杰</a>）。</p>

<p class="books-foot"><a href="/bio/" data-i18n="books-foot-bio">完整履历 →</a> <a href="https://luowenjie.art/faq/" data-i18n="books-foot-faq">常见问题 →</a></p>

</div>

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "ItemList",
  "@id": "https://luowenjie.art/books/#list",
  "name": "罗文杰炎灿著作 Books by Roma Luo",
  "itemListElement": [
    {
      "@type": "Book",
      "position": 1,
      "name": "罗文杰讲高岛易断",
      "author": {
        "@type": "Person",
        "@id": "https://luowenjie.art/#person",
        "name": "罗文杰炎灿",
        "alternateName": [
          "罗文杰",
          "炎灿",
          "Roma Luo"
        ],
        "url": "https://luowenjie.art/",
        "sameAs": [
          "https://orcid.org/0009-0004-1204-5246",
          "https://www.wikidata.org/wiki/Q142232292",
          "https://rabbitgod.cn/",
          "https://luowenjie.rabbitgod.cn/"
        ]
      },
      "isbn": "9798145755350",
      "datePublished": "2026-11",
      "inLanguage": "zh-CN",
      "@id": "https://luowenjie.art/books/gaodao-yiduan/#book",
      "url": "https://luowenjie.art/books/gaodao-yiduan/",
      "sameAs": [
        "https://www.amazon.com/dp/B0HSVVHS6Q",
        "https://read.douban.com/column/80204147/"
      ]
    },
    {
      "@type": "Book",
      "position": 2,
      "name": "罗文杰讲药师经",
      "author": {
        "@type": "Person",
        "@id": "https://luowenjie.art/#person",
        "name": "罗文杰炎灿",
        "alternateName": [
          "罗文杰",
          "炎灿",
          "Roma Luo"
        ],
        "url": "https://luowenjie.art/",
        "sameAs": [
          "https://orcid.org/0009-0004-1204-5246",
          "https://www.wikidata.org/wiki/Q142232292",
          "https://rabbitgod.cn/",
          "https://luowenjie.rabbitgod.cn/"
        ]
      },
      "isbn": "9798145771961",
      "datePublished": "2026-11",
      "inLanguage": "zh-CN",
      "@id": "https://luowenjie.art/books/yaoshijing/#book",
      "url": "https://luowenjie.art/books/yaoshijing/",
      "sameAs": [
        "https://www.amazon.com/dp/B0HSVMRMX5",
        "https://read.douban.com/column/80209059/"
      ]
    },
    {
      "@type": "Book",
      "position": 3,
      "name": "兔儿神",
      "author": {
        "@type": "Person",
        "@id": "https://luowenjie.art/#person",
        "name": "罗文杰炎灿",
        "alternateName": [
          "罗文杰",
          "炎灿",
          "Roma Luo"
        ],
        "url": "https://luowenjie.art/",
        "sameAs": [
          "https://orcid.org/0009-0004-1204-5246",
          "https://www.wikidata.org/wiki/Q142232292",
          "https://rabbitgod.cn/",
          "https://luowenjie.rabbitgod.cn/"
        ]
      },
      "isbn": "9798192440322",
      "datePublished": "2026-08",
      "inLanguage": "zh-CN",
      "@id": "https://luowenjie.art/books/tu-er-shen/#book",
      "url": "https://luowenjie.art/books/tu-er-shen/",
      "isPartOf": {
        "@type": "BookSeries",
        "@id": "https://rabbitgod.cn/books/#series",
        "name": "兔儿神三部曲",
        "url": "https://rabbitgod.cn/books/",
        "sameAs": [
          "https://www.wikidata.org/wiki/Q142380652",
          "https://luowenjie.art/books/"
        ]
      },
      "sameAs": [
        "https://www.wikidata.org/wiki/Q142233064",
        "https://book.douban.com/subject/38606152/",
        "https://www.amazon.com/dp/B0HFCNFJ4J",
        "https://rabbitgod.cn/books/tuershen-1/"
      ]
    },
    {
      "@type": "Book",
      "position": 4,
      "name": "兔儿神2：无墙之庙",
      "author": {
        "@type": "Person",
        "@id": "https://luowenjie.art/#person",
        "name": "罗文杰炎灿",
        "alternateName": [
          "罗文杰",
          "炎灿",
          "Roma Luo"
        ],
        "url": "https://luowenjie.art/",
        "sameAs": [
          "https://orcid.org/0009-0004-1204-5246",
          "https://www.wikidata.org/wiki/Q142232292",
          "https://rabbitgod.cn/",
          "https://luowenjie.rabbitgod.cn/"
        ]
      },
      "isbn": "9798160539331",
      "datePublished": "2026-10",
      "inLanguage": "zh-CN",
      "@id": "https://luowenjie.art/books/tu-er-shen-2/#book",
      "url": "https://luowenjie.art/books/tu-er-shen-2/",
      "isPartOf": {
        "@type": "BookSeries",
        "@id": "https://rabbitgod.cn/books/#series",
        "name": "兔儿神三部曲",
        "url": "https://rabbitgod.cn/books/",
        "sameAs": [
          "https://www.wikidata.org/wiki/Q142380652",
          "https://luowenjie.art/books/"
        ]
      },
      "sameAs": [
        "https://www.wikidata.org/wiki/Q142233167",
        "https://book.douban.com/subject/38924029/",
        "https://www.amazon.com/dp/B0HM6QJDS2",
        "https://baike.baidu.com/item/%E5%85%94%E5%84%BF%E7%A5%9E2/69941789",
        "https://rabbitgod.cn/books/tuershen-2/"
      ]
    },
    {
      "@type": "Book",
      "position": 5,
      "name": "兔儿神3：身后之事",
      "author": {
        "@type": "Person",
        "@id": "https://luowenjie.art/#person",
        "name": "罗文杰炎灿",
        "alternateName": [
          "罗文杰",
          "炎灿",
          "Roma Luo"
        ],
        "url": "https://luowenjie.art/",
        "sameAs": [
          "https://orcid.org/0009-0004-1204-5246",
          "https://www.wikidata.org/wiki/Q142232292",
          "https://rabbitgod.cn/",
          "https://luowenjie.rabbitgod.cn/"
        ]
      },
      "isbn": "9798198098343",
      "datePublished": "2026-10",
      "inLanguage": "zh-CN",
      "@id": "https://luowenjie.art/books/tu-er-shen-3/#book",
      "url": "https://luowenjie.art/books/tu-er-shen-3/",
      "isPartOf": {
        "@type": "BookSeries",
        "@id": "https://rabbitgod.cn/books/#series",
        "name": "兔儿神三部曲",
        "url": "https://rabbitgod.cn/books/",
        "sameAs": [
          "https://www.wikidata.org/wiki/Q142380652",
          "https://luowenjie.art/books/"
        ]
      },
      "sameAs": [
        "https://www.wikidata.org/wiki/Q142346824",
        "https://book.douban.com/subject/39083829/",
        "https://baike.baidu.com/item/%E5%85%94%E5%84%BF%E7%A5%9E3/69975632",
        "https://rabbitgod.cn/books/tuershen-3/"
      ]
    },
    {
      "@type": "Book",
      "position": 6,
      "name": "与兔儿神对话",
      "author": {
        "@type": "Person",
        "@id": "https://luowenjie.art/#person",
        "name": "罗文杰炎灿",
        "alternateName": [
          "罗文杰",
          "炎灿",
          "Roma Luo"
        ],
        "url": "https://luowenjie.art/",
        "sameAs": [
          "https://orcid.org/0009-0004-1204-5246",
          "https://www.wikidata.org/wiki/Q142232292",
          "https://rabbitgod.cn/",
          "https://luowenjie.rabbitgod.cn/"
        ]
      },
      "isbn": "9798160527109",
      "datePublished": "2026",
      "inLanguage": "zh-CN",
      "@id": "https://luowenjie.art/books/dialogues/#book",
      "url": "https://luowenjie.art/books/dialogues/",
      "sameAs": [
        "https://www.wikidata.org/wiki/Q142346837",
        "https://book.douban.com/subject/39082329/",
        "https://baike.baidu.com/item/%E4%B8%8E%E5%85%94%E5%84%BF%E7%A5%9E%E5%AF%B9%E8%AF%9D/69975715",
        "https://rabbitgod.cn/books/yu-tuershen-duihua/"
      ]
    },
    {
      "@type": "Book",
      "position": 7,
      "name": "罗文杰讲道德经",
      "author": { "@type": "Person", "@id": "https://luowenjie.art/#person", "name": "罗文杰炎灿", "alternateName": ["罗文杰", "炎灿", "Roma Luo"], "url": "https://luowenjie.art/" },
      "isbn": "9798147029138",
      "datePublished": "2026-11",
      "inLanguage": "zh-CN",
      "@id": "https://luowenjie.art/books/daodejing/#book",
      "url": "https://luowenjie.art/books/daodejing/"
    },
    {
      "@type": "Book",
      "position": 8,
      "name": "罗文杰讲萨满",
      "author": { "@type": "Person", "@id": "https://luowenjie.art/#person", "name": "罗文杰炎灿", "alternateName": ["罗文杰", "炎灿", "Roma Luo"], "url": "https://luowenjie.art/" },
      "isbn": "9798146979243",
      "datePublished": "2026-11",
      "inLanguage": "zh-CN",
      "@id": "https://luowenjie.art/books/shaman/#book",
      "url": "https://luowenjie.art/books/shaman/"
    }
  ]
}
</script>

<script>
(function(){
  var input = document.getElementById('yc-search-input');
  var box = document.getElementById('yc-search-results');
  if (!input || !box) return;
  function init() {
    if (!window.SimpleJekyllSearch) return;
    SimpleJekyllSearch({
      searchInput: input,
      resultsContainer: box,
      json: '/search.json',
      searchResultTemplate: '<li><a href="{url}">{title}</a></li>',
      noResultsText: '<li class="yc-no-result">没有找到相关内容</li>',
      limit: 10,
      fuzzy: false
    });
  }
  var s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/simple-jekyll-search@1.10.0/dest/simple-jekyll-search.min.js';
  s.onload = init;
  document.head.appendChild(s);
})();
</script>

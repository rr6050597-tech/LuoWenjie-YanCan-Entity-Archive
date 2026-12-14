---
---
/* Extracted from _includes/custom-head.html (R2-1); loaded with defer. */
function ycOnReady(fn){if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',fn);}else{fn();}}

/* [1] Early language attribute sync */
  (function(){try{var l=localStorage.getItem('yc-lang')||'zh';if(['zh','en','ja','es'].indexOf(l)<0)l='zh';document.documentElement.setAttribute('data-yc-lang',l);document.documentElement.lang=l==='zh'?'zh-CN':l;}catch(e){document.documentElement.setAttribute('data-yc-lang','zh');}})();

/* [2] Reading progress bar (GPU scaleX only) */
  ycOnReady( function() {
    var bar = document.createElement("div");
    bar.id = "yc-progress-bar";
    document.body.prepend(bar);
    var ticking = false;
    function syncBar() {
      ticking = false;
      var h = document.documentElement;
      var ratio = Math.min(1, Math.max(0, h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1)));
      bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    window.addEventListener("scroll", function() {
      if (!ticking) { ticking = true; requestAnimationFrame(syncBar); }
    }, { passive: true });
    syncBar();
  });

/* [3] GLightbox init */
  ycOnReady( function() {
    if (window.GLightbox) { GLightbox({ selector: '.glightbox' }); }
  });

/* [4] Tocbot floating TOC for book reading pages */
  (function() {
    if (!/\/books\/[^/]+\/read\//.test(window.location.pathname)) return;
    function loadCss(href) {
      var l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = href;
      document.head.appendChild(l);
    }
    function loadJs(src, cb) {
      var s = document.createElement('script');
      s.src = src; s.onload = cb;
      document.head.appendChild(s);
    }
    function initToc() {
      if (!window.tocbot) return;
      var page = document.querySelector('.read-page');
      if (!page) return;
      var toc = document.createElement('nav');
      toc.id = 'yc-toc';
      toc.setAttribute('aria-label', '本页目录');
      page.parentNode.insertBefore(toc, page);
      tocbot.init({
        tocSelector: '#yc-toc',
        contentSelector: '.read-page',
        headingSelector: 'h2, h3, h4',
        hasInnerContainers: true
      });
    }
    ycOnReady( function() {
      loadCss('https://cdn.jsdelivr.net/npm/tocbot@4.36.8/dist/tocbot.css');
      loadJs('https://cdn.jsdelivr.net/npm/tocbot@4.36.8/dist/tocbot.min.js', initToc);
    });
  })();

/* [5] Dior-style scroll reveal (.yc-reveal; transient will-change + gentle batch stagger) */
  ycOnReady( function() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;
    // 注意：不要把 .books-grid（整个书单容器）加进来——手机端它约 2600px 高，在短视口里永远达不到可见比例；
    // .hero-full / .home-sec / .book-card / .work-card 由 [10] 专属动效模块接管（字距收拢、视差与封面错峰）。
    var targets = document.querySelectorAll(".manifesto, .sys-card, .tl-item, .prod, .biz-card, .home-foot, .books-list li, .book-covers figure, .book-detail h1, .book-detail h2, .book-desc, .book-meta, .bio-page h2, .bio-page p");
    function finishReveal(el) {
      el.classList.remove("yc-reveal-run");
      el.style.transitionDelay = "";
    }
    var io = new IntersectionObserver(function(entries) {
      var hits = [];
      entries.forEach(function(e) {
        if (e.isIntersecting) {
          hits.push(e.target);
        } else if (e.boundingClientRect.bottom <= 0) {
          e.target.classList.add("yc-visible");
          io.unobserve(e.target);
        }
      });
      hits.forEach(function(el, idx) {
        io.unobserve(el);
        var delay = Math.min(idx, 4) * 55;
        el.classList.add("yc-reveal-run");
        if (delay) el.style.transitionDelay = delay + "ms";
        var cleaned = false;
        function onEnd(ev) {
          if (cleaned || (ev && ev.target !== el)) return;
          cleaned = true;
          el.removeEventListener("transitionend", onEnd);
          finishReveal(el);
        }
        el.addEventListener("transitionend", onEnd);
        setTimeout(onEnd, delay + 960);
        requestAnimationFrame(function() { el.classList.add("yc-visible"); });
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -32px 0px" });
    targets.forEach(function(el) { el.classList.add("yc-reveal"); io.observe(el); });
  });

/* [6] YC MOTION 2 */
(function(){
  'use strict';
  var mq=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)');
  if((mq&&mq.matches)||!('IntersectionObserver' in window)) return;    // 减弱动效：全部静止，与现有处理一致

  /* ── 只在这几类页面生效；首页、/bio/ 已有自己的动效，不碰 ── */
  var path=location.pathname.replace(/index\.html$/,'').replace(/\/+$/,'')||'/';
  var BOOK=/^\/books\/[^\/]+$/, mode;
  if(path==='/books') mode='list';
  else if(BOOK.test(path)) mode='detail';
  else if(path==='/gallery'||/^\/works(\/|$)/.test(path)) mode='photo';
  else return;

  /* ── 可调参数（全部集中在这里）── */
  var STEP  ={book:70, photo:45, cover:0};   // 同一批进入视口时，相邻元素的错峰间隔 ms
  var CAP   ={book:4,  photo:5,  cover:0};   // 最多错峰几档（快速滑动时不会越排越晚）
  var EXEMPT={list:4,  photo:3,  detail:1};  // 首屏豁免：页面前几个元素不做入场（首屏不动）
  var SKIP='.rl-nav,header,nav,footer,.site-header,.site-footer,.hero-full,.bio-page,[data-yc-skip]';

  function isInline(el){return getComputedStyle(el).display==='inline';}   // inline 元素 transform 不生效
  function pathOf(a){try{return new URL(a.getAttribute('href'),location.href).pathname.replace(/\/+$/,'');}catch(e){return '';}}
  function slugsIn(el){var s={};[].forEach.call(el.querySelectorAll('a[href]'),function(a){var p=pathOf(a);if(BOOK.test(p))s[p]=1;});return Object.keys(s).length;}

  function init(){                                   // 等 DOM 解析完再发现元素（脚本在 <head> 里）
  var seen=new Set(), items=[];
  function push(el,kind){
    if(!el||seen.has(el)||el.closest(SKIP)||el.classList.contains('yc-reveal')||el.classList.contains('yc-book-stagger')||el.classList.contains('book-card')) return;  // 已被现有 Observer 或书封面墙管的不重复
    seen.add(el); items.push({el:el,kind:kind});
  }

  /* ── 发现要动的元素（按页面类型，不依赖 class 名）── */
  if(mode==='list'){
    // 书籍列表：每本书一张「卡」。优先整张卡（封面+书名一起），inline 链接则退回动封面图
    [].forEach.call(document.querySelectorAll('a[href]'),function(a){
      if(a.closest(SKIP)||!BOOK.test(pathOf(a))) return;
      var card=a.closest('li,figure,article');
      if(card&&!card.closest(SKIP)&&!isInline(card)&&slugsIn(card)===1) return push(card,'book');
      if(!isInline(a)) return push(a,'book');
      [].forEach.call(a.querySelectorAll('img'),function(im){push(im,'book');});
    });
  }else{
    // 书详情 / 图集 / 广告 / 杂志 / 影视：页面里的图片
    [].forEach.call(document.querySelectorAll('img'),function(im,idx){
      if(im.closest(SKIP)) return;
      if(im.offsetWidth>0&&im.offsetWidth<80) return;                    // 小图标不动
      var fig=im.closest('figure');
      var unit=(fig&&!fig.closest(SKIP)&&!isInline(fig))?fig:im;
      push(unit,(mode==='detail'&&items.length===0)?'cover':'photo');   // 详情页第一张图是封面
    });
  }
  if(!items.length) return;

  /* ── 首屏豁免 + 打上起始态 ── */
  var vh=window.innerHeight||800, ex=EXEMPT[mode], pending=[];
  items.forEach(function(it,i){
    var r=it.el.getBoundingClientRect();
    var inFirstFold=(i<ex)||(r.height>0&&r.top<vh*0.92&&r.bottom>0);
    if(inFirstFold) return;
    [].forEach.call(it.el.tagName==='IMG'?[it.el]:it.el.querySelectorAll('img'),function(im){
      if(im.decoding==='auto'||!im.decoding) im.decoding='async';         // 解码不占主线程；不改 loading 策略
    });
    it.el.classList.add('yc-m'); it.el.setAttribute('data-yc',it.kind);
    pending.push(it.el);
  });
  if(!pending.length) return;
  var remaining=new Set(pending), active=0, BUDGET=16;      // BUDGET：同时进行中的动画上限 = will-change 上限

  /* ── 工具：图片就绪后再出场（懒加载图不会「空框先动」）── */
  function imgsOf(el){return el.tagName==='IMG'?[el]:[].slice.call(el.querySelectorAll('img'));}
  function whenReady(el,fn){
    var wait=imgsOf(el).filter(function(i){return !(i.complete&&i.naturalWidth>0);});
    if(!wait.length) return fn();
    var n=wait.length,fired=false;
    function go(){if(fired)return;fired=true;fn();}
    wait.forEach(function(i){
      var f=function(){if(--n<=0)go();};
      i.addEventListener('load',f,{once:true});i.addEventListener('error',f,{once:true});
    });
    setTimeout(go,1500);                                                  // 兜底：慢网也不会一直藏着
  }

  /* ── 出场 / 收尾 ── */
  function done(el){
    el.classList.remove('yc-m','yc-in','yc-run');
    el.style.transition='';el.style.transitionDelay='';el.removeAttribute('data-yc');
    if(el._yca){el._yca=false;active--;}
  }
  function show(el,delay,instant){
    remaining.delete(el);
    if(instant||active>=BUDGET){                                        // 滑得很快、动画已满额：直接就位，不排队
      el.style.transition='none';el.classList.add('yc-in');requestAnimationFrame(function(){done(el);});return;
    }
    el._yca=true;active++;
    el.style.transitionDelay=delay+'ms';
    el.classList.add('yc-run');                                           // will-change 只在动画期间存在
    var fin=false;
    function end(e){
      if(fin||(e&&(e.target!==el||e.propertyName!=='opacity'))) return;
      fin=true;el.removeEventListener('transitionend',end);done(el);
    }
    el.addEventListener('transitionend',end);
    setTimeout(end,delay+1300);
    requestAnimationFrame(function(){el.classList.add('yc-in');});
  }

  /* ── 单个 Observer 管全部（304 张图也只有 1 个实例，进入后立即 unobserve）──
     threshold .08 + 底部内缩 6%：图真正露出来才动，瀑布流里高矮不一的图都能触发；
     接近现有 Observer（.12 / -40px），但对很高的图更宽容 */
  var lastY=window.pageYOffset||0;
  var io=new IntersectionObserver(function(entries){
    var hits=[],y=window.pageYOffset||0,jumped=Math.abs(y-lastY)>(window.innerHeight||800)*1.5;lastY=y;
    entries.forEach(function(e){
      if(e.isIntersecting) hits.push(e);
      else if(e.boundingClientRect.bottom<=0){io.unobserve(e.target);show(e.target,0,true);}   // 已滑过（锚点跳转/回退恢复）：直接就位
    });
    // 瀑布流 DOM 顺序是按列排的，所以按「视觉位置」排序：先上后下、同一行先左后右
    hits.sort(function(a,b){
      var ra=a.boundingClientRect,rb=b.boundingClientRect,ya=Math.round(ra.top/24),yb=Math.round(rb.top/24);
      return ya-yb||ra.left-rb.left;
    });
    if(jumped){                                                           // 大幅跳转（锚点/回到顶部/恢复滚动位置）：被跳过的直接就位，不留空白
      var gone=[];remaining.forEach(function(el){if(el.getBoundingClientRect().bottom<0)gone.push(el);});
      gone.forEach(function(el){io.unobserve(el);show(el,0,true);});
    }
    hits.forEach(function(e,i){
      var el=e.target,k=el.getAttribute('data-yc');
      io.unobserve(el);
      var d=Math.min(i,CAP[k]||0)*(STEP[k]||0);
      whenReady(el,function(){show(el,d,false);});
    });
  },{threshold:0.08,rootMargin:'0px 0px -6% 0px'});

  pending.forEach(function(el){io.observe(el);});
  }
  ycOnReady(init);
})();

/* [7] YC BOOK COVER SCROLL ZOOM */
(function(){
  'use strict';
  function init(){
  var path = location.pathname
    .replace(/index\.html$/, '')
    .replace(/\/+$/, '') || '/';
  /* 只匹配图书详情页，不匹配 /books/ */
  if (!/^\/books\/[^/]+$/.test(path)) return;
  /* 尊重系统减少动态效果的设置 */
  var mq = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)');
  if (mq && mq.matches) return;
  var root = document.documentElement;
  var figures = Array.prototype.slice.call(
    document.querySelectorAll('.book-covers figure')
  );
  if (!figures.length) return;
  var images = [];
  figures.forEach(function(figure){
    var image = figure.querySelector(
      '.book-cover-viewport img'
    );
    if (image) {
      images.push({
        figure: figure,
        image: image
      });
    }
  });
  if (!images.length) return;
  /* 核心参数 */
  var MIN_SCALE = 1.00;
  var MAX_SCALE = 1.10;
  /*
   * 滚动约 90% 屏幕高度时完成放大。
   * 回到顶部，进度回到 0。
   * 所有封面共享同一进度，双封面完全同步。
   */
  var SCROLL_DISTANCE = Math.max(
    320,
    (window.innerHeight || 800) * 0.9
  );
  var ticking = false;
  var lastScale = MIN_SCALE;
  function clamp(value, min, max){
    return Math.max(min, Math.min(max, value));
  }
  /*
   * motion2 / motion 入场保护：
   * 外层 figure 尚未完成入场时不启动缩放。
   */
  function entranceReady(figure){
    if (figure.classList.contains('yc-m')) {
      return false;
    }
    if (
      figure.classList.contains('yc-reveal') &&
      !figure.classList.contains('yc-visible')
    ) {
      return false;
    }
    return true;
  }
  function render(){
    ticking = false;
    /* Lightbox 打开时暂停，并复位 */
    if (root.classList.contains('yc-book-lightbox-open')) {
      images.forEach(function(item){
        item.image.style.setProperty(
          '--yc-cover-scale',
          '1'
        );
      });
      lastScale = MIN_SCALE;
      return;
    }
    var scrollY = window.pageYOffset ||
      document.documentElement.scrollTop || 0;
    var progress = clamp(
      scrollY / SCROLL_DISTANCE,
      0,
      1
    );
    var scale = MIN_SCALE +
      (MAX_SCALE - MIN_SCALE) * progress;
    lastScale = scale;
    images.forEach(function(item){
      /*
       * 入场动画尚未结束的封面保持原样。
       * 入场结束后，下一次滚动帧自然接管。
       */
      if (!entranceReady(item.figure)) return;
      item.image.style.setProperty(
        '--yc-cover-scale',
        scale.toFixed(4)
      );
    });
  }
  function requestUpdate(){
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(render);
  }
  /*
   * passive 监听：不阻塞手机原生滚动。
   * rAF 合并同一帧内的多次滚动事件。
   */
  window.addEventListener(
    'scroll',
    requestUpdate,
    { passive: true }
  );
  /*
   * motion2 / reveal 的入场结束时主动更新一次，
   * 避免入场结束后必须再次滚动才能接上缩放。
   */
  images.forEach(function(item){
    item.figure.addEventListener(
      'transitionend',
      requestUpdate
    );
  });
  /* 页面返回、窗口尺寸变化时重新计算 */
  window.addEventListener(
    'pageshow',
    requestUpdate,
    { passive: true }
  );
  window.addEventListener(
    'resize',
    function(){
      SCROLL_DISTANCE = Math.max(
        320,
        (window.innerHeight || 800) * 0.9
      );
      requestUpdate();
    },
    { passive: true }
  );
  /* Lightbox 关闭后恢复当前滚动位置的缩放 */
  var observer = new MutationObserver(function(){
    if (!root.classList.contains('yc-book-lightbox-open')) {
      requestUpdate();
    }
  });
  observer.observe(root, {
    attributes: true,
    attributeFilter: ['class']
  });
  /* 初始化：页面顶部从 1.00 开始 */
  images.forEach(function(item){
    item.image.style.setProperty(
      '--yc-cover-scale',
      '1'
    );
  });
  requestUpdate();
  }
  ycOnReady( init);
})();

/* [8] Multi-language switcher & legacy mobile menu */
(function(){
  var LANGS=['zh','en','ja','es'];
  var LABELS={zh:'中文',en:'EN',ja:'日本語',es:'ES'};
  var DICT={
    "home-manifesto":{zh:"<span class=\"m-line\">以文字记录思想，</span><span class=\"m-line\">以影像记录时代，</span><br class=\"m-br\"><span class=\"m-line\">以文化探索生命，</span><span class=\"m-line\">以气味连接记忆。</span>",en:"<span class=\"m-line\">Record thought in words,</span> <span class=\"m-line\">record the age in images —</span><br class=\"m-br\"><span class=\"m-line\">explore life through culture,</span> <span class=\"m-line\">and hold memory in scent.</span>",ja:"<span class=\"m-line\">言葉に思想を刻み、</span><span class=\"m-line\">映像に時代を映す。</span><br class=\"m-br\"><span class=\"m-line\">文化を通じて生を探求し、</span><span class=\"m-line\">香りに記憶を宿す。</span>",es:"<span class=\"m-line\">Registra el pensamiento en palabras,</span> <span class=\"m-line\">registra la época en imágenes:</span><br class=\"m-br\"><span class=\"m-line\">explora la vida a través de la cultura,</span> <span class=\"m-line\">y retiene la memoria en el aroma.</span>"},
    "home-sec-systems":{zh:"四大体系",en:"Four Pillars",ja:"4つの柱",es:"Cuatro Pilares"},
    "home-sec-works":{zh:"精选作品",en:"Selected Works",ja:"主要作品",es:"Obras Seleccionadas"},
    "home-sec-bio":{zh:"个人档案",en:"Profile",ja:"プロフィール",es:"Perfil"},
    "home-sec-fragrance":{zh:"炎灿香氛",en:"Yancan Fragrance",ja:"炎灿 フレグランス",es:"Fragancia Yancan"},
    "home-sec-biz":{zh:"品牌与商业合作",en:"Brand & Business",ja:"ブランド＆ビジネス",es:"Marca y Negocios"},
    "sys-1-title":{zh:"ROMA LUO 时尚与演艺",en:"ROMA LUO · Fashion & Performing Arts",ja:"ROMA LUO・ファッション＆パフォーミングアーツ",es:"ROMA LUO · Moda y Artes Escénicas"},
    "sys-1-desc":{zh:"DIOR HOMME 首秀开场、VERSACE、GQ、时装周，电影《地下香》。",en:"DIOR HOMME debut opener, VERSACE, GQ, Fashion Week — and the film Underground Fragrance.",ja:"DIOR HOMME デビューショーのオープニング、VERSACE、GQ、ファッションウィーク、そして映画《地下香》。",es:"Apertura del debut de DIOR HOMME, VERSACE, GQ, Semana de la Moda y la película Underground Fragrance."},
    "sys-2-title":{zh:"ROMA LUO 文学与出版",en:"ROMA LUO · Literature & Publishing",ja:"ROMA LUO・文学＆出版",es:"ROMA LUO · Literatura y Publicaciones"},
    "sys-2-desc":{zh:"《兔儿神》系列与《与兔儿神对话》。",en:"The Rabbit God series and Dialogues with Tu'er Shen.",ja:"《兎児神》シリーズと《与兎児神対話》。",es:"La serie El Dios Conejo y Diálogos con Tu'er Shen."},
    "sys-3-title":{zh:"罗文杰讲系列",en:"Roma Luo Lecture Series",ja:"「罗文杰讲」シリーズ",es:"Serie de Conferencias de Roma Luo"},
    "sys-3-desc":{zh:"已出版 · 《罗文杰讲高岛易断》《罗文杰讲药师经》<br>已完稿 · 《罗文杰讲萨满》（三卷）《罗文杰讲显化》《罗文杰讲神道教》《罗文杰讲道德经》《罗文杰讲风水》《罗文杰讲宠物风水学》《罗文杰讲颜面格局》<br>撰写中 · 《罗文杰讲八字》",en:"Published · Roma Luo on the Takashima Ekidan · Roma Luo on the Medicine Buddha Sutra<br>Completed · Roma Luo on Shamanism (3 vols.) · Roma Luo on Manifestation · Roma Luo on Shinto · Roma Luo on the Daodejing · Roma Luo on Feng Shui · Roma Luo on Pet Feng Shui · Roma Luo on Facial Patterns<br>In preparation · Roma Luo on BaZi",ja:"既刊 · 《羅文傑講高島易断》《羅文傑講薬師経》<br>脱稿済み · 《羅文傑講薩満》（全3巻）《羅文傑講顕化》《羅文傑講神道教》《羅文傑講道徳経》《羅文傑講風水》《羅文傑講ペット風水学》《羅文傑講顔面格局》<br>執筆中 · 《羅文傑講八字》",es:"Publicados · Roma Luo sobre el Takashima Ekidan · Roma Luo sobre el Sutra del Buda de la Medicina<br>Completados · Roma Luo sobre el chamanismo (3 vols.) · Roma Luo sobre la manifestación · Roma Luo sobre el sintoísmo · Roma Luo sobre el Daodejing · Roma Luo sobre el feng shui · Roma Luo sobre el feng shui para mascotas · Roma Luo sobre el patrón facial<br>En preparación · Roma Luo sobre el BaZi"},
    "sys-4-title":{zh:"炎灿 YANCAN 东方香氛",en:"YANCAN Oriental Fragrance",ja:"炎灿 YANCAN オリエンタルフレグランス",es:"Fragancia Oriental YANCAN"},
    "sys-4-desc":{zh:"兔儿神香囊、妲己香囊、米缸香囊。",en:"Rabbit God sachet, Daji sachet, Rice Jar sachet.",ja:"兔儿神サシェ、妲己サシェ、米甕サシェ。",es:"Saquito del Dios Conejo, saquito de Daji, saquito del Tarro de Arroz."},
    "wk-fashion-title":{zh:"个人时尚大片",en:"Fashion Editorials",ja:"パーソナル・ファッション・エディトリアル",es:"Editoriales de Moda"},
    "wk-fashion-name":{zh:"时尚大片",en:"Fashion Editorial",ja:"ファッション・エディトリアル",es:"Editorial de Moda"},
    "wk-film-title":{zh:"电影《地下香》",en:"The Film Underground Fragrance",ja:"映画《地下香》",es:"La Película Underground Fragrance"},
    "wk-fragrance-title":{zh:"炎灿香氛",en:"Yancan Fragrance",ja:"炎灿 フレグランス",es:"Fragancia Yancan"},
    "wk-fragrance-name":{zh:"炎灿香氛",en:"Yancan Fragrance",ja:"炎灿 フレグランス",es:"Fragancia Yancan"},
    "tl-2012":{zh:"签约龙腾精英，入选 MDC NEW FACE。",en:"Signed with Longteng Elite; named MDC NEW FACE.",ja:"龍騰精英と契約、MDC NEW FACE に選出。",es:"Contratado por Longteng Elite; nombrado MDC NEW FACE."},
    "tl-2013":{zh:"DIOR HOMME 中国北京首秀开场模特。",en:"Opened the DIOR HOMME Beijing debut show.",ja:"DIOR HOMME 中国・北京デビューショーでオープニングモデルを務める。",es:"Modelo de apertura del desfile debut de DIOR HOMME en Pekín."},
    "tl-2015":{zh:"主演《地下香》，威尼斯日 Fedeora 最佳影片奖。",en:"Starred in Underground Fragrance — Fedeora Best Film, Venice Days.",ja:"《地下香》に主演。ヴェネチア・デイズにて Fedeora 最優秀作品賞を受賞。",es:"Protagonista de Underground Fragrance — premio Fedeora a la mejor película en Venice Days."},
    "tl-2018":{zh:"创立哈尔滨莱亚文化传媒。",en:"Founded Harbin Laiya Culture Media.",ja:"ハルビン莱亜文化メディアを設立。",es:"Fundación de Harbin Laiya Culture Media."},
    "tl-2022":{zh:"创立甜蜜天津智能科技有限公司。",en:"Founded Tianmi Tianjin Intelligent Technology Co., Ltd.",ja:"甜蜜天津智能科技有限公司を設立。",es:"Fundación de Tianmi Tianjin Intelligent Technology Co., Ltd."},
    "tl-2023":{zh:"泰国清迈白牛洞寺出家。",en:"Ordained at Bainiudong Temple in Chiang Mai, Thailand.",ja:"タイ・チェンマイの白牛洞寺で出家。",es:"Ordenado en el templo Bainiudong de Chiang Mai, Tailandia."},
    "tl-2026":{zh:"六本书出版；《罗文杰讲》系列与《兔儿神日历》上线；创立炎灿东方香氛品牌。",en:"Six books published; the Roma Luo Lecture Series and the Rabbit God Calendar launched; founded the Yancan fragrance brand.",ja:"著書6冊を刊行、「羅文傑講」シリーズと「兔児神カレンダー」を開始、東洋フレグランスブランド「炎灿」を創設。",es:"Seis libros publicados; lanzamiento de la serie de conferencias Roma Luo y del calendario del Dios Conejo; fundación de la marca de fragancias Yancan."},
    "bio-link":{zh:"完整履历 →",en:"Full Biography →",ja:"全経歴を見る →",es:"Biografía completa →"},
    "bio-h1":{zh:"罗文杰（炎灿）个人简介",en:"Roma Luo (Yan Can) — Personal Profile",ja:"罗文杰（炎灿）プロフィール",es:"Roma Luo (Yan Can) — Perfil Personal"},
    "bio-p-1":{zh:"罗文杰，笔名炎灿，1993年11月13日生于黑龙江省虎林市，身高188厘米，现居深圳、广州与温哥华。跨界文化创业者、作家、前国际超模。",en:"Roma Luo, pen name Yan Can, was born on 13 November 1993 in Hulin, Heilongjiang, China. He is 188 cm tall and now lives in Shenzhen, Guangzhou and Vancouver. A cross-disciplinary cultural entrepreneur, writer, and former international supermodel.",ja:"罗文杰、ペンネームは炎灿。1993年11月13日、中国黒竜江省虎林市生まれ、身長188cm。現在は深圳、広州、バンクーバーを拠点に活動する、多領域で活躍する文化起業家、作家、元インターナショナル・トップモデル。",es:"Roma Luo, con seudónimo Yan Can, nació el 13 de noviembre de 1993 en Hulin, Heilongjiang, China. Mide 188 cm de altura y actualmente vive en Shenzhen, Cantón y Vancouver. Emprendedor cultural interdisciplinario, escritor y antiguo supermodelo internacional."},
    "bio-sec-1":{zh:"时尚与演艺生涯",en:"Fashion & Performing Arts",ja:"ファッション・芸能キャリア",es:"Moda y Artes Escénicas"},
    "bio-p-2":{zh:"2012年签约龙腾精英，入选MDC全球模特榜单NEW FACE。2013年4月担任DIOR HOMME中国北京首秀开场模特，曾为VERSACE及中国国际时装周走秀，登上 GQ、时尚先生、时尚芭莎，代言三星、速写、AGATHA 等品牌。2015年主演电影《地下香》（永乐），影片入围第72届威尼斯电影节“威尼斯日”单元，获该单元Fedeora最佳影片奖。",en:"In 2012 he signed with Longteng Elite and was named MDC NEW FACE. In April 2013 he opened the DIOR HOMME debut show in Beijing, China, and went on to walk for VERSACE and China Fashion Week, appearing in GQ, Esquire and Harper's Bazaar, and fronting campaigns for Samsung, SUXI and AGATHA, among other brands. In 2015 he starred as Yong Le in the film Underground Fragrance, which was selected for the Venice Days section of the 72nd Venice International Film Festival and won the section's Fedeora Best Film award.",ja:"2012年に龙腾精英と契約し、MDCのグローバルモデルランキング「NEW FACE」に選出される。2013年4月、DIOR HOMMEの中国・北京初ショーでオープニングモデルを務め、VERSACEや中国国際ファッションウィークのランウェイに登場。GQ、时尚先生、时尚芭莎などの雑誌を飾り、三星、速写、AGATHAなど数々のブランドの顔となった。2015年には映画《地下香》で永楽役として主演した。同作は第72回ヴェネチア国際映画祭「ヴェネチア・デイズ」部門に選出され、同部門のFedeora最優秀作品賞を受賞した。",es:"En 2012 firmó con Longteng Elite y fue nombrado MDC NEW FACE. En abril de 2013 abrió el desfile debut de DIOR HOMME en Pekín, China, y desfiló para VERSACE y la Semana de la Moda de China. Ha aparecido en GQ, Esquire y Harper's Bazaar, además de protagonizar campañas para Samsung, SUXI y AGATHA, entre otras marcas. En 2015 protagonizó el papel de Yong Le en la película Underground Fragrance, seleccionada para la sección Venice Days del 72.° Festival Internacional de Cine de Venecia, donde ganó el premio Fedeora a la mejor película de dicha sección."},
    "bio-sec-2":{zh:"商业构建与品牌运营",en:"Business & Brand Building",ja:"ビジネス構築とブランド運営",es:"Negocios y Desarrollo de Marca"},
    "bio-p-3":{zh:"2018年6月创立哈尔滨莱亚文化传媒。2026年创立东方文化与香氛品牌“炎灿”，推出兔儿神香囊、否极泰来香囊。",en:"In June 2018 he founded Harbin Laiya Culture Media. In 2026 he founded Yan Can, an Oriental culture and fragrance brand, launching the Rabbit God sachet and the Fortune Turns sachet.",ja:"2018年6月、哈尔滨莱亚文化传媒を創業。2026年には東洋文化とフレグランスのブランド「炎灿」を立ち上げ、兔儿神サシェ、「否極泰来」サシェを発表。",es:"En junio de 2018 fundó Harbin Laiya Culture Media. En 2026 fundó Yan Can, una marca de cultura oriental y fragancias, lanzando el saquito aromático del Dios Conejo y el saquito aromático de la Buena Fortuna."},
    "bio-sec-3":{zh:"文学创作与文化数字保育",en:"Writing & Digital Cultural Preservation",ja:"文学創作と文化的デジタル保存",es:"Creación Literaria y Conservación Cultural Digital"},
    "bio-p-4":{zh:"著有《兔儿神》与《兔儿神2》，已在海外及数字阅读平台出版。创办独立文化档案网站，主理《兔儿神日历》。毕业于不列颠哥伦比亚大学（UBC）哲学系，获硕士学位。",en:"He is the author of The Rabbit God and The Rabbit God 2, published overseas and on digital reading platforms. He founded an independent cultural archive website and curates the Rabbit God Calendar. He holds a master's degree in philosophy from the University of British Columbia (UBC).",ja:"著書に《兔儿神》《兔儿神2》があり、海外およびデジタル読書プラットフォームで刊行されている。独立系文化アーカイブサイトを創設し、《兔儿神日历》を主宰している。ブリティッシュコロンビア大学（UBC）哲学科を卒業し、硕士号を取得した。",es:"Es autor de El Dios Conejo y El Dios Conejo 2, publicados en el extranjero y en plataformas de lectura digital. Fundó un sitio web de archivo cultural independiente y dirige el Calendario del Dios Conejo. Tiene una maestría en Filosofía por la Universidad de la Columbia Británica (UBC)."},
    "bio-sec-4":{zh:"玄学研习与生活美学",en:"Metaphysics & the Art of Living",ja:"玄学の研鑽と生活美学",es:"Estudio de la Metafísica y Estética de la Vida"},
    "bio-p-5":{zh:"研习中国传统玄学与古典哲学，擅长八字、六爻、相面、风水、先天八卦与《高岛易断》。承鸠摩罗什译经文风，尚侘寂之美，精通芳香疗法。",en:"He studies traditional Chinese metaphysics and classical philosophy, specialising in BaZi, Liu Yao (Six Lines), physiognomy, Feng Shui, the Xiantian Bagua and the Takashima Ekidan (《高岛易断》). His prose follows the translation style of Kumarajiva; he cherishes the beauty of wabi-sabi and is skilled in aromatherapy.",ja:"中国の伝統玄学と古典哲学を研鑽し、八字、六爻、人相、風水、先天八卦、《高岛易断》を得意とする。鳩摩羅什の経典翻訳の文体を受け継ぎ、侘び寂びの美を尊び、アロマセラピーに精通している。",es:"Estudia la metafísica tradicional china y la filosofía clásica, especializado en BaZi, Liu Yao (Seis Líneas), fisonomía, Feng Shui, el Xiantian Bagua y el Takashima Ekidan (《高岛易断》). Su prosa sigue el estilo de traducción de Kumarajiva; valora la belleza del wabi-sabi y es experto en aromaterapia."},
    "bio-books":{zh:"查看著作 →",en:"View All Books →",ja:"著作一覧へ →",es:"Ver Obras →"},
    "bio-home":{zh:"返回首页",en:"Back to Home",ja:"ホームに戻る",es:"Volver al Inicio"},
    "fragrance-buy":{zh:"抖音商城购买 →",en:"Buy on Douyin Mall →",ja:"抖音モールで購入 →",es:"Comprar en Douyin Mall →"},
    "biz-1-title":{zh:"出版合作",en:"Publishing",ja:"出版提携",es:"Publicaciones"},
    "biz-1-desc":{zh:"已出版 6 本，另有待出版与撰写中作品。",en:"Six books published, with more forthcoming and in preparation.",ja:"既刊6冊。ほかに刊行予定・執筆中の作品あり。",es:"Seis libros publicados, con más obras próximas y en preparación."},
    "biz-2-title":{zh:"媒体与商务联系",en:"Media & Business",ja:"メディア・ビジネスのお問い合わせ",es:"Prensa y Negocios"},
    "biz-2-desc":{zh:"请通过微信公众号“兔儿神胡天保”或 Instagram @luoyancan 联系。",en:"Please contact us via the WeChat Official Account “兔儿神胡天保” or Instagram @luoyancan.",ja:"WeChat公式アカウント「兔儿神胡天保」または Instagram @luoyancan よりお問い合わせください。",es:"Póngase en contacto a través de la cuenta oficial de WeChat \"兔儿神胡天保\" o en Instagram @luoyancan."},
    "foot-archive":{zh:"档案",en:"Archive",ja:"アーカイブ",es:"Archivo"},
    "auth-title":{zh:"权威链接",en:"Authoritative Links",ja:"公式リンク",es:"Enlaces oficiales"},
    "foot-books":{zh:"全部著作",en:"All Books",ja:"全著作",es:"Todos los libros"},
    "books-h1":{zh:"著作",en:"Books",ja:"著作",es:"Libros"},
    "books-sec-pub":{zh:"已出版",en:"Published",ja:"既刊",es:"Publicados"},
    "books-foot-bio":{zh:"完整履历 →",en:"Full Biography →",ja:"全経歴を見る →",es:"Biografía completa →"},
    "books-foot-faq":{zh:"常见问题 →",en:"FAQ →",ja:"よくある質問 →",es:"Preguntas frecuentes →"},
    "books-search-ph":{zh:"搜书名、ISBN、问题…",en:"Search titles, ISBNs, questions…",ja:"書名・ISBN・質問を検索…",es:"Buscar títulos, ISBN, preguntas…"},
    "faq-h1":{zh:"常见问题 · FAQ — 罗文杰炎灿 (Roma Luo)",en:"FAQ — Roma Luo",ja:"よくある質問 · FAQ — 罗文杰炎灿 (Roma Luo)",es:"FAQ — Roma Luo"},
    "faq-intro":{zh:"以下为关于罗文杰炎灿及其图书的常见问题。Frequently asked questions about Roma Luo (罗文杰炎灿) and his books.",en:"Frequently asked questions about Roma Luo and his books.",ja:"罗文杰炎灿およびその著作に関するよくあるご質問。",es:"Preguntas frecuentes sobre Roma Luo y sus libros."},
    "faq-search-ph":{zh:"搜书名、ISBN、问题…",en:"Search titles, ISBNs, questions…",ja:"書名・ISBN・質問を検索…",es:"Buscar títulos, ISBN, preguntas…"},
    "faq-q1":{zh:"Who is Roma Luo? / 罗文杰炎灿是谁？",en:"Who is Roma Luo?",ja:"Roma Luo（羅文杰炎燦）とは？",es:"¿Quién es Roma Luo?"},
    "faq-q2":{zh:"What books has Roma Luo written? / Roma Luo 写过哪些书？",en:"What books has Roma Luo written?",ja:"Roma Luo の著書にはどのようなものがありますか？",es:"¿Qué libros ha escrito Roma Luo?"},
    "faq-q3":{zh:"Where can I buy the books? / 在哪里可以购买这些书？",en:"Where can I buy the books?",ja:"書籍はどこで購入できますか？",es:"¿Dónde puedo comprar los libros?"},
    "faq-q4":{zh:"What are the three sacred dates of the Rabbit God? / 兔儿神三个日子是哪三天？",en:"What are the three sacred dates of the Rabbit God?",ja:"兔儿神の「三つの聖日」とはいつのことですか？",es:"¿Cuáles son las tres fechas sagradas del Dios Conejo?"},
    "faq-q5":{zh:"What is the Rabbit God Calendar? / 什么是兔儿神日历？",en:"What is the Rabbit God Calendar?",ja:"《兔儿神日历》とは何ですか？",es:"¿Qué es el calendario del Dios Conejo?"},
    "nav-home":{zh:"首页",en:"Home",ja:"ホーム",es:"Inicio"},
    "nav-books":{zh:"著作",en:"Books",ja:"著作",es:"Libros"},
    "nav-film":{zh:"影视",en:"Film & TV",ja:"映画・映像",es:"Cine y TV"},
    "nav-ads":{zh:"广告",en:"Advertising",ja:"広告",es:"Publicidad"},
    "nav-magazine":{zh:"杂志",en:"Magazine",ja:"雑誌",es:"Revista"},
    "nav-gallery":{zh:"图集",en:"Gallery",ja:"ギャラリー",es:"Galería"},
    "nav-bio":{zh:"履历",en:"Biography",ja:"経歴",es:"Biografía"},
    "nav-faq":{zh:"常见问题",en:"FAQ",ja:"よくある質問",es:"FAQ"},
    "nav-fragrance":{zh:"炎灿香氛",en:"Yancan Fragrance",ja:"炎灿 フレグランス",es:"Fragancia Yancan"},
    "nav-menu":{zh:"目录",en:"Menu",ja:"メニュー",es:"Menú"},
    "film-h1":{zh:"影视",en:"Film & TV",ja:"映画・映像",es:"Cine y Televisión"},
    "film-h2-underground":{zh:"《地下香》",en:"Underground Fragrance",ja:"《地下香》",es:"《地下香》"},
    "film-p-underground":{zh:"2015年，罗文杰跨界大银幕，在影片《地下香》中担纲男主角，饰演“永乐”一角；该片入围第72届威尼斯电影节“威尼斯日”单元，并获该单元 Fedeora 最佳影片奖（奖项属于影片）。",en:"In 2015, Roma Luo crossed over to the big screen, taking the male lead as Yong Le in Underground Fragrance. The film was selected for the Venice Days section of the 72nd Venice International Film Festival and won the section's Fedeora Best Film award (the award belongs to the film).",ja:"2015年、罗文杰は映画界に進出し、《地下香》で永乐役として主演を務めた。同作は第72回ヴェネチア国際映画祭「ヴェネチア・デイズ」部門に選出され、同部門のFedeora最優秀作品賞を受賞した（賞は映画作品のものです）。",es:"En 2015, Roma Luo dio el salto a la gran pantalla interpretando al protagonista Yong Le en la película Underground Fragrance. La cinta fue seleccionada para la sección Venice Days del 72.° Festival Internacional de Cine de Venecia y ganó el premio Fedeora a la mejor película de la sección (el premio pertenece a la película)."},
    "film-video-cap":{zh:"2016 年第 18 届台北电影节官方预告",en:"Official trailer, 18th Taipei Film Festival, 2016",ja:"2016年 第18回台北映画祭公式予告編",es:"Tráiler oficial, 18.° Festival de Cine de Taipéi, 2016"},
    "film-meta":{zh:"2015 年，DCP，彩色，75 分钟，法国 / 中国。导演鹏飞，罗文杰饰演北漂青年永乐。影片入围第 72 届威尼斯电影节“威尼斯日”单元，并获该单元 Fedeora 最佳影片奖（奖项属于影片），并获 2015 年芝加哥国际电影节金雨果最佳影片奖，入围釜山影展。",en:"2015. DCP, colour, 75 min, France / China. Directed by Peng Fei; Roma Luo plays Yong Le, a young drifter in Beijing. The film was selected for the Venice Days section of the 72nd Venice International Film Festival and won the section's Fedeora Best Film award (the award belongs to the film), won the Gold Hugo for Best Film at the 2015 Chicago International Film Festival, and was selected for the Busan International Film Festival.",ja:"2015年、DCP、カラー、75分、フランス / 中国。監督は鹏飞、罗文杰は北漂の青年・永乐を演じた。同作は第72回ヴェネチア国際映画祭「ヴェネチア・デイズ」部門に選出され、同部門のFedeora最優秀作品賞を受賞し（賞は映画作品のものです）、2015年シカゴ国際映画祭で金雨果最優秀作品賞を受賞、釜山国際映画祭にも出品された。",es:"2015. DCP, color, 75 min, Francia / China. Dirigida por Peng Fei; Roma Luo interpreta a Yong Le, un joven vagabundo en Pekín. La película fue seleccionada para la sección Venice Days del 72.° Festival Internacional de Cine de Venecia y ganó el premio Fedeora a la mejor película de la sección (el premio pertenece a la película), obtuvo el Hugo de Oro a la mejor película en el Festival Internacional de Cine de Chicago de 2015 y fue seleccionada para el Festival Internacional de Cine de Busan."},
    "film-h2-talkshow":{zh:"《今晚80后脱口秀》",en:"Tonight's Post-80s Talk Show",ja:"《今晚80后脱口秀》",es:"《今晚80后脱口秀》"},
    "film-p-talkshow":{zh:"罗文杰曾参与《今晚80后脱口秀》。",en:"Roma Luo appeared on Tonight's Post-80s Talk Show.",ja:"罗文杰は《今晚80后脱口秀》に出演した。",es:"Roma Luo apareció en Tonight's Post-80s Talk Show."},
    "film-h2-venice":{zh:"威尼斯 · 2015",en:"Venice · 2015",ja:"ヴェネチア · 2015",es:"Venecia · 2015"},
    "film-cap-redcarpet":{zh:"2015年威尼斯电影节红毯",en:"Red carpet, Venice Film Festival 2015",ja:"2015年ヴェネチア国際映画祭 レッドカーペット",es:"Alfombra roja, Festival de Cine de Venecia 2015"},
    "film-cap-photocall":{zh:"2015年威尼斯电影节拍照环节",en:"Photocall, Venice Film Festival 2015",ja:"2015年ヴェネチア国際映画祭 フォトコール",es:"Sesión fotográfica, Festival de Cine de Venecia 2015"},
    "film-cap-still":{zh:"《地下香》剧照",en:"Still from Underground Fragrance",ja:"《地下香》劇中スチール",es:"Fotograma de Underground Fragrance"},
    "film-meta-photos":{zh:"照片点开放大。更多影视剧照与视频陆续补充。",en:"Tap a photo to enlarge. More stills and videos coming soon.",ja:"写真をクリックすると拡大表示されます。スチールや映像は順次追加予定です。",es:"Toca una foto para ampliarla. Próximamente más fotogramas y vídeos."},
    "film-nav-home":{zh:"← 返回首页",en:"← Back to Home",ja:"← ホームに戻る",es:"← Volver al Inicio"},
    "film-nav-ads":{zh:"广告 →",en:"Advertising →",ja:"広告 →",es:"Publicidad →"},
    "film-nav-mag":{zh:"杂志 →",en:"Magazine →",ja:"雑誌 →",es:"Revistas →"},
    "film-lightbox-close":{zh:"关闭",en:"Close",ja:"閉じる",es:"Cerrar"},
    "mag-h1":{zh:"杂志",en:"Magazine",ja:"雑誌",es:"Revista"},
    "mag-lead":{zh:"Magazine · 时尚杂志",en:"Magazine",ja:"マガジン",es:"Revista"},
    "mag-intro":{zh:"罗文杰频繁亮相 GQ、时尚先生、时尚芭莎等顶尖时尚杂志。",en:"Roma Luo frequently appears in top fashion magazines such as GQ, Esquire and Harper's Bazaar.",ja:"罗文杰は GQ、时尚先生、时尚芭莎などのトップファッション誌にたびたび登場している。",es:"Roma Luo aparece frecuentemente en revistas de moda de primer nivel como GQ, Esquire y Harper's Bazaar."},
    "mag-sec-list":{zh:"杂志",en:"Magazines",ja:"雑誌",es:"Revistas"},
    "mag-list-1":{zh:"GQ",en:"GQ",ja:"GQ",es:"GQ"},
    "mag-list-2":{zh:"时尚先生",en:"时尚先生",ja:"时尚先生",es:"时尚先生"},
    "mag-list-3":{zh:"时尚芭莎",en:"时尚芭莎",ja:"时尚芭莎",es:"时尚芭莎"},
    "mag-list-4":{zh:"时尚芭莎男士版",en:"时尚芭莎男士版",ja:"时尚芭莎男士版",es:"时尚芭莎男士版"},
    "mag-sec-gallery":{zh:"组图",en:"Photo Sets",ja:"写真ギャラリー",es:"Galerías"},
    "mag-ph":{zh:"杂志组图待补充",en:"Magazine photos coming soon",ja:"雑誌の写真は近日追加予定",es:"Fotos de revistas próximamente"},
    "mag-meta":{zh:"杂志组图陆续上线，敬请期待。",en:"Magazine photo sets will be published here as they arrive — stay tuned.",ja:"雑誌の写真は順次公開予定です。どうぞお楽しみに。",es:"Las galerías de fotos de revistas se publicarán aquí a medida que estén disponibles; manténgase atento."},
    "mag-nav-home":{zh:"← 返回首页",en:"← Back to Home",ja:"← ホームに戻る",es:"← Volver al inicio"},
    "mag-nav-film":{zh:"影视 →",en:"Film & TV →",ja:"映画・映像 →",es:"Cine y Televisión →"},
    "mag-nav-ads":{zh:"广告 →",en:"Advertising →",ja:"広告 →",es:"Publicidad →"}
  };
  var HTML_KEYS={"home-manifesto":1,"sys-3-desc":1};
  function ycGetLang(){try{return localStorage.getItem('yc-lang')||'zh';}catch(e){return 'zh';}}
  function ycApplyLang(lang){
    document.documentElement.setAttribute('data-yc-lang',lang);
    document.documentElement.lang=lang==='zh'?'zh-CN':lang;
    var els=document.querySelectorAll('[data-i18n]');
    for(var i=0;i<els.length;i++){
      var k=els[i].getAttribute('data-i18n');
      var v=DICT[k]&&DICT[k][lang];
      if(v==null)continue;
      if(HTML_KEYS[k]){els[i].innerHTML=v;}else{els[i].textContent=v;}
    }
    var bts=document.querySelectorAll('[data-book-title]');
    for(var t=0;t<bts.length;t++){
      var bel=bts[t];
      if(!bel.getAttribute('data-title-zh')){bel.setAttribute('data-title-zh',bel.textContent);}
      var bzh=bel.getAttribute('data-title-zh');
      var bv=lang==='zh'?bzh:(bel.getAttribute('data-title-'+lang)||bzh);
      bel.textContent=bv;
    }
    var bh1=document.querySelector('.book-detail h1[data-book-title]');
    var ben=document.querySelector('.book-detail .book-en');
    if(bh1&&ben){ben.style.display=(ben.textContent.trim()===bh1.textContent.trim())?'none':'';}
    var phs=document.querySelectorAll('[data-i18n-ph]');
    for(var j=0;j<phs.length;j++){
      var k2=phs[j].getAttribute('data-i18n-ph');
      var v2=DICT[k2]&&DICT[k2][lang];
      if(v2!=null)phs[j].setAttribute('placeholder',v2);
    }
    var btns=document.querySelectorAll('[data-yc-lang-btn]');
    for(var b=0;b<btns.length;b++){btns[b].setAttribute('aria-pressed',btns[b].getAttribute('data-yc-lang-btn')===lang?'true':'false');}
    try{localStorage.setItem('yc-lang',lang);}catch(e){}
    try{document.dispatchEvent(new Event('yc-lang-changed'));}catch(e){}
  }
  function ycSetLang(lang){if(LANGS.indexOf(lang)<0)return;ycApplyLang(lang);}
  window.ycSetLang=ycSetLang;
  function ycBuildSwitcher(extraCls){
    var wrap=document.createElement('div');
    wrap.className='yc-lang-switch'+(extraCls?' '+extraCls:'');
    wrap.setAttribute('role','group');
    wrap.setAttribute('aria-label','Language / 语言 / 言語 / Idioma');
    LANGS.forEach(function(l){
      var btn=document.createElement('button');
      btn.type='button';
      btn.setAttribute('data-yc-lang-btn',l);
      btn.setAttribute('aria-pressed','false');
      btn.textContent=LABELS[l];
      btn.addEventListener('click',function(){ycSetLang(l);});
      wrap.appendChild(btn);
    });
    return wrap;
  }
  function ycBuildLangDropdown(){
    var wrap=document.createElement('div');
    wrap.className='yc-lang-dropdown';
    var btn=document.createElement('button');
    btn.type='button';
    btn.className='yc-lang-dropbtn';
    btn.setAttribute('aria-haspopup','true');
    btn.setAttribute('aria-expanded','false');
    var lbl=document.createElement('span');
    lbl.textContent='语言';
    var caret=document.createElement('span');
    caret.className='yc-lang-caret';
    caret.setAttribute('aria-hidden','true');
    caret.textContent='▾';
    btn.appendChild(lbl);
    btn.appendChild(caret);
    var menu=document.createElement('div');
    menu.className='yc-lang-menu';
    menu.setAttribute('role','menu');
    LANGS.forEach(function(l){
      var b=document.createElement('button');
      b.type='button';
      b.className='yc-lang-opt';
      b.setAttribute('data-yc-lang-btn',l);
      b.setAttribute('aria-pressed','false');
      b.setAttribute('role','menuitem');
      b.textContent=LABELS[l];
      b.addEventListener('click',function(){ycSetLang(l);closeDrop();});
      menu.appendChild(b);
    });
    function closeDrop(){wrap.classList.remove('open');btn.setAttribute('aria-expanded','false');}
    btn.addEventListener('click',function(e){e.stopPropagation();var open=wrap.classList.toggle('open');btn.setAttribute('aria-expanded',open?'true':'false');});
    document.addEventListener('click',function(e){if(!wrap.contains(e.target))closeDrop();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')closeDrop();});
    wrap.appendChild(btn);
    wrap.appendChild(menu);
    return wrap;
  }
  ycOnReady(function(){
    var headerInner=document.querySelector('.site-header-inner');
    var langDrop=ycBuildLangDropdown();
    if(headerInner){headerInner.insertBefore(langDrop,headerInner.firstChild);}
    else{var tg=document.querySelector('.theme-toggle');if(tg&&tg.parentNode){tg.parentNode.insertBefore(langDrop,tg);}}
    var btn=document.createElement('button');
    btn.className='yc-menu-btn';
    btn.type='button';
    btn.setAttribute('aria-label','目录 Menu');
    var burger=document.createElement('span');
    burger.className='yc-burger';
    burger.setAttribute('aria-hidden','true');
    for(var bi=0;bi<3;bi++){burger.appendChild(document.createElement('i'));}
    btn.appendChild(burger);
    var backdrop=document.createElement('div');
    backdrop.className='yc-menu-backdrop';
    var panel=document.createElement('nav');
    panel.className='yc-menu-panel';
    panel.setAttribute('aria-label','目录');
    var closeRow=document.createElement('div');
    closeRow.className='yc-menu-close';
    var closeBtn=document.createElement('button');
    closeBtn.type='button';
    closeBtn.setAttribute('aria-label','关闭 Close');
    closeBtn.textContent='×';
    closeRow.appendChild(closeBtn);
    panel.appendChild(closeRow);
    panel.appendChild(ycBuildSwitcher('yc-lang-panel'));
    var items=[['/','nav-home'],['/books/','nav-books'],['/works/film/','nav-film'],['/works/ads/','nav-ads'],['/works/magazine/','nav-magazine'],['/gallery/','nav-gallery'],['/bio/','nav-bio'],['/faq/','nav-faq'],['/#fragrance','nav-fragrance']];
    items.forEach(function(it){
      var a=document.createElement('a');
      a.className='yc-menu-item';
      a.href=it[0];
      var sp=document.createElement('span');
      sp.setAttribute('data-i18n',it[1]);
      a.appendChild(sp);
      a.addEventListener('click',function(){closeMenu();});
      panel.appendChild(a);
    });
    function openMenu(){panel.classList.add('open');backdrop.classList.add('open');document.body.style.overflow='hidden';}
    function closeMenu(){panel.classList.remove('open');backdrop.classList.remove('open');document.body.style.overflow='';}
    btn.addEventListener('click',function(){if(panel.classList.contains('open')){closeMenu();}else{openMenu();}});
    closeBtn.addEventListener('click',closeMenu);
    backdrop.addEventListener('click',closeMenu);
    document.addEventListener('keydown',function(e){if(e.key==='Escape')closeMenu();});
    function placeMenuBtn(){
      var header=document.querySelector('.site-header')||document.querySelector('header');
      var toggle=document.querySelector('.theme-toggle');
      var bottom=64;
      if(header){bottom=Math.max(bottom,Math.round(header.getBoundingClientRect().bottom));}
      if(toggle){bottom=Math.max(bottom,Math.round(toggle.getBoundingClientRect().bottom));}
      btn.style.top=(bottom+12)+'px';
    }
    placeMenuBtn();
    window.addEventListener('resize',placeMenuBtn);
    window.addEventListener('orientationchange',placeMenuBtn);
    document.body.appendChild(btn);
    document.body.appendChild(backdrop);
    document.body.appendChild(panel);
    ycApplyLang(ycGetLang());
  });
})();

/* [9] RL NAV floating glass bar & drawer */
(function(){
  var CFG = {{ site.rl_nav | jsonify }};
  var BASE = {{ site.baseurl | default: "" | jsonify }};
  if(!CFG || !CFG.groups) return;

  var root = document.documentElement;
  var G = CFG.groups, F = CFG.footer || [];
  var LANGS = CFG.languages || [
    {code:'zh-CN',label:'中文'},{code:'en',label:'EN'},{code:'ja',label:'日本語'},{code:'es',label:'ES'}
  ];

  /* ── 工具 ── */
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function norm(p){p=String(p).split('#')[0].replace(/index\.html$/,'').replace(/\/+$/,'');return p||'/';}
  function href(u){return /^(https?:)?\/\//.test(u)?u:BASE+u;}
  var here = norm(location.pathname);
  function isCur(u){return u.indexOf('#')<0 && norm(BASE+u)===here;}
  function hasCur(g){return (g.children||[]).some(function(k){return isCur(k.url);});}
  var isHome = here===norm(BASE+'/');

  /* ── 语言：接本站自研四语切换（localStorage['yc-lang']，取值 zh/en/ja/es；window.ycSetLang 由 custom-head.html 暴露，切语言不刷新页面）。
        本站没有 Google 翻译，绝不写翻译 cookie。 ── */
  window.rlCurrentLang = function(){
    var l='zh';
    try{ l=localStorage.getItem('yc-lang')||'zh'; }catch(e){}
    return {zh:'zh-CN',en:'en',ja:'ja',es:'es'}[l]||'zh-CN';
  };
  window.rlSwitchLang = function(code){
    var m={'zh-CN':'zh',en:'en',ja:'ja',es:'es'};
    var l=m[code]||'zh';
    if(typeof window.ycSetLang==='function'){ window.ycSetLang(l); return; }
    try{ localStorage.setItem('yc-lang',l); }catch(e){}
    location.reload();
  };
  function curLang(){ return window.rlCurrentLang(); }
  function setLang(code){ window.rlSwitchLang(code); }

  /* ── 模板 ── */
  var GLOBE='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M2.5 10h15M10 2.5c2.2 2.1 3.3 4.6 3.3 7.5S12.2 15.4 10 17.5M10 2.5C7.8 4.6 6.7 7.1 6.7 10s1.1 5.4 3.3 7.5"/></svg>';
  function link(k,si){return '<li style="--rl-si:'+Math.min(si||0,6)+'"><a href="'+href(k.url)+'"'+(isCur(k.url)?' aria-current="page"':'')+'>'+esc(k.title)+'</a></li>';}

  function drawerGroup(g,i){
    var kids=g.children||[], on=hasCur(g), n=g.num?'<span class="rl-n">'+esc(g.num)+'</span>':'';
    var idx=Math.min(i||0,8);
    if(!kids.length) return '<li class="rl-g" style="--rl-i:'+idx+'"><a href="'+href(g.url)+'">'+n+esc(g.title)+'</a></li>';
    return '<li class="rl-g'+(on?' on':'')+'" style="--rl-i:'+idx+'"><button type="button" aria-expanded="'+on+'">'+n+esc(g.title)+'</button>'
         + '<div class="rl-sub"><ul>'+kids.map(link).join('')+'</ul></div></li>';
  }
  function inlineItem(g,i){
    var kids=g.children||[], c=hasCur(g)?' class="cur"':'';
    if(!kids.length) return '<a href="'+href(g.url)+'"'+c+'>'+esc(g.title)+'</a>';
    return '<button type="button" data-g="'+i+'" aria-haspopup="true" aria-expanded="false"'+c+'>'+esc(g.title)+'</button>';
  }

  function build(){
    var cl=curLang(), cur=LANGS.filter(function(l){return l.code===cl;})[0]||LANGS[0];
    var html=''
    + '<div class="rl-scrim"></div>'
    + '<div class="rl-bar rl-glass">'
    +   '<button type="button" class="rl-lang-btn" aria-haspopup="true" aria-expanded="false" aria-label="Language" translate="no">'+GLOBE+'<span>'+esc(cur.label)+'</span></button>'
    +   '<a class="rl-brand" href="'+href('/')+'">罗文杰炎灿</a>'
    +   '<nav class="rl-inline" aria-label="Primary">'+G.map(inlineItem).join('')+'<span class="sep"></span>'
    +     F.map(function(k){return '<a href="'+href(k.url)+'"'+(isCur(k.url)?' class="cur"':'')+'>'+esc(k.title)+'</a>';}).join('')+'</nav>'
    +   '<button type="button" class="rl-burger" aria-label="Menu" aria-expanded="false" aria-controls="rl-drawer"><i></i><i></i></button>'
    + '</div>'
    + '<div class="rl-pop rl-glass" role="menu" translate="no">'
    +   LANGS.map(function(l,li){return '<button type="button" role="menuitemradio" style="--rl-i:'+Math.min(li,6)+'" aria-checked="'+(l.code===cur.code)+'" data-lang="'+esc(l.code)+'">'+esc(l.label)+'</button>';}).join('')
    + '</div>'
    + '<nav class="rl-drawer rl-glass" id="rl-drawer" aria-label="Menu"><ul>'+G.map(drawerGroup).join('')+'</ul>'
    +   '<div class="rl-hr" style="--rl-i:'+Math.min(G.length,8)+'"></div><div class="rl-foot">'+F.map(function(k,fi){return '<a href="'+href(k.url)+'" style="--rl-i:'+Math.min(G.length+1+fi,10)+'"'+(isCur(k.url)?' aria-current="page"':'')+'>'+esc(k.title)+'</a>';}).join('')+'</div></nav>'
    + '<div class="rl-panel rl-glass"></div>';
    var el=document.createElement('div');
    el.className='rl-nav'; el.id='rl-nav'; el.innerHTML=html;
    document.body.appendChild(el);
    return el;
  }

  /* ── 交互 ── */
  function wire(el){
    var $=function(s){return el.querySelector(s);}, $$=function(s){return [].slice.call(el.querySelectorAll(s));};
    var langBtn=$('.rl-lang-btn'), pop=$('.rl-pop'), burger=$('.rl-burger'), panel=$('.rl-panel'), bar=$('.rl-bar');

    function closePanel(){
      panel.classList.remove('on');
      if(!pop.classList.contains('on')) el.classList.remove('rl-panel-open');
      $$('.rl-inline [data-g]').forEach(function(b){b.setAttribute('aria-expanded','false');});
    }
    function closeAll(){
      el.classList.remove('rl-open','rl-panel-open'); burger.setAttribute('aria-expanded','false');
      pop.classList.remove('on'); langBtn.setAttribute('aria-expanded','false');
      closePanel();
    }

    langBtn.addEventListener('click',function(e){
      e.stopPropagation(); var on=!pop.classList.contains('on'); closeAll();
      if(on){pop.classList.add('on'); el.classList.add('rl-panel-open'); langBtn.setAttribute('aria-expanded','true');}
    });
    function syncLangUI(code){
      var cur=LANGS.filter(function(l){return l.code===code;})[0]||LANGS[0];
      $$('.rl-pop [data-lang]').forEach(function(b){b.setAttribute('aria-checked',b.getAttribute('data-lang')===cur.code?'true':'false');});
      var sp=langBtn.querySelector('span'); if(sp) sp.textContent=cur.label;
    }
    pop.addEventListener('click',function(e){
      var b=e.target.closest('[data-lang]'); if(!b) return;
      var code=b.getAttribute('data-lang');
      setLang(code);
      syncLangUI(code);
      closeAll();
    });
    // 站内其他入口切了语言时（如旧语言下拉），面板选中态也要跟上
    if(window.MutationObserver){
      new MutationObserver(function(){ syncLangUI(curLang()); }).observe(root,{attributes:true,attributeFilter:['data-yc-lang']});
    }
    burger.addEventListener('click',function(e){
      e.stopPropagation(); var on=!el.classList.contains('rl-open'); closeAll();
      if(on){el.classList.add('rl-open'); burger.setAttribute('aria-expanded','true');}
    });
    $('.rl-scrim').addEventListener('click',closeAll);
    document.addEventListener('click',function(e){if(!el.contains(e.target)) closeAll();});
    document.addEventListener('keydown',function(e){if(e.key==='Escape') closeAll();});
    el.addEventListener('click',function(e){if(e.target.closest('a')) closeAll();});   // 同页锚点（如 /#fragrance）点击后也收起

    // 手风琴：同一时间只展开一组
    $$('.rl-g>button').forEach(function(b){
      b.addEventListener('click',function(){
        var li=b.parentNode, open=!li.classList.contains('on');
        $$('.rl-g.on').forEach(function(x){x.classList.remove('on'); x.firstChild.setAttribute('aria-expanded','false');});
        if(open){li.classList.add('on'); b.setAttribute('aria-expanded','true');}
      });
    });

    // 电脑端下拉
    var timer;
    function openPanel(b){
      var g=G[+b.getAttribute('data-g')], r=b.getBoundingClientRect(), br=bar.getBoundingClientRect();
      pop.classList.remove('on'); langBtn.setAttribute('aria-expanded','false');
      closePanel();
      panel.innerHTML=(g.children||[]).map(function(k,pi){return '<a href="'+href(k.url)+'" style="--rl-i:'+Math.min(pi,7)+'"'+(isCur(k.url)?' aria-current="page"':'')+'>'+esc(k.title)+'</a>';}).join('');
      panel.style.left=Math.max(12,r.left)+'px';
      panel.style.top=(br.bottom+8)+'px';
      el.classList.add('rl-panel-open');
      panel.classList.add('on'); b.setAttribute('aria-expanded','true');
    }
    $$('.rl-inline [data-g]').forEach(function(b){
      b.addEventListener('mouseenter',function(){if(window.matchMedia('(hover:hover)').matches) openPanel(b);});
      b.addEventListener('click',function(e){
        e.stopPropagation();
        if(b.getAttribute('aria-expanded')==='true') closePanel(); else openPanel(b);
      });
    });
    [$('.rl-inline'),panel].forEach(function(n){
      n.addEventListener('mouseenter',function(){clearTimeout(timer);});
      n.addEventListener('mouseleave',function(){timer=setTimeout(closePanel,160);});
    });

    // 滚动：加强玻璃底色（品牌常显，不再随滚动淡入淡出）
    var ticking=false;
    function onScroll(){
      var y=window.pageYOffset||0;
      root.classList.toggle('rl-scrolled',y>8);
    }
    window.addEventListener('scroll',function(){
      if(ticking) return; ticking=true;
      requestAnimationFrame(function(){ticking=false; onScroll();});
    },{passive:true});
    onScroll();
  }

  function init(){
    try{
      var el=build();
      root.classList.add('rl-on');
      if(isHome) root.classList.add('rl-home');
      wire(el);
    }catch(err){
      root.classList.remove('rl-on','rl-home');
      var old=document.getElementById('rl-nav'); if(old) old.remove();
      if(window.console) console.warn('[rl-nav] fallback to default header:',err);
    }
  }
  ycOnReady(init);
})();

/* [10] Luxury Motion Layer: Five-screen homepage, Book Cover Wall stagger, Site-wide links & Footer fade-in */
(function(){
  'use strict';

  function isReduced(){
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ── 10A. 五屏首页：屏间指示点、标题字距收拢+淡入、0.92x 图片视差 ── */
  function initHomeFiveScreens(reduced){
    var home = document.querySelector('.home');
    if(!home) return;
    var screens = [].slice.call(home.querySelectorAll('.yc-screen[data-yc-screen]'));
    if(!screens.length) return;

    /* 1) 五屏液态玻璃指示点（reduced-motion 时保留导航功能，无过渡动画） */
    var nav = document.createElement('nav');
    nav.className = 'yc-screen-dots';
    nav.setAttribute('aria-label', '首页章节导航');
    var track = document.createElement('div');
    track.className = 'yc-dots-track';
    var glide = document.createElement('span');
    glide.className = 'yc-dots-glide';
    glide.setAttribute('aria-hidden', 'true');
    var dotBtns = [];

    function screenTitle(sc, idx){
      var h = sc.querySelector('.hero-copy h1, .home-sec');
      var t = h ? (h.getAttribute('aria-label') || h.textContent || '').trim() : '';
      return t || ('第 ' + (idx + 1) + ' 屏');
    }

    screens.forEach(function(sc, idx){
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'yc-dot-btn';
      btn.setAttribute('aria-label', screenTitle(sc, idx));
      if(idx === 0) btn.setAttribute('aria-current', 'true');
      btn.addEventListener('click', function(){
        sc.scrollIntoView({ behavior: isReduced() ? 'auto' : 'smooth', block: 'start' });
      });
      track.appendChild(btn);
      dotBtns.push(btn);
    });
    track.appendChild(glide);
    nav.appendChild(track);
    document.body.appendChild(nav);

    var dotStep = 22;
    var activeIdx = -1;
    function measureDots(){
      if(dotBtns.length > 1){
        var diff = dotBtns[1].offsetTop - dotBtns[0].offsetTop;
        if(diff > 0) dotStep = diff;
      }
      if(activeIdx >= 0){
        glide.style.setProperty('--yc-dot-y', (activeIdx * dotStep) + 'px');
      }
    }
    function syncActiveScreen(){
      var sy = window.pageYOffset || document.documentElement.scrollTop || 0;
      var vh = window.innerHeight || 800;
      var docH = document.documentElement.scrollHeight || 0;
      var idx = 0;
      if(sy < 40){
        idx = 0;
      } else if(docH > vh && sy + vh >= docH - 48){
        idx = screens.length - 1;
      } else {
        for(var i = 0; i < screens.length; i++){
          if(screens[i].getBoundingClientRect().top <= vh * 0.42){
            idx = i;
          }
        }
      }
      if(idx !== activeIdx){
        activeIdx = idx;
        dotBtns.forEach(function(b, bi){
          if(bi === idx) b.setAttribute('aria-current', 'true');
          else b.removeAttribute('aria-current');
        });
        glide.style.setProperty('--yc-dot-y', (idx * dotStep) + 'px');
      }
    }
    function syncDotLabels(){
      screens.forEach(function(sc, idx){
        if(dotBtns[idx]) dotBtns[idx].setAttribute('aria-label', screenTitle(sc, idx));
      });
    }
    measureDots();
    syncActiveScreen();
    requestAnimationFrame(function(){ nav.classList.add('yc-dots-ready'); });

    var dotTick = false;
    window.addEventListener('scroll', function(){
      if(dotTick) return;
      dotTick = true;
      requestAnimationFrame(function(){ dotTick = false; syncActiveScreen(); });
    }, { passive: true });
    window.addEventListener('resize', function(){
      measureDots();
      syncActiveScreen();
    }, { passive: true });
    document.addEventListener('yc-lang-changed', syncDotLabels);

    if(reduced) return;

    /* 2) 每屏标题字距收拢 + 淡入（逐字 translate3d + opacity，动画完成后还原纯文本） */
    var pendingTitles = [];
    function splitChars(str){
      return typeof Array.from === 'function' ? Array.from(str) : str.split('');
    }
    function prepareTitle(el, centered){
      var raw = (el.textContent || '').trim();
      if(!raw) return;
      el._ycOrigText = raw;
      el._ycCentered = !!centered;
      el._ycLangSwitched = false;
      el.setAttribute('aria-label', raw);
      var chars = splitChars(raw);
      var visibleCount = 0;
      chars.forEach(function(ch){ if(!/\s/.test(ch)) visibleCount++; });
      var mid = (visibleCount - 1) / 2;
      var step = centered
        ? Math.min(0.13, 0.72 / Math.max(mid, 1))
        : Math.min(0.095, 0.56 / Math.max(visibleCount - 1, 1));
      var frag = document.createDocumentFragment();
      var k = 0;
      chars.forEach(function(ch){
        if(/\s/.test(ch)){
          frag.appendChild(document.createTextNode(ch));
          return;
        }
        var sp = document.createElement('span');
        sp.className = 'yc-title-char';
        sp.setAttribute('aria-hidden', 'true');
        var tx = centered ? (k - mid) * step : k * step;
        var td = centered ? Math.round(Math.abs(k - mid) * 24) : Math.min(k, 8) * 26;
        sp.style.setProperty('--yc-tx', tx.toFixed(3) + 'em');
        sp.style.setProperty('--yc-td', td + 'ms');
        sp.textContent = ch;
        frag.appendChild(sp);
        k++;
      });
      el.textContent = '';
      el.appendChild(frag);
      el.classList.add('yc-title-track', 'yc-title-split');
    }
    function unwrapTitle(el){
      if(el._ycUnwrapped) return;
      el._ycUnwrapped = true;
      el.classList.remove('yc-title-track', 'yc-title-split', 'yc-title-run', 'yc-title-in');
      if(!el._ycLangSwitched && el._ycOrigText != null){
        el.textContent = el._ycOrigText;
      }
      el.removeAttribute('aria-label');
    }
    function revealTitle(el, instant){
      if(el._ycRevealed) return;
      el._ycRevealed = true;
      if(instant){
        unwrapTitle(el);
        return;
      }
      el.classList.add('yc-title-run');
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){
          el.classList.add('yc-title-in');
        });
      });
      setTimeout(function(){ unwrapTitle(el); }, 1200);
    }

    var heroTitles = [].slice.call(home.querySelectorAll('.hero-copy .hero-en, .hero-copy h1'));
    heroTitles.forEach(function(el){
      prepareTitle(el, true);
      pendingTitles.push(el);
    });
    if(heroTitles.length){
      requestAnimationFrame(function(){
        heroTitles.forEach(function(el){ revealTitle(el, false); });
      });
    }

    var secTitles = [].slice.call(home.querySelectorAll('.yc-screen .home-sec'));
    if('IntersectionObserver' in window && secTitles.length){
      var titleIO = new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          if(e.isIntersecting){
            titleIO.unobserve(e.target);
            revealTitle(e.target, false);
          } else if(e.boundingClientRect.bottom <= 0){
            titleIO.unobserve(e.target);
            revealTitle(e.target, true);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -36px 0px' });
      secTitles.forEach(function(el){
        prepareTitle(el, false);
        pendingTitles.push(el);
        titleIO.observe(el);
      });
    }

    document.addEventListener('yc-lang-changed', function(){
      pendingTitles.forEach(function(el){
        if(!el._ycRevealed){
          el._ycUnwrapped = false;
          prepareTitle(el, el._ycCentered);
        } else if(!el._ycUnwrapped){
          el._ycLangSwitched = true;
          unwrapTitle(el);
        }
      });
    });

    /* 3) 图片视差 0.92 倍速（仅更新视口附近可见图片，动态按需挂载 will-change） */
    var pxItems = [];
    var heroImg = home.querySelector('.hero-full .hero-img');
    if(heroImg){
      var heroBox = heroImg.closest('.hero-full');
      if(heroBox) pxItems.push({ img: heroImg, box: heroBox, type: 'hero', scale: '1.12' });
    }
    [].forEach.call(home.querySelectorAll('.work-card-dark > img'), function(im){
      var box = im.closest('.work-card-dark');
      if(box) pxItems.push({ img: im, box: box, type: 'card', scale: '1.14' });
    });
    [].forEach.call(home.querySelectorAll('.home-products .prod > a:first-child img'), function(im){
      var box = im.parentNode;
      if(box) pxItems.push({ img: im, box: box, type: 'card', scale: '1.14' });
    });

    if(pxItems.length){
      document.documentElement.classList.add('yc-motion-on');
      pxItems.forEach(function(it){
        it.img.classList.add('yc-px-img');
        it.img.style.setProperty('--yc-ps', it.scale);
      });
      var activePx = [];
      function updateParallax(){
        var sy = window.pageYOffset || document.documentElement.scrollTop || 0;
        var vh = window.innerHeight || 800;
        for(var i = 0; i < activePx.length; i++){
          var it = activePx[i];
          var ty = 0;
          if(it.type === 'hero'){
            var hh = it.box.offsetHeight || 400;
            var hMax = Math.min(hh * 0.055, 38);
            ty = Math.max(0, Math.min(sy * 0.08, hMax));
          } else {
            var r = it.box.getBoundingClientRect();
            var ch = r.height || 240;
            var d = (r.top + ch * 0.5) - (vh * 0.5);
            var cMax = Math.min(ch * 0.062, 32);
            ty = Math.max(-cMax, Math.min(cMax, -d * 0.08));
          }
          it.img.style.setProperty('--yc-py', ty.toFixed(2) + 'px');
        }
      }
      if('IntersectionObserver' in window){
        var pxIO = new IntersectionObserver(function(entries){
          entries.forEach(function(e){
            for(var i = 0; i < pxItems.length; i++){
              if(pxItems[i].box === e.target){
                var idx = activePx.indexOf(pxItems[i]);
                if(e.isIntersecting){
                  if(idx < 0) activePx.push(pxItems[i]);
                  pxItems[i].img.classList.add('yc-px-active');
                } else {
                  if(idx >= 0) activePx.splice(idx, 1);
                  pxItems[i].img.classList.remove('yc-px-active');
                }
                break;
              }
            }
          });
          updateParallax();
        }, { rootMargin: '120px 0px' });
        pxItems.forEach(function(it){ pxIO.observe(it.box); });
      } else {
        activePx = pxItems.slice();
      }
      var pxTick = false;
      function reqPx(){
        if(pxTick || !activePx.length) return;
        pxTick = true;
        requestAnimationFrame(function(){ pxTick = false; updateParallax(); });
      }
      window.addEventListener('scroll', reqPx, { passive: true });
      window.addEventListener('resize', reqPx, { passive: true });
      updateParallax();
    }
  }

  /* ── 10B. 书封面墙与首页作品墙：入场错峰（逐张卡片独立观察，移动端绝不整块隐身）── */
  function initBookCoverWall(reduced){
    if(reduced || !('IntersectionObserver' in window)) return;
    var cards = [].slice.call(document.querySelectorAll('.books-grid .book-card, .works-grid > a'));
    if(!cards.length) return;

    function clearCard(el){
      el.classList.remove('yc-book-stagger', 'yc-stagger-run', 'yc-stagger-in');
      el.style.transition = '';
      el.style.transitionDelay = '';
    }
    function revealCard(el, delay, instant){
      if(el._ycStaggerDone) return;
      el._ycStaggerDone = true;
      if(instant){
        el.style.transition = 'none';
        el.classList.add('yc-stagger-in');
        requestAnimationFrame(function(){ clearCard(el); });
        return;
      }
      el.classList.add('yc-stagger-run');
      if(delay) el.style.transitionDelay = delay + 'ms';
      var ended = false;
      function onEnd(ev){
        if(ended || (ev && (ev.target !== el || ev.propertyName !== 'opacity'))) return;
        ended = true;
        el.removeEventListener('transitionend', onEnd);
        clearCard(el);
      }
      el.addEventListener('transitionend', onEnd);
      setTimeout(onEnd, delay + 1000);
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){ el.classList.add('yc-stagger-in'); });
      });
    }

    var io = new IntersectionObserver(function(entries){
      var hits = [];
      entries.forEach(function(e){
        if(e.isIntersecting){
          hits.push(e);
        } else if(e.boundingClientRect.bottom <= 0){
          io.unobserve(e.target);
          revealCard(e.target, 0, true);
        }
      });
      hits.sort(function(a, b){
        var ra = a.boundingClientRect, rb = b.boundingClientRect;
        var ya = Math.round(ra.top / 32), yb = Math.round(rb.top / 32);
        return ya - yb || ra.left - rb.left;
      });
      hits.forEach(function(e, i){
        io.unobserve(e.target);
        revealCard(e.target, Math.min(i, 7) * 65, false);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });

    cards.forEach(function(card){
      card.classList.add('yc-book-stagger');
      io.observe(card);
    });
  }

  /* ── 10C. 全站：多行/图片链接下划线防错位守卫 + 页脚淡入 ── */
  function initSiteWideMotion(reduced){
    /* 1) 链接下划线守卫：图片链接与跨行折行链接回退为原生下划线，避免伪元素错位 */
    var SKIP_LINK = '.rl-nav, .site-header, #yc-toc, #click-to-top, .id-links, .home-auth, .home-foot, .books-foot, .bio-page, .works-nav, .id-nav, .pet-cta, .ym-cta';
    var PILL_SEL = '.book-copy > p:last-child a, .book-detail > p:last-child a, .gallery-page > p a';
    function auditLinks(){
      var links = document.querySelectorAll('main a, .page-content a, footer.site-footer a');
      for(var i = 0; i < links.length; i++){
        var a = links[i];
        if(a.classList.contains('sys-card') || a.classList.contains('biz-card') || a.classList.contains('work-card') || a.classList.contains('book-card') || a.classList.contains('btn') || a.classList.contains('glightbox') || a.classList.contains('gold') || a.classList.contains('line')) continue;
        if(a.closest(SKIP_LINK)) continue;
        if(a.matches && a.matches(PILL_SEL)) continue;
        if(a.querySelector('img, svg')){
          a.classList.add('yc-no-ul');
          a.classList.remove('yc-ul-wrap');
          continue;
        }
        var rects = a.getClientRects ? a.getClientRects() : null;
        var wrapped = !!(rects && rects.length > 1);
        a.classList.toggle('yc-no-ul', wrapped);
        a.classList.toggle('yc-ul-wrap', wrapped);
      }
    }
    auditLinks();
    var linkTimer = null;
    window.addEventListener('resize', function(){
      clearTimeout(linkTimer);
      linkTimer = setTimeout(auditLinks, 180);
    }, { passive: true });
    document.addEventListener('yc-lang-changed', function(){
      requestAnimationFrame(auditLinks);
    });

    /* 2) 全站页脚淡入 */
    if(reduced || !('IntersectionObserver' in window)) return;
    var footer = document.querySelector('footer.site-footer');
    if(!footer) return;
    footer.classList.add('yc-footer-prep');
    function showFooter(){
      footer.classList.add('yc-footer-run');
      var done = false;
      function cleanup(ev){
        if(done || (ev && ev.target !== footer)) return;
        done = true;
        footer.removeEventListener('transitionend', cleanup);
        footer.classList.remove('yc-footer-run');
      }
      footer.addEventListener('transitionend', cleanup);
      setTimeout(cleanup, 1080);
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){ footer.classList.add('yc-footer-in'); });
      });
    }
    var fIO = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting || e.boundingClientRect.bottom <= 0){
          fIO.unobserve(footer);
          showFooter();
        }
      });
    }, { threshold: 0.05 });
    fIO.observe(footer);
  }

  ycOnReady(function(){
    var reduced = isReduced();
    initHomeFiveScreens(reduced);
    initBookCoverWall(reduced);
    initSiteWideMotion(reduced);
  });
})();

/* 图片防保存（Roma 2026-12-07）：右键/拖拽拦截 + 画廊遮罩 + 放大点击转发；二维码图豁免 */
(function(){
  function isQr(t){return t&&t.tagName==='IMG'&&(t.getAttribute('src')||'').indexOf('qr')!==-1;}
  function init(){
    document.querySelectorAll('img').forEach(function(im){ if(!isQr(im)) im.draggable=false; });
    document.querySelectorAll('.gallery-grid img').forEach(function(im){
      if(im.parentNode.classList&&im.parentNode.classList.contains('rg-shield'))return;
      var s=document.createElement('span');s.className='rg-shield';
      im.parentNode.insertBefore(s,im);s.appendChild(im);
      s.addEventListener('click',function(e){if(e.target===s)im.click();});
    });
    document.querySelectorAll('.book-cover-viewport').forEach(function(v){
      v.addEventListener('click',function(e){if(e.target===v){var im=v.querySelector('img');if(im)im.click();}});
    });
  }
  document.addEventListener('contextmenu',function(e){var t=e.target;if(!t||!t.closest||isQr(t))return;if(t.closest('img,.rg-shield,.book-card-cover,.book-cover-viewport,.hero-full,.bio-portrait-wrap'))e.preventDefault();});
  document.addEventListener('dragstart',function(e){var t=e.target;if(!t||isQr(t))return;if(t.tagName==='IMG'||(t.closest&&t.closest('.rg-shield,.book-card-cover')))e.preventDefault();});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

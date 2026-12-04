---
layout: default
title: 颜面格局自测
description: 颜面格局三分钟自测：按传统面部格局的民俗读法，看你的脸属于哪一格、气色与形象管理该往哪边理。罗文杰炎灿《罗文杰讲颜面格局》大众自测版。
permalink: /yanmian-test/
---

<style>
.ym-page{max-width:720px;margin:0 auto}
.ym-page h1{font-family:"Songti SC","Noto Serif SC",serif;font-size:30px;color:#2C2C2C;margin:8px 0 6px;font-weight:600}
.ym-page p{font-size:16px;line-height:2.0;color:#2C2C2C}
.ym-card{background:#fff;border:1px solid #e6e1d6;border-radius:16px;padding:24px;margin-top:20px}
.ym-q{font-size:15px;font-weight:600;margin:18px 0 8px}
.ym-opts{display:flex;flex-wrap:wrap;gap:8px}
.ym-opt{border:1px solid #C5A059;color:#2C2C2C;background:#F7F5F0;border-radius:999px;padding:8px 16px;font-size:15px;cursor:pointer}
.ym-opt.on{background:#C5A059;color:#fff}
.ym-go{width:100%;background:#C5A059;color:#fff;border:0;border-radius:12px;padding:13px;font-size:16px;margin-top:22px;cursor:pointer}
.ym-result{display:none;margin-top:24px;border-top:1px solid #e6e1d6;padding-top:18px}
.ym-result h2{font-family:"Songti SC","Noto Serif SC",serif;font-size:21px;color:#2C2C2C;margin:0 0 8px}
.ym-result ul{line-height:2.0;font-size:16px;color:#2C2C2C}
.ym-cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.ym-cta a{display:inline-block;border-radius:999px;padding:10px 20px;font-size:15px;text-decoration:none}
.ym-cta .gold{background:#C5A059;color:#fff}
.ym-cta .line{border:1px solid #C5A059;color:#2C2C2C}
.ym-note{font-size:13px;color:#8a8578;line-height:1.9;margin-top:22px}
</style>

<div class="ym-page">

<h1>颜面格局自测</h1>

<p>脸是一张地图，藏着格局。三分钟，看你的脸属于哪一格。</p>

<div class="ym-card">
<p>「颜面格局」是罗文杰炎灿提出的新读法：把面部看作一张地图，额头、眉眼、鼻梁、下巴各是一方格子，格子之间讲究呼应与平衡。先看格子，再理气色，最后才是形象管理——顺序对了，整张脸就顺了。</p>

<div id="ym-questions"></div>

<button type="button" id="ym-go" class="ym-go">看我的格局</button>
<p id="ym-msg" style="font-size:14px;color:#b0552f"></p>

<div class="ym-result" id="ym-result">
<h2 id="ym-title"></h2>
<p id="ym-verdict"></p>
<ul id="ym-tips"></ul>
<p>自测是大众版，只看格子与气色两层。想看全的——你的格局与流年怎么呼应、形象管理逐项怎么理——在《罗文杰讲颜面格局》里逐格讲透，也可登记一对一颜面格局解读。</p>
<div class="ym-cta">
<a class="gold" href="https://rabbitgod.cn/register/?category=%E6%96%87%E5%8C%96%E8%A7%A3%E8%AF%BB&product=%E9%A2%9C%E9%9D%A2%E6%A0%BC%E5%B1%80%E8%A7%A3%E8%AF%BB">登记颜面格局解读</a>
<a class="line" href="https://read.douban.com/column/80405155">试读《罗文杰讲颜面格局》</a>
<a class="line" href="/books/">看罗文杰讲书系</a>
</div>
</div>
</div>

<p class="ym-note">本自测为民俗文化参照，依据传统面部格局观念作大众化呈现，属于形象管理与文化读法范畴，不构成医疗或美容建议；皮肤与健康问题请咨询专业人士。</p>

</div>

<script>
var QUESTIONS=[
{q:"1. 你的脸型整体更接近？",opts:[{t:"圆润饱满",s:2},{t:"方正有角",s:2},{t:"修长清瘦",s:1},{t:"上宽下窄",s:1}]},
{q:"2. 额头（发际线到眉毛）给人的感觉？",opts:[{t:"宽阔平整",s:2},{t:"适中",s:1},{t:"偏窄或发际线偏高",s:0}]},
{q:"3. 眉毛与眼睛的状态？",opts:[{t:"眉形清晰、眼神有光",s:2},{t:"眉眼平平、容易显得疲惫",s:1},{t:"眉毛杂乱或眼神涣散",s:0}]},
{q:"4. 鼻梁与鼻头的形态？",opts:[{t:"鼻梁挺直、鼻头圆润",s:2},{t:"鼻梁适中",s:1},{t:"鼻梁偏低或鼻头偏尖",s:0}]},
{q:"5. 下巴与下颌线的感觉？",opts:[{t:"下巴饱满、线条清晰",s:2},{t:"适中",s:1},{t:"下巴偏短或线条模糊",s:0}]},
{q:"6. 最近的气色如何？",opts:[{t:"红润有光泽",s:2},{t:"偏黄或暗沉",s:1},{t:"苍白、容易显疲态",s:0}]},
{q:"7. 左右脸对称程度？",opts:[{t:"基本对称",s:2},{t:"略有差别",s:1},{t:"差别明显（如大小眼、偏颌）",s:0}]},
{q:"8. 你平时的形象打理习惯？",opts:[{t:"发型妆容有固定打理",s:2},{t:"偶尔打理",s:1},{t:"基本不打理",s:0}]}
];
var TIERS=[
{name:"格局渐开",verdict:"你的格子呼应得不错：额头、眉眼、鼻梁、下巴彼此照应，气色也撑得住。这样的格局重在「守」——把现在的平衡稳住，流年到了自然显。",tips:["发型保持露出额头或适度修饰，让上庭的开阔感留住","眉眼是你的亮点，眉形定期修整、眼神靠睡眠养，不要熬夜耗光","形象上走简洁利落路线，格子本身已经够用，不必堆叠修饰"]},
{name:"格局初成",verdict:"你的格子底子不差，短板在一两处：或是气色跟不上格子，或是某一格弱了、拖住整体。这样的格局重在「补」——先补最弱的那一格，整张脸会顺一截。",tips:["先理气色：作息与饮食调一周，气色上来了，格子才显形","弱的那一格用发型与妆容去呼应——额头弱用刘海比例补，下巴弱用领口线条补","拍照与见人前，提前十分钟整理眉眼，精神气先到，格局后到"]},
{name:"格局待理",verdict:"你的格子暂时各走各的：气色、眉眼、下巴几处互相不照应，人就显得没精神、路也容易走得磕绊。这样的格局重在「理」——顺序是先气色、再眉眼、后轮廓，一步一步来。",tips:["第一步只做一件事：把作息稳住，气色是所有格子的地基","第二步理眉眼：修眉、眼部护理、少熬夜，眼神有光，格局先立一半","第三步再谈发型与妆容：找一位懂形象管理的朋友或专业人士，帮你定一个固定造型"]}
];
var picks=new Array(QUESTIONS.length).fill(-1);
var wrap=document.getElementById("ym-questions");
QUESTIONS.forEach(function(item,qi){
var p=document.createElement("p");p.className="ym-q";p.textContent=item.q;wrap.appendChild(p);
var row=document.createElement("div");row.className="ym-opts";
item.opts.forEach(function(opt){
var btn=document.createElement("button");btn.type="button";btn.className="ym-opt";btn.textContent=opt.t;
btn.addEventListener("click",function(){row.querySelectorAll("button").forEach(function(b){b.classList.remove("on")});btn.classList.add("on");picks[qi]=opt.s});
row.appendChild(btn);
});
wrap.appendChild(row);
});
document.getElementById("ym-go").addEventListener("click",function(){
var msg=document.getElementById("ym-msg");
if(picks.some(function(v){return v<0})){msg.textContent="还有题目没选，选完再看结果。";return}
msg.textContent="";
var total=picks.reduce(function(a,b){return a+b},0);
var tier=total>=12?TIERS[0]:total>=7?TIERS[1]:TIERS[2];
document.getElementById("ym-title").textContent="你的颜面格局："+tier.name+"（"+total+" / 16 分）";
document.getElementById("ym-verdict").textContent=tier.verdict;
document.getElementById("ym-tips").innerHTML=tier.tips.map(function(t){return "<li>"+t+"</li>"}).join("");
var r=document.getElementById("ym-result");r.style.display="block";r.scrollIntoView({behavior:"smooth"});
});
</script>

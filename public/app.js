const API = "/api";
const FALLBACK = "https://placehold.co/900x600/e8edf3/738096?text=HimalayaPati+News";
const $ = (s) => document.querySelector(s);
const esc = (s="") => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmtDate = d => d ? new Date(d).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}) : "Recently";
function imageUrl(url){return url || FALLBACK}
function card(p){return `<article class="story-card ${p.animation && p.animation!=="none"?p.animation:""}"><a href="/?article=${encodeURIComponent(p.slug)}"><div class="thumb"><img loading="lazy" src="${esc(imageUrl(p.image_url))}" alt="${esc(p.title)}" onerror="this.src='${FALLBACK}'"></div><div class="story-copy"><span class="category-tag">${esc(p.category)}</span><h3>${esc(p.title)}</h3><p>${esc(p.excerpt||"Read the latest report from HimalayaPati.")}</p><div class="meta">${fmtDate(p.published_at||p.created_at)} · ${esc(p.author||"HimalayaPati Desk")}</div></div></a></article>`}
function hero(p,small=false){return `<a class="hero-card ${p.animation && p.animation!=="none"?p.animation:""}" href="/?article=${encodeURIComponent(p.slug)}"><img src="${esc(imageUrl(p.image_url))}" alt="${esc(p.title)}" onerror="this.src='${FALLBACK}'"><div class="hero-copy"><span class="category-tag">${esc(p.category)}</span><h2>${esc(p.title)}</h2><div class="meta">${fmtDate(p.published_at||p.created_at)} · ${esc(p.author||"HimalayaPati Desk")}</div></div></a>`}
async function getPosts(params=""){try{const r=await fetch(`${API}/articles${params}`);if(!r.ok)throw Error("Could not load articles");return await r.json()}catch(e){return []}}
function setGrid(id,items){const el=document.getElementById(id);if(el)el.innerHTML=items.length?items.map(card).join(""):`<div class="empty-state">No stories published here yet. Check back soon.</div>`}
async function renderHome(){
 const posts=await getPosts("?limit=60"); const published=posts.filter(p=>p.status==="published");
 const byCat=c=>published.filter(p=>p.category===c);
 const sports=byCat("sports"); const top=sports.slice(0,3);
 $("#sportsHero").innerHTML=top.length?`${hero(top[0])}<div class="hero-side">${top.slice(1).map(p=>hero(p,true)).join("")}</div>`:`<div class="empty-state">Sports coverage will appear here as soon as the newsroom publishes its first story.</div>`;
 setGrid("sportsGrid",sports.slice(3,6));setGrid("economyGrid",byCat("economy").slice(0,3));setGrid("politicsGrid",byCat("politics").slice(0,3));setGrid("internationalGrid",byCat("international").slice(0,3));
 const latest=published.slice(0,10);$("#latestList").innerHTML=latest.length?latest.map(p=>`<article class="latest-item"><a href="/?article=${encodeURIComponent(p.slug)}"><img src="${esc(imageUrl(p.image_url))}" loading="lazy" alt=""></a><div><span class="category-tag">${esc(p.category)}</span><a href="/?article=${encodeURIComponent(p.slug)}"><h3>${esc(p.title)}</h3></a><p>${esc(p.excerpt||"")}</p><div class="meta">${fmtDate(p.published_at||p.created_at)} · ${esc(p.author||"HimalayaPati Desk")}</div></div></article>`).join(""):`<div class="empty-state">No news published yet.</div>`;
 const breaking=published.find(p=>p.is_breaking);if(breaking)$("#breakingText").textContent=breaking.title;
}
async function renderArticle(slug){
 $("#homeView").classList.add("hidden");$("#categoryView").classList.add("hidden");const view=$("#articleView");view.classList.remove("hidden");
 const posts=await getPosts("?slug="+encodeURIComponent(slug));const p=posts[0];
 if(!p){view.innerHTML='<p>Article not found. <a class="article-back" href="/">Return home</a></p>';return}
 document.title=p.title+" | HimalayaPati";
 const paragraphs=(p.body||"").split(/\n{2,}/).map(x=>`<p>${esc(x).replace(/\n/g,"<br>")}</p>`).join("");
 view.innerHTML=`<a class="article-back" href="/">← Back to homepage</a><div class="article-ad ad-slot" data-ad-slot="article-top"><span class="ad-label">ADVERTISEMENT</span><span class="ad-placeholder">Article page advertisement</span></div><span class="category-tag">${esc(p.category)}</span><h1 class="article-title">${esc(p.title)}</h1><p class="meta">${fmtDate(p.published_at||p.created_at)} · ${esc(p.author||"HimalayaPati Desk")}</p>${p.image_url?`<img class="article-cover" src="${esc(p.image_url)}" alt="${esc(p.title)}">`:""}<div class="article-body">${paragraphs}</div><div class="article-ad ad-slot" data-ad-slot="article-bottom"><span class="ad-label">ADVERTISEMENT</span><span class="ad-placeholder">In-article advertisement</span></div>`;
}
async function renderCategory(category){
 $("#homeView").classList.add("hidden");$("#articleView").classList.add("hidden");const view=$("#categoryView");view.classList.remove("hidden");
 const posts=await getPosts("?category="+encodeURIComponent(category)+"&limit=60");const items=posts.filter(p=>p.status==="published");
 view.innerHTML=`<div class="section-heading"><div><span class="eyebrow">HIMALAYAPATI NEWSROOM</span><h1>${esc(category[0].toUpperCase()+category.slice(1))} News</h1></div></div><div class="story-grid">${items.length?items.map(card).join(""):'<div class="empty-state">No stories in this section yet.</div>'}</div>`;
}
async function search(q){$("#homeView").classList.add("hidden");$("#articleView").classList.add("hidden");const view=$("#categoryView");view.classList.remove("hidden");const posts=await getPosts("?search="+encodeURIComponent(q));const items=posts.filter(p=>p.status==="published");view.innerHTML=`<div class="section-heading"><div><span class="eyebrow">SEARCH RESULTS</span><h1>“${esc(q)}”</h1></div></div><div class="story-grid">${items.length?items.map(card).join(""):'<div class="empty-state">No matching stories found.</div>'}</div>`}
document.addEventListener("DOMContentLoaded",()=>{
 $("#year").textContent=new Date().getFullYear();$("#todayLine").textContent=new Date().toLocaleDateString("en-NP",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
 $("#menuToggle").addEventListener("click",()=>$("#navLinks").classList.toggle("open"));
 $("#searchForm").addEventListener("submit",e=>{e.preventDefault();const q=$("#searchInput").value.trim();if(q)search(q)});
 const params=new URLSearchParams(location.search);
 if(params.has("article"))renderArticle(params.get("article"));else if(params.has("category"))renderCategory(params.get("category"));else renderHome();
});

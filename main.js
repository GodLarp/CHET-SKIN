(() => {
  const $ = s => document.querySelector(s);
  const seed = [
    {id:1,hero:"Chou",name:"Thunderfist",role:"Fighter",tier:"Epic",image:"",zip:"",patch:"",featured:true,pub:true},
    {id:2,hero:"Miya",name:"Moon Priestess",role:"Marksman",tier:"Legend",image:"",zip:"",patch:"",featured:true,pub:true},
    {id:3,hero:"Gusion",name:"Cosmic Gleam",role:"Assassin",tier:"Collector",image:"",zip:"",patch:"",featured:true,pub:false},
    {id:4,hero:"Angela",name:"Scream Doll",role:"Support",tier:"Epic",image:"",zip:"",patch:"",featured:false,pub:true},
    {id:5,hero:"Yin",name:"Eternal Guardian",role:"Fighter",tier:"Special",image:"",zip:"",patch:"",featured:false,pub:true},
    {id:6,hero:"Lunox",name:"Divine Goddess",role:"Mage",tier:"Legend",image:"",zip:"",patch:"",featured:false,pub:false},
    {id:7,hero:"Tigreal",name:"Gold Baron",role:"Tank",tier:"Epic",image:"",zip:"",patch:"",featured:false,pub:true},
    {id:8,hero:"Layla",name:"Miss Hikari",role:"Marksman",tier:"Special",image:"",zip:"",patch:"",featured:false,pub:true}
  ];
  let skins = JSON.parse(localStorage.getItem("chet-skins") || "null") || seed;
  let favorites = new Set(JSON.parse(localStorage.getItem("chet-favs") || "[]"));
  let onlyFav = false, limit = 8, featureIndex = 0;
  const save = () => localStorage.setItem("chet-skins", JSON.stringify(skins));
  const safeUrl = value => { try { const u = new URL(value, location.href); return ["https:","http:"].includes(u.protocol) ? u.href : ""; } catch { return ""; } };
  const art = s => s.image && safeUrl(s.image) ? `<img src="${safeUrl(s.image)}" alt="">` : `<span class="placeholder">${s.hero.slice(0,1).toUpperCase()}</span>`;
  const card = s => `<article class="skin-card" data-id="${s.id}"><div class="art">${art(s)}</div><div class="card-info"><h3>${esc(s.name)}</h3><p>${esc(s.hero)} · ${esc(s.role)}</p><div class="meta"><span class="pill">${esc(s.tier)}</span><span class="status ${s.pub && (s.zip||s.patch) ? "" : "off"}">${s.pub && (s.zip||s.patch) ? "● Available" : "● Unavailable"}</span></div></div></article>`;
  const esc = x => String(x || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function render() {
    const q = $("#searchInput").value.toLowerCase(), role = $("#roleFilter").value, tier = $("#tierFilter").value;
    const filtered = skins.filter(s => (!q || `${s.hero} ${s.name}`.toLowerCase().includes(q)) && (!role || s.role===role) && (!tier || s.tier===tier) && (!onlyFav || favorites.has(s.id)));
    $("#skinGrid").innerHTML = filtered.slice(0,limit).map(card).join("") || `<p class="muted">No skins found. Try another search.</p>`;
    $("#resultLabel").textContent = `${filtered.length} results`;
    $("#loadMore").hidden = filtered.length <= limit;
    $("#heroCount").textContent = new Set(skins.map(s=>s.hero)).size;
    $("#skinCount").textContent = skins.length;
    $("#availableCount").textContent = skins.filter(s=>s.pub && (s.zip||s.patch)).length;
    const featured = skins.filter(s=>s.featured);
    $("#featuredList").innerHTML = featured.length ? [0,1,2].map(n=>featured[(featureIndex+n)%featured.length]).filter(Boolean).map(s=>`<article class="feature-card" data-id="${s.id}"><div class="art">${art(s)}</div><div class="card-info"><h3>${esc(s.name)}</h3><p>${esc(s.hero)} · ${esc(s.tier)}</p></div></article>`).join("") : `<p class="muted">No featured skins yet.</p>`;
    $("#year").textContent = new Date().getFullYear();
  }
  function openSkin(id) {
    const s=skins.find(x=>x.id===Number(id)); if(!s)return;
    const links = (s.zip?`<a href="${esc(safeUrl(s.zip))}" target="_blank" rel="noopener">Download ZIP</a>`:"")+(s.patch?`<a href="${esc(safeUrl(s.patch))}" target="_blank" rel="noopener">3105 Patch</a>`:"");
    $("#dialogContent").innerHTML=`<div class="art" style="height:180px;border-radius:12px">${art(s)}</div><h2>${esc(s.name)}</h2><p class="muted">${esc(s.hero)} · ${esc(s.role)} · ${esc(s.tier)}</p><p>${s.pub && links ? "Downloads are listed below." : "This skin is not currently available for download."}</p><div class="download-row">${s.pub?links:""}</div><button id="favCurrent" class="filter-btn">${favorites.has(s.id)?"★ Remove favorite":"☆ Add favorite"}</button>`;
    $("#favCurrent").onclick=()=>{favorites.has(s.id)?favorites.delete(s.id):favorites.add(s.id);localStorage.setItem("chet-favs",JSON.stringify([...favorites]));openSkin(id);render();};
    $("#skinDialog").showModal();
  }
  $("#skinGrid").addEventListener("click",e=>{const c=e.target.closest("[data-id]");if(c)openSkin(c.dataset.id);});
  $("#featuredList").addEventListener("click",e=>{const c=e.target.closest("[data-id]");if(c)openSkin(c.dataset.id);});
  ["searchInput","roleFilter","tierFilter"].forEach(id=>$("#"+id).addEventListener("input",()=>{limit=8;render();}));
  $("#favoritesBtn").onclick=()=>{onlyFav=!onlyFav;$("#favoritesBtn").classList.toggle("selected",onlyFav);$("#favoritesBtn").textContent=onlyFav?"★ Favorites":"☆ Favorites";render();};
  $("#loadMore").onclick=()=>{limit+=8;render();};
  $("#prevFeature").onclick=()=>{featureIndex=Math.max(0,featureIndex-1);render();};
  $("#nextFeature").onclick=()=>{featureIndex++;render();};
  $("#themeBtn").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("chet-theme",document.body.classList.contains("light")?"light":"dark");};
  if(localStorage.getItem("chet-theme")==="light")document.body.classList.add("light");
  $("#adminBtn").onclick=()=>{renderAdmin();$("#adminDialog").showModal();};
  function renderAdmin(){ $("#adminList").innerHTML="<h3>Current skins</h3>"+skins.map(s=>`<div class="admin-item"><span>${esc(s.hero)} — ${esc(s.name)}</span><button data-remove="${s.id}">Delete</button></div>`).join("");}
  $("#adminList").addEventListener("click",e=>{const id=e.target.dataset.remove;if(id){skins=skins.filter(s=>s.id!==Number(id));save();render();renderAdmin();}});
  $("#skinForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);skins.unshift({id:Date.now(),hero:f.get("hero"),name:f.get("name"),role:f.get("role"),tier:f.get("tier"),image:f.get("image"),zip:f.get("zip"),patch:f.get("patch"),featured:f.has("featured"),pub:f.has("pub")});save();e.target.reset();render();renderAdmin();};
  document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
  document.querySelectorAll("dialog").forEach(d=>d.addEventListener("click",e=>{if(e.target===d)d.close();}));
  render();
})();
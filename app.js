const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{return JSON.parse(localStorage.getItem("vn-"+k))??d}catch{return d}},set(k,v){localStorage.setItem("vn-"+k,JSON.stringify(v))}};
let hearts=store.get("hearts",{}), checks=store.get("checks",{});
function go(id){$$(".page").forEach(p=>p.classList.toggle("active",p.id===id));$$("nav button").forEach(b=>b.classList.toggle("active",b.dataset.go===id));window.scrollTo({top:0});}
$$("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));

function renderVillagers(q=""){
  const list=VILLAGERS.filter(v=>(v.name+v.ar+v.loves.join(" ")).toLowerCase().includes(q.toLowerCase()));
  $("#v-count").textContent=`${list.length} قروياً — اضغط القلوب لحفظ علاقتك`;
  $("#v-list").innerHTML=list.map(v=>`<article class="villager">
    <img src="${v.img}" alt="${v.name}" loading="lazy" onerror="this.onerror=null;this.src='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22128%22 height=%22128%22><rect width=%22128%22 height=%22128%22 fill=%22%232a1454%22/><text x=%2264%22 y=%2278%22 font-size=%2252%22 text-anchor=%22middle%22 fill=%22%23facc15%22>${v.name[0]}</text></svg>')">
    <div><h3>${v.ar} <span>${v.name}</span></h3>
    <div class="meta">🎂 ${v.day} ${v.season}</div>
    <div class="loves">💜 يحب: ${v.loves.join("، ")}</div>
    <div class="hearts" data-name="${v.name}">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<button aria-label="${n} قلوب" class="${(hearts[v.name]||0)>=n?"on":""}" data-n="${n}">❤️</button>`).join("")}</div>
    </div></article>`).join("")||"<p>لا نتائج مطابقة.</p>";
  $$(".hearts button").forEach(b=>b.onclick=()=>{const name=b.parentElement.dataset.name,n=+b.dataset.n;hearts[name]=hearts[name]===n?0:n;store.set("hearts",hearts);renderVillagers($("#q").value);stats();});
}
function bundleDone(b){const need=b.name.match(/\((\d+) من/);const got=b.items.filter((_,i)=>checks[b.id+"-"+i]).length;return got>=(need?+need[1]:b.items.length);}
function renderBundles(q=""){
  const list=BUNDLES.filter(b=>(b.room+b.name+b.items.join(" ")).toLowerCase().includes(q.toLowerCase()));
  $("#c-count").textContent=`${list.filter(bundleDone).length} من ${list.length} حزمة مكتملة في العرض الحالي`;
  let room="";
  $("#c-list").innerHTML=list.map(b=>{const head=b.room!==room?`<h3 style="color:#facc15">${room=b.room}</h3>`:"";
    return head+`<article class="bundle ${bundleDone(b)?"done":""}"><div class="room">${b.room}</div><h3>${b.name}</h3>
    ${b.items.map((it,i)=>`<label><input type="checkbox" data-k="${b.id}-${i}" ${checks[b.id+"-"+i]?"checked":""}> ${it}</label>`).join("")}</article>`;}).join("")||"<p>لا نتائج مطابقة.</p>";
  $$("#c-list input").forEach(c=>c.onchange=()=>{checks[c.dataset.k]=c.checked;store.set("checks",checks);renderBundles($("#q").value);stats();});
}
function renderSeason(name){
  $$("#season-tabs button").forEach(b=>b.classList.toggle("active",b.dataset.s===name));
  const s=SEASONS[name], bdays=VILLAGERS.filter(v=>v.season===name).sort((a,b)=>a.day-b.day);
  $("#season-body").innerHTML=`<h3>${s.icon} محاصيل ${name}</h3><div class="chips">${s.crops.map(c=>`<span class="chip">${c}</span>`).join("")}</div>
  <h3>🎉 المهرجانات</h3>${s.festivals.map(([d,f])=>`<div class="fest"><b>يوم ${d}</b><span>${f}</span></div>`).join("")}
  <h3>🎂 أعياد الميلاد</h3>${bdays.map(v=>`<div class="fest"><b>يوم ${v.day}</b><span>${v.ar} (${v.name})</span></div>`).join("")}`;
}
$("#season-tabs").innerHTML=Object.keys(SEASONS).map(s=>`<button data-s="${s}">${SEASONS[s].icon} ${s}</button>`).join("");
$$("#season-tabs button").forEach(b=>b.onclick=()=>renderSeason(b.dataset.s));
$("#info-list").innerHTML=GUIDES.map(([t,p])=>`<article class="guide"><h3>${t}</h3><p>${p}</p></article>`).join("");
function stats(){
  const vdone=VILLAGERS.filter(v=>(hearts[v.name]||0)>=8).length, cdone=BUNDLES.filter(bundleDone).length;
  $("#bar-v").style.width=(vdone/VILLAGERS.length*100)+"%";$("#stat-v").textContent=`${vdone} علاقة قوية من ${VILLAGERS.length} قروياً`;
  $("#bar-c").style.width=(cdone/BUNDLES.length*100)+"%";$("#stat-c").textContent=`أكملت ${cdone} من ${BUNDLES.length} حزمة`;
}
$("#q").addEventListener("input",e=>{const q=e.target.value.trim();renderVillagers(q);renderBundles(q);if(q)go("villagers");});
renderVillagers();renderBundles();renderSeason("الربيع");stats();

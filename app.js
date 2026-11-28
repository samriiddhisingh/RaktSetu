/* RaktSetu app logic: voice input, parser, read-back, search, page transition */
"use strict";
const $=s=>document.querySelector(s);
const reduced=matchMedia("(prefers-reduced-motion:reduce)").matches;
const GR=["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const LANG={hi:"hi-IN",en:"en-IN",ta:"ta-IN",bn:"bn-IN"};
const LN={hi:"हिंदी",en:"English",ta:"தமிழ்",bn:"বাংলা"};
const CITY={
Lucknow:{ll:[26.8467,80.9462],re:/lucknow|लखनऊ|லக்னோ|লখনউ/,n:{hi:"लखनऊ",en:"Lucknow",ta:"லக்னோ",bn:"লখনউ"}},
Sitapur:{ll:[27.57,80.68],re:/sitapur|सीतापुर|சீதாபூர்|সীতাপুর/,n:{hi:"सीतापुर",en:"Sitapur",ta:"சீதாபூர்",bn:"সীতাপুর"}},
Kanpur:{ll:[26.4499,80.3319],re:/kanpur|कानपुर|கான்பூர்|কানপুর/,n:{hi:"कानपुर",en:"Kanpur",ta:"கான்பூர்",bn:"কানপুর"}},
Varanasi:{ll:[25.3176,82.9739],re:/varanasi|banaras|वाराणसी|बनारस|வாரணாசி|বারাণসী/,n:{hi:"वाराणसी",en:"Varanasi",ta:"வாரணாசி",bn:"বারাণসী"}}};
const CN={w:{hi:"खून",en:"blood",ta:"இரத்தம்",bn:"রক্ত"},p:{hi:"प्लेटलेट्स",en:"platelets",ta:"பிளேட்லெட்",bn:"প্লেটলেট"}};
const sp=g=>g.replace("+"," positive").replace("-"," negative");
const T={
hi:{hello:"नमस्ते। बताइए, किस खून की ज़रूरत है?",listen:"सुन रहा हूँ…",nos:"आवाज़ सुनाई नहीं दी। माइक दबाकर फिर बोलिए।",fill:"कुछ जानकारी छूट गई। कृपया ग्रुप, यूनिट और शहर चुनें।",
rb:(g,u,c,ci)=>`आपको ${ci} में ${sp(g)} ${c} की ${u} यूनिट चाहिए। क्या यह सही है?`,yes:"हाँ",no:"नहीं",
found:(n,ci)=>`${ci} के पास ${n} ब्लड बैंक मिले।`,line:(b,k,u,a)=>`${b}, ${k} किलोमीटर दूर, ${u} यूनिट, ${a}।`,ago:h=>`${h} घंटे पहले अपडेट`,
none:"इस ग्रुप का स्टॉक पास में नहीं मिला। नज़दीकी ब्लड बैंक को फ़ोन करके पूछें।",unsup:"इस ब्राउज़र में आवाज़ उपलब्ध नहीं है। टाइप करें या चुनें।"},
en:{hello:"Hello. Tell me what blood you need.",listen:"Listening…",nos:"I didn’t hear anything. Tap the mic and try again.",fill:"Something is missing. Please choose the group, units and city.",
rb:(g,u,c,ci)=>`You need ${u} unit${u>1?"s":""} of ${sp(g)} ${c} in ${ci}. Is that correct?`,yes:"Yes",no:"No",
found:(n,ci)=>`Found ${n} blood bank${n>1?"s":""} near ${ci}.`,line:(b,k,u,a)=>`${b}, ${k} kilometres away, ${u} units, ${a}.`,ago:h=>`updated ${h} hours ago`,
none:"No stock of this group nearby. Please call the nearest blood banks to ask.",unsup:"Voice isn’t available in this browser. Type or tap instead."},
ta:{hello:"வணக்கம். உங்களுக்கு என்ன இரத்தம் தேவை?",listen:"கேட்கிறேன்…",nos:"குரல் கேட்கவில்லை. மைக்கைத் தட்டி மீண்டும் பேசுங்கள்.",fill:"சில தகவல்கள் இல்லை. குழு, அலகுகள், நகரத்தைத் தேர்ந்தெடுங்கள்.",
rb:(g,u,c,ci)=>`${ci} நகரத்தில் ${sp(g)} ${c} ${u} அலகு தேவை. சரியா?`,yes:"ஆம்",no:"இல்லை",
found:(n,ci)=>`${ci} அருகே ${n} இரத்த வங்கிகள் கிடைத்தன.`,line:(b,k,u,a)=>`${b}, ${k} கிலோமீட்டர் தொலைவு, ${u} அலகு, ${a}.`,ago:h=>`${h} மணி நேரம் முன் புதுப்பிக்கப்பட்டது`,
none:"இந்த குழுவின் இருப்பு அருகில் இல்லை. அருகிலுள்ள இரத்த வங்கிகளை அழைத்து கேளுங்கள்.",unsup:"இந்த உலாவியில் குரல் இல்லை. தட்டச்சு செய்யுங்கள்."},
bn:{hello:"নমস্কার। আপনার কোন রক্ত দরকার?",listen:"শুনছি…",nos:"কিছু শোনা যায়নি। মাইক চেপে আবার বলুন।",fill:"কিছু তথ্য বাদ গেছে। গ্রুপ, ইউনিট ও শহর বেছে নিন।",
rb:(g,u,c,ci)=>`আপনার ${ci} শহরে ${sp(g)} ${c} ${u} ইউনিট দরকার। ঠিক আছে?`,yes:"হ্যাঁ",no:"না",
found:(n,ci)=>`${ci} এর কাছে ${n}টি ব্লাড ব্যাংক পাওয়া গেছে।`,line:(b,k,u,a)=>`${b}, ${k} কিলোমিটার দূরে, ${u} ইউনিট, ${a}।`,ago:h=>`${h} ঘণ্টা আগে আপডেট`,
none:"এই গ্রুপের মজুত কাছে নেই। কাছের ব্লাড ব্যাংকে ফোন করে জিজ্ঞাসা করুন।",unsup:"এই ব্রাউজারে ভয়েস নেই। টাইপ করুন।"}};
let L=(()=>{try{return localStorage.getItem("rs-lang")||"hi"}catch(e){return"hi"}})();if(!LANG[L])L="hi";
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const BK=[["City Blood Bank","Lucknow",26.8467,80.9462],["Gomti Nagar Blood Centre","Lucknow",26.86,81.01],["Charbagh Blood Bank","Lucknow",26.83,80.92],["Medico Blood Centre","Lucknow",26.89,80.97],
["Sitapur District Blood Bank","Sitapur",27.57,80.68],["Sitapur Blood Storage Centre","Sitapur",27.56,80.69],["Kanpur Central Blood Bank","Kanpur",26.4499,80.3319],["Swaroop Nagar Blood Bank","Kanpur",26.47,80.35],
["Civil Lines Blood Centre","Kanpur",26.46,80.34],["Banaras Blood Bank","Varanasi",25.3176,82.9739],["Lanka Blood Centre","Varanasi",25.28,82.99],["Cantt Blood Bank","Varanasi",25.33,82.96]]
.map((b,i)=>{const s={w:{},p:{}};GR.forEach(g=>{s.w[g]=Math.floor(rnd()*13)*(rnd()>.25);s.p[g]=Math.floor(rnd()*7)*(rnd()>.4)});return{n:b[0],c:b[1],ll:[b[2],b[3]],s,h:[2,.5,6,27,3,9,30,1,12,4,20,8][i]}});
BK[0].s.w["B-"]=5;BK[4].s.w["B-"]=0;BK[5].s.w["B-"]=0;BK[1].s.w["B-"]=2;
function km(a,b){const r=x=>x*Math.PI/180,dl=r(b[0]-a[0]),dn=r(b[1]-a[1]);const h=Math.sin(dl/2)**2+Math.cos(r(a[0]))*Math.cos(r(b[0]))*Math.sin(dn/2)**2;return 12742*Math.asin(Math.sqrt(h))}
const W={one:1,ek:1,"एक":1,"ஒன்று":1,"ஒரு":1,"এক":1,two:2,do:2,"दो":2,"இரண்டு":2,"ரெண்டு":2,"দুই":2,"দুটি":2,three:3,teen:3,"तीन":3,"மூன்று":3,"তিন":3,four:4,char:4,chaar:4,"चार":4,"நான்கு":4,"চার":4,five:5,paanch:5,panch:5,"पाँच":5,"पांच":5,"ஐந்து":5,"পাঁচ":5};
function parse(s){
let t=" "+s.toLowerCase()+" ";
t=t.replace(/negative|neg\b|minus|नेगेटिव|निगेटिव|नेगटिव|माइनस|நெகட்டிவ்|நெகடிவ்|নেগেটিভ|মাইনাস/g," - ").replace(/positive|pos\b|plus|पॉज़िटिव|पॉजिटिव|पोजिटिव|प्लस|பாசிட்டிவ்|பாசிடிவ்|পজিটিভ|পজেটিভ|প্লাস/g," + ");
const m=t.match(/(?<!\S)(ए\s?बी|ஏ\s?பி|এ\s?বি|ab|बी|பி|বি|b|ओ|ஓ|ও|o|ए|ஏ|এ|a)\s*([+-])/);
let g=null;
if(m){const k=m[1].replace(/\s/g,"");g=(/^(एबी|ஏபி|এবি|ab)$/.test(k)?"AB":/^(बी|பி|বি|b)$/.test(k)?"B":/^(ओ|ஓ|ও|o)$/.test(k)?"O":"A")+m[2]}
let u=null;const d=t.match(/(?<!\d)(\d{1,2})(?!\d)/);
if(d)u=+d[1];else for(const w of t.split(/[\s,.।]+/)){if(W[w]){u=W[w];break}}
if(u>10)u=null;
const c=/platelet|प्लेटलेट|பிளேட்லெட்|প্লেটলেট/.test(t)?"p":"w";
let city=null;for(const k in CITY)if(CITY[k].re.test(t)){city=k;break}
return{g,u,c,city,emerg:/bleeding|unconscious|accident|बेहोश|दुर्घटना|மயக்கம்|অজ্ঞান/.test(t)}}
function speak(x){$("#status").textContent=x;if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(x);u.lang=LANG[L];u.onstart=()=>document.body.classList.add("talk");u.onend=u.onerror=()=>document.body.classList.remove("talk");speechSynthesis.speak(u)}
function setLang(l){L=l;try{localStorage.setItem("rs-lang",l)}catch(e){}
document.querySelectorAll("#langs .chip").forEach(b=>b.setAttribute("aria-pressed",b.dataset.l===l));
$("#yes").textContent=T[l].yes;$("#no").textContent=T[l].no;
$("#fcity").innerHTML='<option value="">—</option>'+Object.keys(CITY).map(k=>`<option value="${k}">${CITY[k].n[l]}</option>`).join("")}
function fillForm(r){$("#fg").value=r.g||"";$("#fu").value=r.u||"";$("#fc").value=r.c||"w";$("#fcity").value=r.city||"";chk()}
function cur(){return{g:$("#fg").value,u:+$("#fu").value,c:$("#fc").value,city:$("#fcity").value}}
function chk(){const r=cur();$("#yes").disabled=!(r.g&&r.u&&r.city)}
function handle(text){$("#results").hidden=true;const r=parse(text);$("#emerg").hidden=!r.emerg;$("#confirm").hidden=false;fillForm(r);if(r.g&&r.u&&r.city)readBack();else speak(T[L].fill)}
function readBack(){const r=cur();const t=T[L].rb(r.g,r.u,CN[r.c][L],CITY[r.city].n[L]);$("#rb").textContent=t;speak(t)}
function listen(){
if(!SR){speak(T[L].unsup);return}
window.speechSynthesis&&speechSynthesis.cancel();
const r=new SR();r.lang=LANG[L];r.interimResults=false;r.maxAlternatives=1;let got=false;
r.onstart=()=>{$("#mic").classList.add("on");$("#status").textContent=T[L].listen};
r.onresult=e=>{got=true;const x=e.results[0][0].transcript;$("#typed").value=x;handle(x)};
r.onerror=()=>{};
r.onend=()=>{$("#mic").classList.remove("on");if(!got)speak(T[L].nos)};
try{r.start()}catch(e){speak(T[L].nos)}}
function search(){
const q=cur(),ctr=CITY[q.city].ll,k=q.c==="w"?"w":"p";
const all=BK.map(b=>({b,d:km(ctr,b.ll),u:b.s[k][q.g]})).sort((a,b)=>a.d-b.d);
let used=0,list=[];
for(const R of [50,100,200]){list=all.filter(x=>x.d<=R&&x.u>0);used=R;if(list.length)break}
const none=!list.length;
if(none){list=all.slice(0,5);used=0}
list.sort((a,b)=>(b.u>=q.u)-(a.u>=q.u)||a.d-b.d);
const top=list.slice(0,none?5:3),S=T[L],ci=CITY[q.city].n[L];
let h=`<div class="card"><h3>${q.g} ${q.c==="w"?"whole blood":"platelets"} · ${q.u} unit${q.u>1?"s":""} · ${q.city}</h3>`;
if(used>50)h+=`<div class="note">Nothing within 50 km. Search widened to ${used} km.</div>`;
if(none)h+=`<div class="note">${S.none}</div>`;
h+=top.map((x,i)=>{const hh=x.b.h<1?"<1":Math.round(x.b.h),old=x.b.h>24;
return`<div class="bank" style="--k:${i}"><b>${x.b.n}</b> <span class="meta">${x.b.c} · ${Math.round(x.d)} km</span><div><span class="u">${x.u}</span> units of ${q.g} <span class="meta">(${q.u} needed)</span></div><div><span class="tag2 v">Verified (demo)</span><span class="tag2 ${old?"w":""}">Updated ${hh} h ago</span>${old?'<span class="tag2 w">May be outdated, please call to confirm</span>':""}</div><div style="margin-top:6px"><button class="btn" data-call="${x.b.n}">Call (demo)</button></div></div>`}).join("")+"</div>";
const el=$("#results");el.innerHTML=h;el.hidden=false;countUp(el);if(!reduced)el.scrollIntoView({behavior:"smooth",block:"start"});
if(!none){speak([S.found(top.length,ci)].concat(top.map(x=>S.line(x.b.n,Math.round(x.d),x.u,S.ago(x.b.h<1?"1":Math.round(x.b.h))))).join(" "))}else speak(S.none)}
function countUp(root){if(reduced)return;root.querySelectorAll(".u").forEach(el=>{const n=+el.textContent,t0=performance.now();(function f(t){const p=Math.min((t-t0)/700,1);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)})}

/* ---- page transition: circular wipe from the click point ---- */
let page="landing",busy=false;
function show(v){if(v===page)return;page=v;$("#landing").classList.toggle("on",v==="landing");$("#find").classList.toggle("on",v==="find");scrollTo(0,0)}
function go(v,e){
if(busy||v===page)return;
if(reduced){show(v);location.hash=v;if(v==="find")speak(T[L].hello);return}
busy=true;const w=$("#wipe"),x=e&&e.clientX?e.clientX:innerWidth/2,y=e&&e.clientY?e.clientY:innerHeight/2;
const r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+20;
w.style.display="grid";
w.animate([{clipPath:`circle(0px at ${x}px ${y}px)`},{clipPath:`circle(${r}px at ${x}px ${y}px)`}],{duration:750,easing:"cubic-bezier(.7,0,.2,1)",fill:"forwards"}).onfinish=()=>{
show(v);location.hash=v;
w.animate([{clipPath:`circle(${r}px at 50% 50%)`},{clipPath:"circle(0px at 50% 50%)"}],{duration:700,delay:150,easing:"cubic-bezier(.7,0,.2,1)",fill:"forwards"}).onfinish=()=>{w.style.display="none";busy=false;if(v==="find")speak(T[L].hello)}}}
addEventListener("hashchange",()=>{if(busy)return;show(location.hash==="#find"?"find":"landing")});

function init(){
$("#langs").innerHTML=Object.keys(LN).map(l=>`<button class="chip" data-l="${l}" aria-pressed="false">${LN[l]}</button>`).join("");
$("#langs").onclick=e=>{const l=e.target.dataset.l;if(l){setLang(l);speak(T[l].hello)}};
$("#fg").innerHTML='<option value="">—</option>'+GR.map(g=>`<option>${g}</option>`).join("");
$("#fu").innerHTML='<option value="">—</option>'+[1,2,3,4,5,6,7,8,9,10].map(n=>`<option>${n}</option>`).join("");
["#fg","#fu","#fc","#fcity"].forEach(s=>$(s).onchange=()=>{chk();if(!$("#yes").disabled)readBack()});
$("#mic").onclick=listen;
$("#go").onclick=()=>{const v=$("#typed").value.trim();if(v)handle(v)};
$("#typed").onkeydown=e=>{if(e.key==="Enter")$("#go").click()};
$("#manual").onclick=()=>{$("#results").hidden=true;$("#confirm").hidden=false;fillForm({});$("#rb").textContent="";speak(T[L].fill)};
$("#yes").onclick=search;
$("#no").onclick=()=>{$("#results").hidden=true;$("#rb").textContent="";speak(T[L].fill)};
$("#results").onclick=e=>{const n=e.target.dataset.call;if(n)alert("Demo only. In a real deployment this would dial "+n+".")};
$("#landing").onclick=e=>go("find",e);
$("#back").onclick=e=>go("landing",e);
document.querySelectorAll(".lc,#find .in").forEach(p=>[...p.children].forEach((c,i)=>c.style.setProperty("--i",i)));
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest(".btn,.chip,#mic,.cta");if(!b||b.disabled)return;const r=b.getBoundingClientRect(),s=document.createElement("span"),d=Math.max(r.width,r.height)/2;s.className="rip";s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.appendChild(s);setTimeout(()=>s.remove(),650)});
if(matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches){
document.addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest("#find .card");if(!c)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(900px) rotateY(${x*5}deg) rotateX(${-y*5}deg)`});
document.addEventListener("pointerout",e=>{const c=e.target.closest&&e.target.closest("#find .card");if(c&&!c.contains(e.relatedTarget))c.style.transform=""})}
const WS=["हिंदी","தமிழ்","বাংলা","English"];let wi=0;const rot=$("#rot");
if(!reduced)setInterval(()=>{wi=(wi+1)%4;rot.classList.remove("flip");void rot.offsetWidth;rot.textContent=WS[wi];rot.classList.add("flip")},2000);
setLang(L);
if(location.hash==="#find")show("find")}
init();

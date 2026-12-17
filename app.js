
const ASSETS={"hero": "hero.jpg", "men": "men.jpg", "women": "women.jpg", "couple": "couple.jpg", "footer": "footer.jpg", "watch1": "watch1.jpg", "watch2": "watch2.jpg", "watch3": "watch3.jpg", "watch4": "watch4.jpg"};
const SUPABASE_URL='https://oxhwpzfxzbyhdsuwepvr.supabase.co';
const SUPABASE_KEY='sb_publishable_k414xbS3NgFW0tGEhlsz0A_ByW2JWTH';
/* ===== v25: بيانات التحويل (حط أرقامك الحقيقية هنا) =====
   سيبه فاضي لحد ما تحط الرقم الصح. وهو فاضي، الشات/الطلب هيقول للعميل
   إن بيانات التحويل هتوصله على واتساب بعد تأكيد الطلب. */
const PAY_INFO={vodafone_cash:{handle:'01020189483',link:'http://vf.eg/vfcash?id=mt&qrId=1gSjUH'},instapay:{handle:'khoder15@instapay',link:'https://ipn.eg/S/khoder15/instapay/2MGZ2N'}};
const STORE_WA='201020189483';
var NEW_ORDER_STATUS='new';
let db=null, products=[], gender='all', cart=JSON.parse(localStorage.getItem('5der_cart_v2')||'[]');
/* ===== v42: محتوى المتجر من site_settings + الأقسام من categories ===== */
var SITE={branding:{},homepage:{},storefront:{},images:{}}, SITE_CATS=[];
function curLabel(){return 'EGP'}
function siteBrand(){return (((SITE.branding||{}).brand)||'').trim()||'5DER'}
function siteTagline(){return (((SITE.branding||{}).tagline)||'').trim()||'YOUR TIME. YOUR STYLE.'}
async function loadSiteSettings(){try{if(!window.supabase)return;db=db||window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
 var r=await db.from('site_settings').select('setting_key,setting_value');if(r.error)throw r.error;
 (r.data||[]).forEach(function(row){if(row&&row.setting_key)SITE[row.setting_key]=row.setting_value||{}});
 applySiteSettings();applyPolicies()}catch(e){console.warn('Settings sync pending:',e.message)}}

/* ===== v49: سلايدر الهيرو من hero_slides ===== */
var HERO={slides:[],idx:0,timer:null,autoplay:true,speed:6000,tx:null,dTitle:'',dSub:'',dBtn:''};
function heroCfg(){
 var c=(SITE&&SITE.hero)||{};
 var on=(c.autoplay===false||String(c.autoplay)==='false')?false:true;
 var sp=parseInt(c.speed,10); if(!(sp>=2500&&sp<=20000))sp=6000;
 return {autoplay:on,speed:sp};
}
async function loadHeroSlides(){
 try{
  if(!window.supabase)return;
  db=db||window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  var r=await db.from('hero_slides').select('id,position,image_url,video_url,title,subtitle,cta_label,cta_href,is_active').eq('is_active',true).order('position',{ascending:true});
  if(r.error)throw r.error;
  var rows=(r.data||[]).filter(function(x){return x&&String(x.image_url||'').trim()});
  if(!rows.length)return;
  HERO.slides=rows;buildHero();
 }catch(e){console.warn('Hero slides pending:',e.message)}
}
function buildHero(){
 var el=document.getElementById('hero'); if(!el||!HERO.slides.length)return;
 var c=heroCfg(); HERO.autoplay=c.autoplay; HERO.speed=c.speed;
 var hh=(SITE.homepage||{});
 var t0=el.querySelector('.hero-content h1'),p0=el.querySelector('.hero-content p'),b0=el.querySelector('.hero-content .gold-btn');
 HERO.dTitle=String(hh.hero_title||'').trim()||(t0?t0.textContent.trim():'');
 HERO.dSub=String(hh.hero_subtitle||'').trim()||(p0?p0.textContent.trim():'');
 HERO.dBtn=b0?b0.textContent.trim():'تسوق الآن';
 el.classList.add('multi');
 el.removeAttribute('data-act');el.removeAttribute('data-key');el.style.cursor='default';
 el.setAttribute('aria-label','السلايدر');
 var dots=el.querySelector('.hero-dots');
 if(dots){
  dots.innerHTML=HERO.slides.map(function(_,i){return '<i data-i="'+i+'"></i>'}).join('');
  dots.onclick=function(ev){var t=ev.target;if(t&&t.tagName==='I'){var k=parseInt(t.getAttribute('data-i'),10);if(!isNaN(k)){heroShow(k);heroRestart()}}};
 }
 var track=document.createElement('div');track.className='hero-slides';
 track.innerHTML=HERO.slides.map(function(s,i){
  var im=String(s.image_url||'').trim(),vd=String(s.video_url||'').trim();
  if(!vd)return '<div class="hslide'+(i===0?' on':'')+'" style="background-image:url(&quot;'+esc(im)+'&quot;)"></div>';
  /* v50: الشريحة فيها فيديو — الصورة تفضل خلفه، والفيديو يظهر كامل من غير قص،
     وحواليه نسخة مموّهة من نفس الصورة عشان البانر يفضل مليان */
  return '<div class="hslide'+(i===0?' on':'')+' hvid" style="background-image:url(&quot;'+esc(im)+'&quot;)">'+
   '<div class="hv-bg" style="position:absolute;inset:-10%;background-image:inherit;background-size:cover;background-position:center;filter:blur(26px) brightness(.62);z-index:0"></div>'+
   '<video class="hvid" muted playsinline loop disableRemotePlayback preload="'+(i===0?'auto':'none')+'" poster="'+esc(im)+'" data-src="'+esc(vd)+'" style="object-fit:contain;z-index:1"></video>'+
   '<div class="hv-scrim" style="position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(180deg,#00000040,#0000000d 38%,#00000040)"></div>'+
  '</div>';
 }).join('');
 el.insertBefore(track,el.firstChild);
 /* لو الفيديو مش موجود أو مقدرش يتحمّل: نشيله، والصورة اللي وراه هي اللي تفضل */
 track.querySelectorAll('video.hvid').forEach(function(v){
  v.addEventListener('error',function(){
   var l=v.parentNode; if(!l)return;
   var rm=l.querySelectorAll('.hv-bg,.hv-scrim,video.hvid');
   for(var q=0;q<rm.length;q++){try{rm[q].parentNode.removeChild(rm[q])}catch(e){}}
   try{l.classList.remove('hvid')}catch(e){}
  },{once:true});
 });
 if(b0){b0.onclick=function(ev){ev.stopPropagation();heroCta()}}
 el.addEventListener('touchstart',function(ev){HERO.tx=(ev.touches&&ev.touches[0])?ev.touches[0].clientX:null;heroPause()},{passive:true});
 el.addEventListener('touchend',function(ev){
  if(HERO.tx==null)return;
  var x=(ev.changedTouches&&ev.changedTouches[0])?ev.changedTouches[0].clientX:HERO.tx;
  var d=x-HERO.tx;HERO.tx=null;
  if(Math.abs(d)>40){heroShow(HERO.idx+(d<0?1:-1));heroRestart()}else{heroStart()}
 },{passive:true});
 el.addEventListener('mouseenter',heroPause);
 el.addEventListener('mouseleave',heroStart);
 el.addEventListener('keydown',function(ev){
  if(ev.key==='ArrowLeft'){heroShow(HERO.idx+1);heroRestart()}
  if(ev.key==='ArrowRight'){heroShow(HERO.idx-1);heroRestart()}
 });
 document.addEventListener('visibilitychange',function(){
  if(document.hidden){heroPause();heroVidStopAll()}
  else{heroStart();heroVidPlay(HERO.idx)}
 });
 heroShow(0);heroStart();
}
function heroCta(){
 var s=HERO.slides[HERO.idx]||{};
 var href=String(s.cta_href||'').trim();
 if(!href){scrollProducts();return}
 if(href.charAt(0)==='#'){
  var t=document.querySelector(href);
  if(t){t.scrollIntoView({behavior:'smooth'});return}
  scrollProducts();return;
 }
 window.open(href,'_blank','noopener');
}
function heroShow(i){
 var el=document.getElementById('hero');if(!el)return;
 var n=HERO.slides.length;if(!n)return;
 HERO.idx=((i%n)+n)%n;
 var s=HERO.slides[HERO.idx]||{};
 var layers=el.querySelectorAll('.hero-slides .hslide'),k;
 for(k=0;k<layers.length;k++)layers[k].classList.toggle('on',k===HERO.idx);
 heroVidPlay(HERO.idx);
 var dots=el.querySelectorAll('.hero-dots i');
 for(k=0;k<dots.length;k++)dots[k].classList.toggle('on',k===HERO.idx);
 var box=el.querySelector('.hero-content');
 var t=el.querySelector('.hero-content h1'),p=el.querySelector('.hero-content p'),b=el.querySelector('.hero-content .gold-btn');
 if(box)box.classList.add('swap');
 setTimeout(function(){
  if(t)t.textContent=String(s.title||'').trim()||HERO.dTitle;
  if(p)p.textContent=String(s.subtitle||'').trim()||HERO.dSub;
  if(b){var lab=String(s.cta_label||'').trim()||HERO.dBtn;b.textContent=lab}
  if(box)box.classList.remove('swap');
 },180);
}
/* v50: تشغيل فيديو الشريحة الظاهرة بس، ووقف الباقي */
function heroVidPlay(i){
 var layers=document.querySelectorAll('#hero .hero-slides .hslide'),k;
 for(k=0;k<layers.length;k++){
  var v=layers[k].querySelector('video.hvid'); if(!v)continue;
  if(k===i){
   var src=v.getAttribute('data-src');
   if(src&&v.getAttribute('src')!==src)v.setAttribute('src',src);
   try{var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}catch(e){}
  }else{try{v.pause()}catch(e){}}
 }
}
function heroVidStopAll(){
 var vs=document.querySelectorAll('#hero .hero-slides video.hvid'),k;
 for(k=0;k<vs.length;k++){try{vs[k].pause()}catch(e){}}
}
function heroStop(){if(HERO.timer){clearInterval(HERO.timer);HERO.timer=null}}
function heroPause(){heroStop()}
function heroStart(){
 var el=document.getElementById('hero');
 if(!el||!el.classList.contains('multi'))return;
 if(!HERO.autoplay||HERO.slides.length<2)return;
 try{if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}
 heroStop();
 HERO.timer=setInterval(function(){heroShow(HERO.idx+1)},HERO.speed);
}
function heroRestart(){heroStop();heroStart()}
function applySiteSettings(){
 var b=SITE.branding||{},h=SITE.homepage||{},sf=SITE.storefront||{},im=SITE.images||{};
 var brand=siteBrand(),tag=siteTagline(),logo=String(im.logo||'').trim();
 document.querySelectorAll('.brand,.hero-logo').forEach(function(el){
  var hero=el.classList.contains('hero-logo');
  var img=logo?('<img src="'+esc(logo)+'" alt="'+esc(brand)+'" style="height:'+(hero?'clamp(34px,9vw,58px)':'clamp(22px,5vw,32px)')+';display:block;object-fit:contain;margin:0 auto">'):'';
  el.innerHTML=img+esc(brand)+'<small>'+esc(tag)+'</small>';
 });
 var mh=document.querySelector('.mm-head b');if(mh)mh.textContent=brand;
 var ann=document.querySelector('.announcement');
 if(ann){var sp=ann.querySelector('span'),txt=String(h.announcement||'').trim();
  if(txt){if(sp)sp.textContent=txt;ann.style.display=''}else{ann.style.display='none'}}
 var heroEl=document.getElementById('hero');
 var heroStatic=!(window.HERO&&HERO.slides&&HERO.slides.length);
 if(heroEl&&heroStatic){var t=heroEl.querySelector('h1'),p=heroEl.querySelector('p');
  if(t&&String(h.hero_title||'').trim())t.textContent=String(h.hero_title).trim();
  if(p&&String(h.hero_subtitle||'').trim())p.textContent=String(h.hero_subtitle).trim();}
 var heroImg=String(im.hero||'').trim();
 if(heroImg&&heroEl&&heroStatic)heroEl.style.backgroundImage='url("'+heroImg+'")';
 var lab=curLabel(),mn=document.getElementById('cfMin'),mx=document.getElementById('cfMax');
 if(mn)mn.placeholder='من '+lab;
 if(mx)mx.placeholder='إلى '+lab;
 var ct=document.getElementById('cartTotal');if(ct)ct.textContent=money(0);
 applyPaymentMethods(Array.isArray(sf.payment_methods)?sf.payment_methods:null);
 syncAppIcons();
}

/* ===== v56: أيقونة التثبيت تتبع الشعار المختار في الأدمن =====
   app.js يرسم شعار الأدمن بمقاسات 192 و512 و512-maskable، ويخزّنهم في كاش
   اسمه 5der-icons، وsw.js بيقدّمهم مكان ملفات الأيقونة القديمة وقت التثبيت. */
var APP_ICON_CACHE='5der-icons', APP_ICON_SRC='5der-icon-src', appIconBusy=false;
function setAppIconLinks(url){
 try{
  ['icon','apple-touch-icon'].forEach(function(rel){
   var el=document.head.querySelector('link[rel="'+rel+'"]');
   if(!el){el=document.createElement('link');el.setAttribute('rel',rel);document.head.appendChild(el)}
   if(el.getAttribute('href')!==url)el.setAttribute('href',url);
  });
 }catch(e){}
}
function appIconCanvas(img,size,pad){
 var cv=document.createElement('canvas');cv.width=size;cv.height=size;
 var ctx=cv.getContext('2d');
 var w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
 var inner=Math.round(size*(pad||1));
 var s=Math.max(inner/w,inner/h),dw=Math.round(w*s),dh=Math.round(h*s);
 var bg='#080808';
 try{
  var probe=document.createElement('canvas');probe.width=probe.height=8;
  var pc=probe.getContext('2d');pc.drawImage(img,0,0,8,8);
  var px=pc.getImageData(0,0,1,1).data;
  bg='rgb('+px[0]+','+px[1]+','+px[2]+')';
 }catch(e){}
 ctx.fillStyle=bg;ctx.fillRect(0,0,size,size);
 ctx.imageSmoothingQuality='high';
 ctx.drawImage(img,Math.round((size-dw)/2),Math.round((size-dh)/2),dw,dh);
 return cv;
}
async function syncAppIcons(){
 try{
  var url=String(((SITE||{}).images||{}).app_icon||'').trim();
  if(!url)return;
  setAppIconLinks(url);
  if(!('caches' in window)||appIconBusy)return;
  var c=await caches.open(APP_ICON_CACHE);
  var prev=await c.match(APP_ICON_SRC);
  if(prev&&(await prev.text())===url)return;
  appIconBusy=true;
  var img=await new Promise(function(res,rej){
   var i=new Image();i.crossOrigin='anonymous';
   i.onload=function(){res(i)};i.onerror=function(){rej(new Error('icon load failed'))};
   i.src=url;
  });
  var plan=[[192,1],[512,1],[512,0.72]];
  for(var k=0;k<plan.length;k++){
   var size=plan[k][0],pad=plan[k][1];
   var name=pad===1?('/icon-'+size+'.png'):'/icon-maskable.png';
   var blob=await new Promise(function(res){appIconCanvas(img,size,pad).toBlob(res,'image/png')});
   if(!blob)continue;
   await c.put(name,new Response(blob,{headers:{'Content-Type':'image/png','Cache-Control':'no-store'}}));
  }
  await c.put(APP_ICON_SRC,new Response(url));
 }catch(e){console.warn('app icon sync:',e&&e.message)}
 finally{appIconBusy=false}
}
function applyPaymentMethods(pm){
 if(!pm||!pm.length)pm=['cod','vodafone_cash','instapay'];
 var firstOn=null;
 document.querySelectorAll('input[name="cpay"]').forEach(function(inp){
  var card=inp.closest('.pay-card'),on=pm.indexOf(inp.value)>=0;
  if(card){card.style.display=on?'':'none';card.hidden=!on}
  if(on&&!firstOn)firstOn=inp;
  if(!on&&inp.checked)inp.checked=false;
 });
 if(firstOn&&!document.querySelector('input[name="cpay"]:checked'))firstOn.checked=true;
 document.querySelectorAll('.payments .vf-logo').forEach(function(e){e.style.display=pm.indexOf('vodafone_cash')>=0?'':'none'});
 document.querySelectorAll('.payments .ip-logo').forEach(function(e){e.style.display=pm.indexOf('instapay')>=0?'':'none'});
 document.querySelectorAll('.payments .cod-chip').forEach(function(e){e.style.display=pm.indexOf('cod')>=0?'':'none'});
 try{if(typeof renderPayInfo==='function')renderPayInfo()}catch(e){}
}
async function loadSiteCategories(){try{if(!window.supabase)return;db=db||window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
 var r=await db.from('categories').select('id,name_ar,name_en,slug,description,image_url,sort_order,is_active').eq('is_active',true).order('sort_order');
 if(r.error)throw r.error;SITE_CATS=r.data||[];applySiteCategories()}catch(e){console.warn('Categories sync pending:',e.message)}}
function applySiteCategories(){
 if(!SITE_CATS.length)return;
 var bySlug={};SITE_CATS.forEach(function(c){if(c&&c.slug)bySlug[c.slug]=c});
 function fillTile(el,c){
  if(!el)return;
  if(!c){el.style.display='none';return}
  el.style.display='';
  var t=el.querySelector('h2'),d=el.querySelector('p'),btn=el.querySelector('button');
  if(t)t.textContent=(c.name_en||c.name_ar||'');
  if(d)d.textContent=(c.description||c.name_ar||'');
  if(btn){btn.setAttribute('data-act','openCategory');btn.setAttribute('data-arg',String(c.slug))}
  var img=String(c.image_url||'').trim();if(img)el.style.backgroundImage='url("'+img+'")';
 }
 fillTile(document.getElementById('menTile'),bySlug.men);
 fillTile(document.getElementById('womenTile'),bySlug.women);
 fillTile(document.getElementById('coupleTile'),bySlug.couple);
 var swc=bySlug['smart-watch'];
 if(swc){var ste=document.getElementById('smartTile');
  if(ste){var simg=String(swc.image_url||'').trim();if(simg)ste.style.backgroundImage='url("'+simg+'")';
   var sbtn=ste.querySelector('button');if(sbtn){sbtn.setAttribute('data-act','openCategory');sbtn.setAttribute('data-arg','smart-watch')}}}
 Object.keys(bySlug).forEach(function(k){var c=bySlug[k];if(CATMETA[k]&&k!=='smart-watch'){if(c.name_ar)CATMETA[k].t=c.name_ar;if(String(c.description||'').trim())CATMETA[k].s=String(c.description).trim()}});
 document.querySelectorAll('.filter[data-g]').forEach(function(chip){
  var g=chip.getAttribute('data-g');if(!g||g==='all')return;
  var c=bySlug[g];
  if(!c){if(g!=='smart-watch')chip.style.display='none';return}
  chip.style.display='';if(c.name_en)chip.textContent=c.name_en;
 });
 document.querySelectorAll('.mm-item').forEach(function(item){
  var m=item.getAttribute('data-act')==='openCategory'?[null,String(item.getAttribute('data-arg')||'')]:null;if(!m)return;
  var c=bySlug[m[1]],lab=item.querySelector('.mm-t');if(!c||!lab)return;
  lab.textContent=(c.name_en||c.name_ar||lab.textContent);
 });
 var sec=document.getElementById('categories');
 if(sec){
  SITE_CATS.forEach(function(c){
   if(['men','women','couple','smart-watch'].indexOf(c.slug)>=0)return;
   var id='xtile_'+c.slug,ex=document.getElementById(id);
   if(!ex){ex=document.createElement('article');ex.id=id;ex.className='category';ex.setAttribute('role','button');ex.setAttribute('tabindex','0');ex.style.cursor='pointer';ex.style.background='#0b0b0b center/cover no-repeat';
    ex.innerHTML='<div class="category-copy"><h2></h2><p></p><button class="outline-btn">تسوق الآن ←</button></div>';sec.appendChild(ex)}
   ex.querySelector('h2').textContent=(c.name_en||c.name_ar||'');
   ex.querySelector('p').textContent=(c.description||c.name_ar||'');
   ex.onclick=function(){openCatExtra(c.name_ar||c.name_en||'',c.description||'',c.id)};
   var img=String(c.image_url||'').trim();if(img)ex.style.backgroundImage='url("'+img+'")';
  });
 }
 var grid=document.querySelector('#categories .category-grid');
 if(grid){var vis=Array.prototype.filter.call(grid.querySelectorAll('.category'),function(e){return e.style.display!=='none'});
  vis.forEach(function(e){e.style.gridColumn=vis.length===1?'1/-1':''})}
}
function openCatExtra(nameAr,desc,cid){
 openCategory('all');
 var t=document.getElementById('catTitle'),s=document.getElementById('catSub'),cr=document.getElementById('catCrumb');
 if(cr)cr.textContent=nameAr||'كل المنتجات';
 if(t)t.textContent=nameAr||'كل المنتجات';
 if(s)s.textContent=desc||'';
 catState.catId=cid;catState.page=1;renderCategory();
}

var SMART_ART='smart.svg';
var SMART_BAN='smart-ban.svg';
function initVisuals(){document.getElementById('hero').style.backgroundImage=`url("${ASSETS.hero}")`;document.getElementById('menTile').style.backgroundImage=`url("${ASSETS.men}")`;document.getElementById('womenTile').style.backgroundImage=`url("${ASSETS.women}")`;document.getElementById('coupleTile').style.backgroundImage=`url("${ASSETS.couple}")`;ASSETS.smart=SMART_ART;ASSETS.smartb=SMART_BAN;var _st=document.getElementById('smartTile');if(_st)_st.style.backgroundImage='url("'+SMART_ART+'")';document.getElementById('closing').style.backgroundImage=`linear-gradient(90deg,#0005,#0004),url("${ASSETS.footer}")`}
window.showToast=function(m){toast(m)};function toast(s){let t=document.getElementById('toast');t.textContent=s;t.hidden=false;clearTimeout(window.tt);window.tt=setTimeout(()=>t.hidden=true,2600)}
function arCount(n){n=Number(n)||0;return n===1?'منتج':(n===2?'منتجين':(n>=3&&n<=10?'منتجات':'منتج'))}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function money(n){return '\u2066'+new Intl.NumberFormat('en-US').format(Number(n||0))+' '+curLabel()+'\u2069'}
function scrollProducts(){document.getElementById('products').scrollIntoView({behavior:'smooth'})}
function setGender(g){gender=g;document.getElementById('products').classList.toggle('filtered',g!=='all');document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b.dataset.g===g));scrollProducts();renderProducts()}
/* ===== v43: المخزون على الكارت + تقييد الكمية ===== */
function stockNum(p){var v=p?p.stock_quantity:null;if(v===null||v===undefined||v==='')return null;var n=Number(v);return isNaN(n)?null:Math.max(0,n)}
function stockOf(id){var p=products.find(function(x){return x.id===id});return p?stockNum(p):null}
function addBtnHtml(p){var st=stockNum(p);
 if(st===0)return '<button class="add-btn off" data-act="outOfStock">نفدت الكمية</button>';
 return '<button class="add-btn" data-act="addCartStop" data-arg="'+esc(p.id)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3h2l2.2 12h12L22 7H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg> أضف للسلة</button>'+(st!==null&&st<=3?'<div class="stock-low">باقي '+st+' بس</div>':'');
}
function stockBadgeHtml(p){return stockNum(p)===0?'<span class="stock-out">نفدت الكمية</span>':''}
function clampCartToStock(){var changed=false;
 cart.forEach(function(x){var st=stockOf(x.id);if(st==null)return;if(st<=0){x.qty=0;changed=true}else if(Number(x.qty)>st){x.qty=st;changed=true}});
 if(changed){cart=cart.filter(function(x){return Number(x.qty)>0});saveCart();try{updateCart()}catch(e){}toast('عدّلنا الكميات في سلتك حسب المتوفر')}
}
function productCard(p,i){let image=p.primary_image||ASSETS['watch'+(i%4+1)];return `<article class="product" style="cursor:pointer" data-act="openProduct" data-arg="${esc(p.id)}"><div class="product-image"><img src="${esc(image)}" alt="${esc(p.name_ar)}" loading="lazy"><button class="wish${favs.includes(p.id)?' active':''}" aria-label="أضف للمفضلة" data-act="wishToggle" data-arg="${esc(p.id)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20.8 8.7c0 5.5-8.8 11-8.8 11s-8.8-5.5-8.8-11A4.7 4.7 0 0 1 12 6a4.7 4.7 0 0 1 8.8 2.7z"/></svg></button>${p.compare_at_price&&p.compare_at_price>p.price?`<span class="discount">خصم ${Math.round((1-p.price/p.compare_at_price)*100)}%</span>`:''}</div><div class="product-info"><h3><a href="${productUrl(p.id)}">${esc(p.name_ar)}</a></h3>${stockBadgeHtml(p)}<div class="price">${money(p.price)} ${p.compare_at_price&&p.compare_at_price>p.price?`<span class="old-price">${money(p.compare_at_price)}</span>`:''}</div>${addBtnHtml(p)}</div></article>`}
/* v53: أقسام الرئيسية اللي بتتخفي مع صفحات القسم/المنتج */
var HOME_SECTIONS=['hero','categories','products','closing'];
var catState={gender:'all',catId:null,minP:null,maxP:null,brands:[],inStock:false,onSale:false,sort:'new',page:1};
var CATPAGE=12;
var CATMETA={men:{t:'ساعات رجالية',s:'تصاميم عصرية تناسب ذوقك',img:'men'},women:{t:'ساعات حريمي',s:'أناقة في كل تفاصيلك',img:'women'},couple:{t:'ساعات كابلز',s:'ساعات متناسقة للأزواج',img:'couple'},'smart-watch':{t:'Smart Watch',s:'أحدث الساعات الذكية',img:'smartb'},all:{t:'كل المنتجات',s:'تشكيلة 5DER الكاملة',img:'hero'}};
function openCategory(g){catState={gender:g,minP:null,maxP:null,brands:[],inStock:false,onSale:false,sort:'new',page:1};
 if(g==='smart-watch'){var _sw=null;(SITE_CATS||[]).forEach(function(c){if(c&&c.slug==='smart-watch')_sw=c});if(_sw&&_sw.id)catState.catId=_sw.id}
document.getElementById('pdpView').hidden=true;var sv0=document.getElementById('searchView');if(sv0)sv0.hidden=true;pdpState.id=null;try{history.replaceState(null,' ','/')}catch(e){}
HOME_SECTIONS.forEach(function(id){var e=document.getElementById(id);if(e)e.hidden=true});
var bf=document.querySelector('.benefits');if(bf)bf.hidden=true;
document.getElementById('catView').hidden=false;setInfoViews(true);
var m=CATMETA[g]||CATMETA.all;
document.getElementById('catCrumb').textContent=m.t;document.getElementById('catTitle').textContent=m.t;document.getElementById('catSub').textContent=m.s;
document.getElementById('catBanner').style.backgroundImage='linear-gradient(90deg,#000b,#0007),url("'+ASSETS[m.img]+'")';
document.getElementById('catSort').value='new';
document.getElementById('cfMin').value='';document.getElementById('cfMax').value='';
document.getElementById('cfStock').checked=false;document.getElementById('cfSale').checked=false;
document.getElementById('catFilters').classList.remove('open');
renderCatBrands();renderCategory();window.scrollTo({top:0,behavior:'smooth'})}
function showHomeView(){document.getElementById('pdpView').hidden=true;var cv=document.getElementById('catView');if(cv)cv.hidden=true;var sv=document.getElementById('searchView');if(sv)sv.hidden=true;try{history.replaceState(null,' ','/')}catch(e){}seoReset();pdpState.id=null;HOME_SECTIONS.forEach(function(x){var e=document.getElementById(x);if(e)e.hidden=false});var bf=document.querySelector('.benefits');if(bf)bf.hidden=false;setInfoViews(true)}
function goHomePage(){showHomeView();window.scrollTo({top:0,behavior:'smooth'})}
/* v55: صفحتين «من نحن» و«أسئلة شائعة» — بيخفوا من الرئيسية وبيتعرضوا كصفحات لوحدهم */
function setInfoViews(hide){['aboutView','faqView'].forEach(function(id){var e=document.getElementById(id);if(e)e.hidden=hide})}
function showInfoView(which){document.getElementById('pdpView').hidden=true;var cv=document.getElementById('catView');if(cv)cv.hidden=true;var sv=document.getElementById('searchView');if(sv)sv.hidden=true;HOME_SECTIONS.forEach(function(x){var e=document.getElementById(x);if(e)e.hidden=true});var bf=document.querySelector('.benefits');if(bf)bf.hidden=true;var av=document.getElementById('aboutView'),fv=document.getElementById('faqView');if(av)av.hidden=(which!=='about');if(fv)fv.hidden=(which!=='faq');try{history.replaceState(null,' ','/')}catch(e){}window.scrollTo({top:0,behavior:'smooth'})}

function goHomeSection(id){showHomeView();var t=document.getElementById(id);setTimeout(function(){if(t)t.scrollIntoView({behavior:'smooth'})},60)}
function closeCategory(){var cv=document.getElementById('catView');if(cv)cv.hidden=true;
HOME_SECTIONS.forEach(function(id){var e=document.getElementById(id);if(e)e.hidden=false});
var bf=document.querySelector('.benefits');if(bf)bf.hidden=false}
function toggleCatFilters(){document.getElementById('catFilters').classList.toggle('open')}
function applyCatPrice(){var mn=parseFloat(document.getElementById('cfMin').value),mx=parseFloat(document.getElementById('cfMax').value);
catState.minP=isNaN(mn)?null:mn;catState.maxP=isNaN(mx)?null:mx;catState.page=1;renderCategory()}
function renderCatBrands(){var scope=products.filter(function(p){return catState.gender==='all'||p.gender===catState.gender||p.gender==='unisex'});
var brands=[];scope.forEach(function(p){if(p.brand&&brands.indexOf(p.brand)<0)brands.push(p.brand)});
var blk=document.getElementById('cfBrandBlock');
if(!brands.length){blk.hidden=true;return}
blk.hidden=false;document.getElementById('cfBrands').innerHTML=brands.map(function(b){return '<label class="cf-check"><input type="checkbox" value="'+esc(b)+'" data-chg="toggleCatBrand"> '+esc(b)+'</label>'}).join('')}
function toggleCatBrand(el){var v=el.value,i=catState.brands.indexOf(v);if(el.checked&&i<0)catState.brands.push(v);if(!el.checked&&i>=0)catState.brands.splice(i,1);catState.page=1;renderCategory()}
function clearCatFilters(){catState.minP=null;catState.maxP=null;catState.brands=[];catState.inStock=false;catState.onSale=false;catState.page=1;
document.getElementById('cfMin').value='';document.getElementById('cfMax').value='';document.getElementById('cfStock').checked=false;document.getElementById('cfSale').checked=false;
document.querySelectorAll('#cfBrands input').forEach(function(c){c.checked=false});renderCategory()}
function renderCategory(){var cv=document.getElementById('catView');if(!cv||cv.hidden)return;
var list=products.filter(function(p){return (!catState.catId||p.category_id===catState.catId)&&(catState.catId?(p.category_id===catState.catId||p.gender===catState.gender):(catState.gender==='all'||p.gender===catState.gender||p.gender==='unisex'))
&&(catState.minP==null||Number(p.price)>=catState.minP)&&(catState.maxP==null||Number(p.price)<=catState.maxP)
&&(!catState.brands.length||catState.brands.indexOf(p.brand)>=0)
&&(!catState.inStock||Number(p.stock_quantity)>0)
&&(!catState.onSale||(p.compare_at_price&&p.compare_at_price>p.price))});
if(catState.sort==='low')list=list.slice().sort(function(a,b){return a.price-b.price});
if(catState.sort==='high')list=list.slice().sort(function(a,b){return b.price-a.price});
var pages=Math.max(1,Math.ceil(list.length/CATPAGE));if(catState.page>pages)catState.page=pages;
var start=(catState.page-1)*CATPAGE,slice=list.slice(start,start+CATPAGE);
document.getElementById('catCount').textContent=list.length?('النتائج: '+list.length+' '+arCount(list.length)):'';
document.getElementById('catGrid').innerHTML=slice.length?slice.map(function(p,i){return productCard(p,start+i)}).join(''):(catState.brands.length||catState.inStock||catState.onSale||catState.minP!=null||catState.maxP!=null)?'<div class="empty">مفيش منتجات مطابقة هنا لسه.<br><small>جرّب تمسح الفلاتر أو شوف قسم تاني.</small></div>':'<div class="empty">لسه مفيش منتجات في القسم ده.<br><small>شوف الأقسام التانية، أو كلّمنا واتساب ونقولك أول ما ينزل جديد.</small></div>';
document.getElementById('catPages').innerHTML=pages>1?('<button '+(catState.page===1?'disabled':'')+' data-act="catGo" data-arg="'+(catState.page-1)+'" aria-label="السابق">❯</button>'
+Array.from({length:pages},function(_,i){return '<button class="'+(catState.page===i+1?'active':'')+'" data-act="catGo" data-arg="'+(i+1)+'">'+(i+1)+'</button>'}).join('')
+'<button '+(catState.page===pages?'disabled':'')+' data-act="catGo" data-arg="'+(catState.page+1)+'" aria-label="التالي">❮</button>'):''}
function catGo(p){catState.page=p;renderCategory();document.getElementById('catView').scrollIntoView({behavior:'smooth'})}
/* v60: لينك حقيقي لكل منتج + بيانات SEO لكل صفحة */
var SITE_BASE='https://5derstore.com/';
var DEFAULT_TITLE=document.title;
var DEFAULT_DESC=(document.querySelector('meta[name="description"]')||{}).content||'';
function productUrl(id){return '/?p='+encodeURIComponent(String(id))}
function productAbsUrl(id){return SITE_BASE+'?p='+encodeURIComponent(String(id))}
function currentProductId(){try{return new URLSearchParams(location.search).get('p')||''}catch(e){return ''}}
function setMetaName(n,c){var m=document.querySelector('meta[name="'+n+'"]');if(m)m.setAttribute('content',c)}
function setMetaProp(p,c){var m=document.querySelector('meta[property="'+p+'"]');if(m)m.setAttribute('content',c)}
function setCanonical(h){var l=document.querySelector('link[rel="canonical"]');if(l)l.setAttribute('href',h)}
function seoReset(){document.title=DEFAULT_TITLE;setMetaName('description',DEFAULT_DESC);setMetaProp('og:title',DEFAULT_TITLE);setMetaProp('og:description',DEFAULT_DESC);setMetaProp('og:url',SITE_BASE);setCanonical(SITE_BASE)}
function seoProduct(p){var t=(p.name_ar||'ساعة')+' | 5DER';
var d=String(p.description_ar||'').replace(/\s+/g,' ').trim().slice(0,160);
if(d.length<40){d=(p.name_ar||'ساعة')+' من 5DER بسعر '+Math.round(p.price)+' جنيه. شحن لكل مصر والدفع عند الاستلام أو فودافون كاش أو إنستاباي.'}
document.title=t;setMetaName('description',d);setMetaProp('og:title',t);setMetaProp('og:description',d);setMetaProp('og:url',productAbsUrl(p.id));setCanonical(productAbsUrl(p.id));
var im=(p.images&&p.images[0])||p.primary_image||'';if(im)setMetaProp('og:image',im)}
var pdpState={id:null,qty:1};
var GLABEL={men:'رجالي',women:'حريمي',couple:'كابلز','smart-watch':'Smart Watch',unisex:'للجنسين'};
function openProduct(id){var p=products.find(function(x){return x.id===id});if(!p)return;
if(pdpState.id===id&&!document.getElementById('pdpView').hidden)return;
pdpState={id:id,qty:1,color:''};
HOME_SECTIONS.forEach(function(x){var e=document.getElementById(x);if(e)e.hidden=true});
var bf=document.querySelector('.benefits');if(bf)bf.hidden=true;
document.getElementById('catView').hidden=true;
document.getElementById('pdpView').hidden=false;setInfoViews(true);
try{history.pushState({p:id},' ',productUrl(id))}catch(e){}
seoProduct(p);renderProduct(p);window.scrollTo({top:0,behavior:'smooth'})}
function closeProduct(){document.getElementById('pdpView').hidden=true;
try{history.replaceState(null,' ','/')}catch(e){}
seoReset();
HOME_SECTIONS.forEach(function(x){var e=document.getElementById(x);if(e)e.hidden=false});
var bf=document.querySelector('.benefits');if(bf)bf.hidden=false}
function pdpToCategory(g){document.getElementById('pdpView').hidden=true;
try{history.replaceState(null,' ','/')}catch(e){}
pdpState.id=null;openCategory(g)}
function checkProductHash(){var m=(location.hash||'').match(/^#p-(.+)$/);if(m&&products.length)openProduct(decodeURIComponent(m[1]))}
window.addEventListener('hashchange',checkProductHash);
function routeFromUrl(){var id=currentProductId();
 if(id&&products.length){openProduct(id);return}
 var m=(location.hash||'').match(/^#p-(.+)$/);
 if(m&&products.length){openProduct(decodeURIComponent(m[1]));return}
 showHomeView()}
window.addEventListener('popstate',routeFromUrl);
function pdpImg(src,el){var im=document.getElementById('pdpMainImg'),vd=document.getElementById('pdpMainVid');if(vd){try{vd.pause()}catch(e){}vd.style.display='none'}if(im){im.style.display='';im.src=src}document.querySelectorAll('.pdp-thumb').forEach(function(t){t.classList.toggle('active',t===el)})}
function pdpVid(src,el){var im=document.getElementById('pdpMainImg'),vd=document.getElementById('pdpMainVid');if(!vd)return;if(!vd.getAttribute('src')&&src)vd.setAttribute('src',src);if(im)im.style.display='none';vd.style.display='block';try{var pr=vd.play();if(pr&&pr.catch)pr.catch(function(){})}catch(e){}document.querySelectorAll('.pdp-thumb').forEach(function(t){t.classList.toggle('active',t===el)})}
function pdpQty(n){var p=products.find(function(x){return x.id===pdpState.id});if(!p)return;
var max=Number(p.stock_quantity)>0?Number(p.stock_quantity):99;
pdpState.qty=Math.min(max,Math.max(1,pdpState.qty+n));document.getElementById('pdpQtyVal').textContent=pdpState.qty}
function pdpToggle(id){var e=document.getElementById(id);if(!e)return;e.hidden=!e.hidden;var h=document.getElementById(id+'-h');if(h)h.classList.toggle('open',!e.hidden)}
function addCartQty(id,n,color){var p=products.find(function(x){return x.id===id});if(!p)return;var c=color?String(color):'';
var avail=stockNum(p);
if(avail===0){toast('المنتج ده خلص خلاص — مش متوفر حاليًا');return}
var key=String(id)+'|'+c;var r=cart.find(function(x){return cartKey(x)===key});
var have=r?Number(r.qty)||0:0,clamped=false;
if(avail!==null&&have+n>avail){n=avail-have;clamped=true;if(n<=0){toast('الكمية المتاحة '+avail+' بس');return}}
if(r)r.qty+=n;else cart.push({id:p.id,name:p.name_ar,price:Number(p.price),qty:n,img:p.primary_image||'',color:c});
saveCart();toast(clamped?('الكمية المتاحة '+avail+' بس — ضفنا المتاح'):'تمت إضافة المنتج للسلة')}
function pdpColor(i,el){var p=products.find(function(x){return x.id===pdpState.id});if(!p)return;var cs=productColors(p);if(!cs[i])return;
pdpState.color=cs[i].name;document.querySelectorAll('.pdp-color').forEach(function(b){b.classList.remove('active')});if(el)el.classList.add('active');
var nm=document.getElementById('pdpColorName');if(nm)nm.textContent=cs[i].name}
function pdpBuyNow(){addCartQty(pdpState.id,pdpState.qty,pdpState.color);openCheckout()}
function pdpColorBox(p){var cs=productColors(p);pdpState.color=cs.length?cs[0].name:'';
if(!cs.length)return '';
return '<div class="pdp-colors"><div class="pdp-colors-h">اللون: <b id="pdpColorName">'+esc(cs[0].name)+'</b></div><div class="pdp-swatches">'
+cs.map(function(c,i){return '<button type="button" class="pdp-color'+(i===0?' active':'')+'" data-act="pdpColor" data-arg="'+i+'"><i style="background:'+esc(c.swatch)+'"></i>'+esc(c.name)+'</button>'}).join('')
+'</div></div>'}
function pdpRelated(p){var rest=products.filter(function(x){return x.id!==p.id});
var same=rest.filter(function(x){return x.gender===p.gender}),other=rest.filter(function(x){return x.gender!==p.gender});
var pick=same.concat(other).slice(0,8);
if(!pick.length)return '';
return '<section class="pdp-related"><h2>منتجات مقترحة</h2><div class="pdp-rel-grid">'
+pick.map(function(x){var img=(x.images&&x.images.length?x.images[0]:(x.primary_image||ASSETS.watch1));
return '<div class="pdp-rel-card" data-act="openProduct" data-arg="'+esc(x.id)+'"><img src="'+esc(img)+'" alt="'+esc(x.name_ar)+'" loading="lazy"><b>'+esc(x.name_ar)+'</b><small>'+money(x.price)+'</small></div>'}).join('')
+'</div></section>'}
function renderProduct(p){var imgs=(p.images&&p.images.length?p.images:(p.primary_image?[p.primary_image]:[ASSETS.watch1]));var vid=String(p.video_url||'').trim();
var inStock=Number(p.stock_quantity)>0;
var g=['men','women','couple','smart-watch'].indexOf(p.gender)>=0?p.gender:'all';
var share=location.origin+productUrl(p.id);
var specs=[['القسم',GLABEL[p.gender]||GLABEL.unisex],['التوفر',inStock?('متوفر ('+p.stock_quantity+' قطعة)'):'غير متوفر حاليًا']];
if(p.brand)specs.unshift(['الماركة',p.brand]);
if(p.sku)specs.push(['رقم الموديل',p.sku]);
var html='<button class="back-home" data-act="goHomePage" aria-label="رجوع للصفحة الرئيسية"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>رجوع للرئيسية</button><nav class="crumbs pdp-crumbs"><a data-act="closeProduct">الرئيسية</a> ‹ <a data-act="pdpToCategory" data-arg="'+g+'">'+esc(CATMETA[g].t)+'</a> ‹ <b>'+esc(p.name_ar)+'</b></nav>'
+'<div class="pdp-body"><div class="pdp-gallery"><div class="pdp-main"><img id="pdpMainImg" src="'+esc(imgs[0])+'" alt="'+esc(p.name_ar)+'">'
+(vid?'<video id="pdpMainVid" controls playsinline preload="none" poster="'+esc(imgs[0])+'" style="display:none"></video>':'')
+(p.compare_at_price&&p.compare_at_price>p.price?'<span class="discount pdp-badge">خصم '+Math.round((1-p.price/p.compare_at_price)*100)+'%</span>':'')+'</div>'
+((imgs.length>1||vid)?'<div class="pdp-thumbs">'+imgs.map(function(u,i){return '<img class="pdp-thumb'+(i===0?' active':'')+'" src="'+esc(u)+'" alt="" data-act="pdpImg" data-arg="'+esc(u)+'">'}).join('')+(vid?'<button type="button" class="pdp-thumb pdp-vthumb" data-act="pdpVid" data-arg="'+esc(vid)+'" aria-label="فيديو المنتج" style="position:relative;padding:0;overflow:hidden"><img src="'+esc(imgs[0])+'" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:8px;display:block"><span style="position:absolute;inset:0;display:grid;place-items:center"><span style="width:30px;height:30px;border-radius:50%;background:#000000b8;color:#f2c77f;display:grid;place-items:center;font-size:13px;line-height:1">▶</span></span></button>':'')+'</div>':'')+'</div>'
+'<div class="pdp-info"><h1 class="pdp-title">'+esc(p.name_ar)+'</h1>'
+'<div class="pdp-price"><b>'+money(p.price)+'</b>'+(p.compare_at_price&&p.compare_at_price>p.price?'<span class="old-price">'+money(p.compare_at_price)+'</span>':'')+'</div>'
+pdpColorBox(p)
+(p.description_ar?'<p class="pdp-desc">'+esc(p.description_ar)+'</p>':'')
+(inStock?'<div class="pdp-qtyrow"><div class="qty pdp-qty"><button data-act="pdpQty" data-arg="-1">−</button><span id="pdpQtyVal">1</span><button data-act="pdpQty" data-arg="1">+</button></div></div>'
+'<button class="gold-btn pdp-add" data-act="pdpAdd" data-arg="'+esc(p.id)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:17px;height:17px;vertical-align:-3px"><path d="M3 3h2l2.2 12h12L22 7H6"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg> أضف للسلة</button>'
+'<button class="pdp-buy" data-act="pdpBuyNow">⚡ اشتري الآن</button>'
:'<div class="notice">نفدت الكمية مؤقتًا، تابعنا أو كلمنا واتساب لمعرفة موعد التوفر.</div>')
+'<div class="pdp-acc">'
+'<button class="pdp-acc-h" id="pdpSpecs-h" data-act="pdpToggle" data-arg="pdpSpecs">المواصفات<span class="pdp-chev">⌄</span></button>'
+'<div class="pdp-acc-b" id="pdpSpecs" hidden>'+specs.map(function(r){return '<div class="pdp-spec"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>'}).join('')+'</div>'
+(p.description_ar?'<button class="pdp-acc-h" id="pdpAbout-h" data-act="pdpToggle" data-arg="pdpAbout">عن الساعة<span class="pdp-chev">⌄</span></button><div class="pdp-acc-b" id="pdpAbout" hidden><p>'+esc(p.description_ar)+'</p></div>':'')
+'</div>'
+'<div class="pdp-share"><span>مشاركة المنتج:</span>'
+'<a target="_blank" rel="noopener" aria-label="واتساب" href="https://wa.me/?text='+encodeURIComponent(p.name_ar+' '+share)+'"><svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893 0-3.557-.014-7.114-.014-10.671"/></svg></a>'
+'<a target="_blank" rel="noopener" aria-label="فيسبوك" href="https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(share)+'"><svg viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg></a>'
+'<a target="_blank" rel="noopener" aria-label="إكس" href="https://twitter.com/intent/tweet?text='+encodeURIComponent(p.name_ar)+'&url='+encodeURIComponent(share)+'"><svg viewBox="0 0 24 24"><path d="M18.9 2H22l-6.8 7.8L23 22h-6.3l-4.9-6.4L6.2 22H3l7.3-8.3L1.5 2h6.4l4.4 5.9L18.9 2zm-1.1 18h1.7L7.1 3.9H5.3L17.8 20z"/></svg></a></div>'
+'</div></div>'+pdpRelated(p);
document.getElementById('pdpBody').innerHTML=html}
function featOrder(p){var n=p&&p.featured_order;if(n===null||n===undefined||n==='')return 1e9;n=Number(n);return isNaN(n)?1e9:n}
function featuredPicks(){var f=products.filter(p=>p.is_featured===true);if(!f.length)return null;return f.slice().sort((a,b)=>featOrder(a)-featOrder(b))}
function renderProducts(){var picks=featuredPicks(),src=picks||products;let list=src.filter(p=>(gender==='all'||p.gender===gender||p.gender==='unisex'));let sort=document.getElementById('sort')?.value||'new';if(sort==='low')list.sort((a,b)=>a.price-b.price);if(sort==='high')list.sort((a,b)=>b.price-a.price);let grid=document.getElementById('productGrid');if(!list.length){grid.innerHTML=picks?'<div class="empty">مفيش منتجات في القسم ده حاليًا.</div>':'<div class="empty">مساحة جاهزة لمنتجاتك الأصلية ✨<br><small>أضف المنتجات والصور والأسعار من قاعدة بيانات المتجر الجديدة، وستظهر هنا تلقائيًا.</small></div>';return}grid.innerHTML=list.map((p,i)=>productCard(p,i)).join('')}
var PROD_COLS='id,category_id,name_ar,name_en,description_ar,sku,price,compare_at_price,gender,stock_quantity,brand,colors,video_url';
function productsQuery(extra){return db.from('products').select(PROD_COLS+(extra?','+extra:'')).eq('is_active',true).order('created_at',{ascending:false})}
async function fetchActiveProducts(){var r=await productsQuery('is_featured,featured_order');if(r&&r.error)r=await productsQuery('');return r}
async function loadProducts(){try{if(!window.supabase)return;db=db||window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);let _rs=await Promise.all([fetchActiveProducts(),db.from('product_images').select('product_id,image_url,is_primary,sort_order').order('sort_order')]),data=_rs[0].data,error=_rs[0].error;if(error)throw error;let imgs=(_rs[1]&&_rs[1].data)||[];products=(data||[]).map(p=>({...p,images:imgs.filter(i=>i.product_id===p.id).map(i=>i.image_url),primary_image:imgs.find(i=>i.product_id===p.id&&i.is_primary)?.image_url||imgs.find(i=>i.product_id===p.id)?.image_url||''}));renderProducts();try{clampCartToStock()}catch(e){}checkProductHash()}catch(e){console.warn('Product sync pending:',e.message);document.getElementById('productGrid').innerHTML='<div class="empty">المتجر جاهز لإضافة منتجاتك. لم تتم إضافة المنتجات الأصلية بعد.</div>'}}
function cartKey(x){return String(x&&x.id)+'|'+String((x&&x.color)||'')}
function normCart(){cart=(Array.isArray(cart)?cart:[]).filter(function(x){return x&&x.id}).map(function(x){return Object.assign({},x,{qty:Number(x.qty)||1,price:Number(x.price)||0,color:(x&&x.color)?String(x.color):''})})}
function colorParts(c){var t=String(c||'').trim();var i=t.indexOf(':');if(i<0)return {name:t,swatch:''};return {name:t.slice(0,i).trim(),swatch:t.slice(i+1).trim()}}
var COLOR_MAP={'اسود':'#111111','black':'#111111','ابيض':'#ffffff','white':'#ffffff',
'فضي':'#c8ccd0','سيلفر':'#c8ccd0','silver':'#c8ccd0','بلاتيني':'#d7d9db','platinum':'#d7d9db',
'ذهبي':'#d4af37','جولد':'#d4af37','gold':'#d4af37','شامبانيا':'#e6d2a8','champagne':'#e6d2a8',
'رمادي':'#8a8f94','رصاصي':'#8a8f94','gray':'#8a8f94','grey':'#8a8f94',
'احمر':'#c0392b','red':'#c0392b','نبيتي':'#7b1f2b','مارون':'#7b1f2b','maroon':'#7b1f2b',
'ازرق':'#2f6fb3','blue':'#2f6fb3','كحلي':'#1f2a44','navy':'#1f2a44','سماوي':'#7fb6dd','sky':'#7fb6dd',
'اخضر':'#2e7d4f','green':'#2e7d4f','زيتي':'#6b7040','olive':'#6b7040',
'بني':'#7b4a2d','brown':'#7b4a2d','بيج':'#d9c7a7','beige':'#d9c7a7',
'وردي':'#e8a0b4','بينك':'#e8a0b4','pink':'#e8a0b4','موف':'#7d5ba6','بنفسجي':'#7d5ba6','purple':'#7d5ba6',
'برتقالي':'#e07b39','orange':'#e07b39','اصفر':'#e8c33a','yellow':'#e8c33a',
'نحاسي':'#b06a3b','copper':'#b06a3b','برونزي':'#b06a3b','bronze':'#b06a3b'};
function normColor(s){return String(s||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim().toLowerCase()}
function nameSwatch(n){var k=normColor(n);if(!k)return '';if(COLOR_MAP[k])return COLOR_MAP[k];
var keys=Object.keys(COLOR_MAP);for(var i=0;i<keys.length;i++){if(k.indexOf(keys[i])>=0)return COLOR_MAP[keys[i]]}
for(var j=0;j<keys.length;j++){if(k.indexOf(keys[j].slice(0,3))===0)return COLOR_MAP[keys[j]]}
return ''}
function productColors(p){var a=(p&&p.colors)||[];if(!Array.isArray(a))return [];return a.map(colorParts).filter(function(c){return c.name}).map(function(c){return {name:c.name,swatch:c.swatch||nameSwatch(c.name)||'linear-gradient(135deg,#b9b3aa,#8d867c)'}})}
function saveCart(){localStorage.setItem('5der_cart_v2',JSON.stringify(cart));updateCart()}
function addCart(id){addCartQty(id,1,'')}
function updateCart(){normCart();let count=cart.reduce((s,x)=>s+x.qty,0);document.getElementById('cartCount').textContent=count;document.getElementById('mobileCount').textContent=count;document.getElementById('mobileCount').style.display=count?'grid':'none';document.getElementById('cartItems').innerHTML=cart.length?cart.map((x,i)=>`<div class="cart-item">${x.img?`<img src="${esc(x.img)}" alt="">`:''}<div class="ci-info"><b>${esc(x.name)}</b><small>${money(x.price)} × ${x.qty}${x.color?' · '+esc(x.color):''}</small></div><div class="ci-side"><div class="qty"><button data-act="changeQty" data-arg="${i}" data-arg2="-1">−</button>${x.qty}<button data-act="changeQty" data-arg="${i}" data-arg2="1">+</button></div><button class="ci-del" aria-label="حذف من السلة" data-act="removeCartItem" data-arg="${i}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg></button></div></div>`).join(''):'<p style="color:#6f6f6f;text-align:center;padding:20px">السلة فارغة حاليًا.</p>';document.getElementById('cartTotal').textContent=money(cart.reduce((s,x)=>s+x.price*x.qty,0))}
function changeQty(i,n){let p=cart[i];if(!p)return;var avail=stockOf(p.id);if(n>0&&avail!=null&&p.qty+n>avail){toast('الكمية المتاحة '+avail+' بس');p.qty=avail}else{p.qty+=n}if(p.qty<=0)cart.splice(i,1);saveCart()}
function removeCartItem(i){cart.splice(i,1);saveCart();toast('تم حذف المنتج من السلة')}
function openCart(){closeAllModals();updateCart();document.getElementById('cartModal').classList.add('open')}function openAccount(){var p=document.getElementById('acctPage');if(!p)return;p.classList.add('open');try{document.body.style.overflow='hidden'}catch(e){}renderAccount()}
function closeAccount(){var p=document.getElementById('acctPage');if(p)p.classList.remove('open');try{document.body.style.overflow=''}catch(e){}}
function acctGo(sec){acctSec=sec;renderAccount();var w=document.getElementById('acctPage');if(w)w.scrollTop=0}
var acctSec='orders';function openCheckout(){if(!cart.length){toast('السلة فارغة');return}
closeAllModals();document.getElementById('checkoutModal').classList.add('open');
try{document.body.style.overflow='hidden'}catch(e){}
var m=(session&&session.user&&session.user.user_metadata)||{},n=document.getElementById('cname'),p=document.getElementById('cphone');
if(m.full_name&&n&&!n.value)n.value=m.full_name;
if(m.phone&&p&&!p.value)p.value=String(m.phone).replace(/\D/g,'');
var emEl=document.getElementById('cemail');if(emEl){emEl.disabled=false;emEl.readOnly=false;emEl.value=''}var nt=document.getElementById('cemailNote');if(nt)nt.textContent='اختياري — لو حبيت نكلمك على الإيميل. سيبه فاضي ورقم الموبايل كفاية لمتابعة الطلب.'
renderCoSummary();renderPayInfo();coSetStep(1)}
var coCur=1;
function paySel(){var e=document.querySelector('input[name="cpay"]:checked');return e?e.value:'cod'}
function payLabel(v){return v==='vodafone_cash'?'فودافون كاش':(v==='instapay'?'إنستاباي':'الدفع عند الاستلام')}
function coSetStep(n){coCur=n;
['1','2','3'].forEach(function(k){var pane=document.getElementById('coStep'+k);if(pane)pane.hidden=(k!==String(n))});
var done=document.getElementById('coDone');if(done)done.hidden=true;
var steps=document.querySelectorAll('#coSteps .co-step');
for(var i=0;i<steps.length;i++){var st=Number(steps[i].getAttribute('data-s'));steps[i].className='co-step'+(st<=n?' on':'')+(st===n?' cur':'')}
var stp=document.getElementById('coSteps');if(stp)stp.hidden=false;
var box=document.getElementById('checkoutModal');if(box)box.scrollTop=0;syncReceiptBox()}
function coValid(){var name=gv('cname'),phone=normalizePhone(gv('cphone')),gov=gv('cgov'),addr=gv('caddress');
if(!name){toast('اكتب الاسم بالكامل');return false}
if(!/^01[0-9]{9}$/.test(phone)){toast('رقم الموبايل لازم 11 رقم ويبدأ بـ 01');return false}
var phone2=normalizePhone(gv('cphone2'));
if(phone2&&!/^01[0-9]{9}$/.test(phone2)){toast('الرقم الإضافي لازم 11 رقم ويبدأ بـ 01، أو سيبه فاضي');return false}
var em=(gv('cemail')||'').trim().toLowerCase();
if(em&&!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em)){toast('البريد الإلكتروني شكله مش مظبوط، صححه أو سيبه فاضي');return false}
if(!gov){toast('اختار المحافظة');return false}
if(!addr){toast('اكتب العنوان بالتفصيل');return false}
return true}
function coNext(n){if(n>1&&coCur===1&&!coValid())return;
if(n===3&&shipFee()==null){var om=document.getElementById('orderMsg');if(om)om.innerHTML=shipBlockHtml(gv('cgov'));toast('مش هنقدر نأكد الطلب من غير حساب الشحن');return}
if(n===3&&receiptNeeded()&&!receiptFile){toast('لازم ترفع صورة تحويل الدفع عشان تكمّل');var rm=document.getElementById('receiptMsg');if(rm){rm.className='field-note rc-msg-err';rm.textContent='مطلوب صورة التحويل عشان تكمّل.'}return}
if(n===3){renderCoSummary();renderCoRecap()}
coSetStep(n)}
function payLink(v){return (PAY_INFO[v]&&PAY_INFO[v].link)||''}
function payHandle(v){return (PAY_INFO[v]&&PAY_INFO[v].handle)||''}
var receiptFile=null;
function receiptNeeded(){var p=paySel();return p==='vodafone_cash'||p==='instapay'}
function syncReceiptBox(){var box=document.getElementById('receiptBox');if(!box)return;var need=receiptNeeded();box.hidden=!need;if(!need)clearReceipt(true)}
function clearReceipt(silent){receiptFile=null;var inp=document.getElementById('receiptFile');if(inp)inp.value='';var pv=document.getElementById('receiptPreview');if(pv){pv.hidden=true;pv.innerHTML=''}var m=document.getElementById('receiptMsg');if(m){m.className='field-note';m.textContent=silent?'':'اتشالت. لازم ترفع صورة تانية عشان تكمّل.'}}
function pickReceipt(el){var f=(el.files&&el.files[0])||null,m=document.getElementById('receiptMsg'),pv=document.getElementById('receiptPreview');
 if(!f){receiptFile=null;if(pv){pv.hidden=true;pv.innerHTML=''}return}
 if(!/^image\/(jpeg|png|webp)$/i.test(f.type)){el.value='';receiptFile=null;if(pv){pv.hidden=true;pv.innerHTML=''}if(m){m.className='field-note rc-msg-err';m.textContent='الصورة لازم تكون JPG أو PNG أو WEBP.'}toast('الصورة لازم تكون JPG أو PNG أو WEBP');return}
 if(f.size>5*1024*1024){el.value='';receiptFile=null;if(pv){pv.hidden=true;pv.innerHTML=''}if(m){m.className='field-note rc-msg-err';m.textContent='حجم الصورة أكبر من 5 ميجا. صغّرها وجرب تاني.'}toast('حجم الصورة أكبر من 5 ميجا');return}
 receiptFile=f;if(m){m.className='field-note';m.textContent=''}
 if(pv){pv.hidden=false;pv.innerHTML='<img id="rcImg" alt="صورة التحويل"><button type="button" class="rc-del" data-act="clearReceipt" aria-label="حذف الصورة">×</button>';document.getElementById('rcImg').src=URL.createObjectURL(f)}}
function uploadReceipt(onum){return new Promise(function(res){try{
 var db2=ensureDb();if(!db2||!receiptFile){res(false);return}
 var ext=(receiptFile.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');if(ext==='jpeg')ext='jpg';if(['jpg','png','webp'].indexOf(ext)<0)ext='jpg';
 var path=String(onum)+'/receipt-'+Date.now()+'.'+ext;
 db2.storage.from('payment-receipts').upload(path,receiptFile,{contentType:receiptFile.type||'image/jpeg',upsert:false}).then(function(r){res(!r.error)}).catch(function(){res(false)})
}catch(e){res(false)}})}
function renderReceiptNote(state,onum){var n=document.getElementById('coReceiptNote');if(!n)return;
 if(state==='uploading'){n.innerHTML='بنرفع صورة التحويل...'}
 else if(state==='ok'){n.innerHTML='✓ تم رفع صورة التحويل، هنراجعها ونأكد الطلب.'}
 else{n.innerHTML='مقدرناش نرفع صورة التحويل. ابعتها على واتساب عشان نأكد طلبك: <a href="https://wa.me/'+STORE_WA+'?text='+encodeURIComponent('صورة تحويل طلب رقم '+onum)+'" target="_blank" rel="noopener">واتساب</a>'}
}
function renderPayInfo(){var el=document.getElementById('payInfo');if(!el)return;syncReceiptBox();var v=paySel();
if(v==='cod'){el.innerHTML='<div class="payinfo">هتدفع كاش للمندوب عند التسليم، ومفيش حاجة تدفعها دلوقتي.</div>';return}
var link=payLink(v),handle=payHandle(v);
if(!link&&!handle){el.innerHTML='<div class="payinfo">بيانات التحويل هتوصلك على واتساب بعد تأكيد الطلب.</div>';return}
el.innerHTML='<div class="payinfo"><b>'+payLabel(v)+'</b>'
+(handle?'<div class="pay-handle"><span>'+(v==='vodafone_cash'?'رقم التحويل':'العنوان')+':</span><b dir="ltr">'+esc(handle)+'</b><button type="button" class="copy-btn" data-act="copyHandle" data-arg="'+esc(handle)+'">نسخ</button></div>':'')
+(link?'<a class="pay-btn" href="'+esc(link)+'" target="_blank" rel="noopener">'+(v==='instapay'?'ادفع بـ InstaPay':'ادفع بفودافون كاش')+' ↗</a>':'')
+'<small>حوّل مبلغ الطلب على '+payLabel(v)+'، وبعدها ارفع صورة التحويل تحت عشان تكمّل الطلب. الطلب مش هيتحرك لحد ما نراجع التحويل.</small></div>'}
function copyHandle(h){try{navigator.clipboard.writeText(h);toast('تم النسخ')}catch(e){try{var t=document.createElement('textarea');t.value=h;document.body.appendChild(t);t.select();document.execCommand('copy');document.body.removeChild(t);toast('تم النسخ')}catch(e2){toast(h)}}}
function renderCoRecap(){var el=document.getElementById('coRecap');if(!el)return;var pay=paySel();
el.innerHTML='<div class="co-recap"><div><span>الاستلام</span><b>'+esc(gv('cname'))+' · '+esc(normalizePhone(gv('cphone')))+(gv('cphone2')?(' · '+esc(normalizePhone(gv('cphone2')))):'')+'</b></div><div><span>العنوان</span><b>'+esc([gv('cgov'),gv('ccity'),gv('caddress')].filter(Boolean).join(' - '))+'</b></div>'+((gv('cemail')||'')?'<div><span>البريد</span><b dir="ltr">'+esc((gv('cemail')||'').trim().toLowerCase())+'</b></div>':'')+'<div><span>الدفع</span><b>'+payLabel(pay)+'</b></div></div>'}
function renderCoDone(onum,total,pay){var el=document.getElementById('coDone');if(!el)return;
['1','2','3'].forEach(function(k){var p=document.getElementById('coStep'+k);if(p)p.hidden=true});
var stp=document.getElementById('coSteps');if(stp)stp.hidden=true;
el.hidden=false;
var num=String(onum||'').replace(/^ORD-/,''),online=(pay&&pay!=='cod'),link=online?payLink(pay):'';
el.innerHTML='<div class="done-box"><div class="done-ic">✓</div><h3>تم استلام طلبك</h3>'
+'<p class="done-num">طلب رقم <b>ORD-'+esc(num)+'</b> · '+money(total)+'</p>'
+'<p class="field-note" id="coReceiptNote"></p>'
+'<p class="field-note">طلبك محفوظ وحالته «'+ordStatus(NEW_ORDER_STATUS)[0]+'». '+(online?'الدفع بيتأكد بعد ما نراجع سكرين التحويل.':'هتدفع كاش للمندوب عند التسليم.')+'</p>'
+(online&&link?('<a class="ghost-btn pay-open" href="'+esc(link)+'" target="_blank" rel="noopener">افتح لينك الدفع ('+payLabel(pay)+') ↗</a>'):'')
+(online?('<button class="gold-btn wa-shot" data-act="sendTransferShot" data-arg="'+esc(num)+'" data-arg2="'+Number(total||0)+'" data-arg3="'+esc(pay)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" style="width:17px;height:17px;vertical-align:-3px"><path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg> بعت سكرين التحويل على واتساب</button>'):'')
+'<button class="ghost-btn" data-act="continueShopping">متابعة التسوق</button>'
+'<button class="ghost-btn" data-act="openTrackPrefilled">تتبع الطلب</button></div>'}
function sendTransferShot(onum,total,pay){var num=String(onum||'').replace(/^ORD-/,'');
var txt='طلب رقم ORD-'+num+' — '+payLabel(pay)+(total?(' — '+money(total)):'')+'\nمرفق سكرين التحويل.';
window.open('https://wa.me/'+STORE_WA+'?text='+encodeURIComponent(txt),'_blank')}
var SHIPRATES={};
/* ===== v44: الشحن يفشل بأمان لو المحافظة مش في الجدول ===== */
var SHIP_LOADED=false;
async function loadShipRates(){if(!ensureDb())return;try{var r=await db.from('shipping_rates').select('governorate,fee,is_active');
 if(r.error)throw r.error;
 (r.data||[]).forEach(function(x){if(x.is_active===false)return;SHIPRATES[String(x.governorate||'').trim()]=Number(x.fee)||0});
 SHIP_LOADED=true}catch(e){SHIP_LOADED=false;console.warn('Shipping sync pending:',e.message)}}
function shipBlockMsg(gov){return SHIP_LOADED?('الشحن للمحافظة «'+(gov||'')+'» مش متاح دلوقتي. اختار محافظة تانية، أو كلّمنا على واتساب ونرتب الشحن معاك.'):'مش قادرين نحسب الشحن دلوقتي. جرّب تاني بعد لحظة، أو كلّمنا على واتساب ونكمّل الطلب معاك.'}
function shipBlockHtml(gov){return '<div class="notice ship-block">'+esc(shipBlockMsg(gov))+' <a href="https://wa.me/'+STORE_WA+'" target="_blank" rel="noopener">كلّمنا على واتساب</a></div>'}
function shipFee(){var gov=gv('cgov');return (gov&&Object.prototype.hasOwnProperty.call(SHIPRATES,gov))?SHIPRATES[gov]:null}
/* ===== v57: الشحن المجاني متحكم فيه من نص الشريط الإعلاني =====
   لو نص الشريط فيه كلمة شحن + مجاني/فري + رقم (مثال: الشحن مجاني لاي اوردر فوق 1500 جنيه)
   يبقى أي أوردر مجموعُه الفرعي >= الرقم ده شحنه صفر. مسحت النص = الشحن يرجع عادي. */
function freeShipThreshold(){
 var txt=String(((SITE&&SITE.homepage)||{}).announcement||'').trim();
 if(!txt)return null;
 var t=txt.replace(/[\u0660-\u0669]/g,function(c){return String(c.charCodeAt(0)-0x0660)})
          .replace(/[\u06F0-\u06F9]/g,function(c){return String(c.charCodeAt(0)-0x06F0)});
 if(t.indexOf('شحن')<0)return null;
 if(!/مجان|فري|ببلاش/.test(t))return null;
 var m=t.match(/[0-9]{3,7}/);
 if(!m)return null;
 var v=Number(m[0]);
 return (v>0)?v:null;
}
function freeShipOn(sub){var th=freeShipThreshold();return th!=null&&Number(sub)>=th}
function effShipFee(sub){var f=shipFee();if(f==null)return null;return freeShipOn(sub)?0:f}
function coQty(i,n){var p=cart[i];if(!p)return;changeQty(i,n);renderCoSummary()}
function coRemove(i){if(!cart[i])return;removeCartItem(i);renderCoSummary()}
var CO_DEL='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>';
function renderCoSummary(){var el=document.getElementById('coSummary');if(!el)return;var tbx=document.getElementById('coTotalBtn'),cbx=tbx?tbx.parentNode:null;if(cbx){cbx.disabled=!cart.length;cbx.style.opacity=cart.length?'':'0.5'}if(!cart.length){el.innerHTML='<div class="co-title">ملخص الطلب</div><p style="color:#6f6f6f;text-align:center;padding:14px 0;margin:0">السلة فاضية حاليًا.</p>';if(tbx)tbx.textContent='السلة فاضية';return}var sub=cart.reduce(function(s,x){return s+x.price*x.qty},0);var fee=effShipFee(sub),gov=gv('cgov');
el.innerHTML='<div class="co-title">ملخص الطلب</div>'+cart.map(function(x,i){return '<div class="co-item">'+(x.img?'<img src="'+esc(x.img)+'" alt="">':'')+'<div class="co-item-info"><b>'+esc(x.name)+'</b><small>'+money(x.price)+' × '+x.qty+(x.color?(' · '+esc(x.color)):'')+'</small><div class="co-item-ctl"><div class="qty"><button type="button" data-act="coQty" data-arg="'+i+'" data-arg2="-1" aria-label="تقليل الكمية">−</button>'+x.qty+'<button type="button" data-act="coQty" data-arg="'+i+'" data-arg2="1" aria-label="زيادة الكمية">+</button></div><button type="button" class="ci-del" aria-label="حذف من السلة" data-act="coRemove" data-arg="'+i+'">'+CO_DEL+'</button></div></div><div class="co-item-total">'+money(x.price*x.qty)+'</div></div>'}).join('')
+'<div class="co-totals"><div><span>المجموع الفرعي</span><b>'+money(sub)+'</b></div><div><span>الشحن</span><b>'+(freeShipOn(sub)?'<span style="color:#1a7f37;font-weight:800">مجاني</span>':(fee!=null?money(fee):(gov?'<span style="color:#b3261e">غير متاح للمحافظة دي</span>':'اختار المحافظة أولًا')))+'</b></div><div class="co-grand"><span>الإجمالي</span><b>'+(fee!=null?money(sub+fee):(money(sub)+' + الشحن'))+'</b></div></div>'+(gov&&fee==null?shipBlockHtml(gov):'')+(freeShipThreshold()!=null?'<div style="font-size:12px;color:#6f6f6f;text-align:center;margin-top:8px">'+(freeShipOn(sub)?'شحن مجاني ✓':'الشحن مجاني للأوردرات فوق '+money(freeShipThreshold()))+'</div>':'');
var tb=document.getElementById('coTotalBtn');if(tb)tb.textContent=fee!=null?money(sub+fee):money(sub)}
function closeModal(id){var e=document.getElementById(id);if(e)e.classList.remove('open');if(id==='checkoutModal'){try{document.body.style.overflow=''}catch(err){}}}
function closeCheckout(){closeModal('checkoutModal')}
function coBack(){if(coCur>1){coSetStep(coCur-1);return}closeCheckout();openCart()}
function closeAllModals(){['trackModal','cartModal','checkoutModal','ordModal','favModal'].forEach(function(id){closeModal(id)})}

/* ===== v27: search ===== */
function normAr(x){return String(x||'').toLowerCase()
.replace(/[\u064B-\u065F\u0670\u0640]/g,'')
.replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627')
.replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647')
.replace(/[\u200f\u200e]/g,'').replace(/\s+/g,' ').trim()}
function searchIndex(p){return normAr([p.name_ar,p.name_en,p.brand,p.sku,p.description_ar].filter(Boolean).join(' '))}
function searchMatches(q){var nq=normAr(q);if(!nq)return[];
return products.filter(function(p){return searchIndex(p).indexOf(nq)>=0})}
var sTimer=null;
function toggleMobileSearch(){var w=document.getElementById('msearch');if(!w)return;var on=w.classList.toggle('on');if(on){var i=document.getElementById('searchM');if(i)setTimeout(function(){try{i.focus()}catch(e){}},60)}else{clearSearch()}}
function syncSearch(from){var a=document.getElementById('search'),b=document.getElementById('searchM');if(a&&from!==a)a.value=from.value;if(b&&from!==b)b.value=from.value;onSearchInput()}
function onSearchInput(){var v=(document.getElementById('search')?.value||'');
['sClear','sClearM'].forEach(function(id){var c=document.getElementById(id);if(c)c.classList.toggle('show',!!v.trim())});
clearTimeout(sTimer);sTimer=setTimeout(runSearch,240)}
function runSearch(){var v=(document.getElementById('search')?.value||'').trim();
if(v.length<2){if(v.length===0)clearSearch();return}
showSearchView(v)}
function showSearchView(q){var sv=document.getElementById('searchView');if(!sv)return;
document.getElementById('pdpView').hidden=true;var cv=document.getElementById('catView');if(cv)cv.hidden=true;
HOME_SECTIONS.forEach(function(id){var e=document.getElementById(id);if(e)e.hidden=true});
var bf=document.querySelector('.benefits');if(bf)bf.hidden=true;
sv.hidden=false;setInfoViews(true);
document.getElementById('searchTerm').textContent=q;
var list=searchMatches(q),grid=document.getElementById('searchGrid'),cnt=document.getElementById('searchCount');
if(!list.length){cnt.textContent='';grid.innerHTML='<div class="search-empty"><b>مفيش نتائج لـ «'+esc(q)+'»</b><span class="field-note">جرّب كلمة تانية، أو كلّمنا واتساب ونساعدك تلاقي اللي بتدور عليه.</span><a class="gold-btn" target="_blank" rel="noopener" href="https://wa.me/'+STORE_WA+'?text='+encodeURIComponent('بسأل عن: '+q)+'">اسأل على واتساب</a></div>';return}
cnt.textContent=list.length===1?'منتج واحد':(list.length+' '+arCount(list.length));
grid.innerHTML=list.map(function(p,i){return productCard(p,i)}).join('')}
function clearSearch(){['search','searchM'].forEach(function(id){var s=document.getElementById(id);if(s)s.value=''});['sClear','sClearM'].forEach(function(id){var c=document.getElementById(id);if(c)c.classList.remove('show')});
var sv=document.getElementById('searchView');if(sv&&!sv.hidden){sv.hidden=true;showHomeView()}}
/* ===== v27: newsletter ===== */
async function subscribeNewsletter(){var el=document.getElementById('nlEmail'),msg=document.getElementById('nlMsg'),btn=document.getElementById('nlBtn');
var email=(el&&el.value||'').trim().toLowerCase();
function say(t,cls,html){if(!msg)return;msg.className='nl-msg '+(cls||'');msg.innerHTML=html||esc(t)}
if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)){say('اكتب بريد إلكتروني صحيح','err');return}
if(document.getElementById('nlTrap')&&document.getElementById('nlTrap').value){return}
if(!ensureDb()){say('الاشتراك مش متاح دلوقتي، جرّب تاني بعد شوية','err');return}
if(btn){btn.disabled=true;btn.textContent='بنحفظ...'}
try{var r=await db.from('newsletter_subscribers').insert({email:email,source:'footer'});
if(!r.error){say('وصلنا بريدك ✓ هنبعتلك أول ما ينزل جديد','ok');if(el)el.value=''}
else if(r.error.code==='23505'){say('البريد ده مشترك عندنا بالفعل ✓','ok');if(el)el.value=''}
else if(r.error.code==='42P01'||r.error.code==='42501'||r.error.code==='PGRST205'||/could not find the table/i.test(r.error.message||'')){say('','err','الاشتراك مش متفعّل على المتجر لسه. <a href="https://wa.me/'+STORE_WA+'" target="_blank" rel="noopener">كلمنا واتساب</a> ونضيفك.')}
else{say('حصل خطأ، جرّب تاني','err')}}
catch(e){say('حصل خطأ، جرّب تاني','err')}
if(btn){btn.disabled=false;btn.textContent='اشتراك'}}


let session=null, favs=JSON.parse(localStorage.getItem('5der_favs')||'[]');
function ensureDb(){if(!db&&window.supabase)db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);return db}
function dbDown(){toast('الموقع مش قادر يوصل للسيرفر — اعمل ريفريش وجرب تاني');return false}
function gv(id){var e=document.getElementById(id);return e?e.value.trim():''}
function saveFavs(){try{localStorage.setItem('5der_favs',JSON.stringify(favs))}catch(e){}updateFavBadge()}
function updateFavBadge(){var e=document.getElementById('favCount');if(!e)return;var c=favs.length;e.textContent=c;e.style.display=c?'grid':'none'}
updateFavBadge();
function backfillCartImages(){var ch=false;cart.forEach(function(x){if(!x.img){var p=products.find(function(p){return p.id===x.id});if(p&&p.primary_image){x.img=p.primary_image;ch=true}}});if(ch)saveCart()}
async function initAuth(){if(!ensureDb())return;try{var r=await db.auth.getSession();session=r.data.session||null;db.auth.onAuthStateChange(function(e,s){session=s;if(e==='PASSWORD_RECOVERY'){recoveryMode=true;renderAccount();openAccount()}else{if(!s)recoveryMode=false;renderAccount()}if(s)syncFavsFromDb();renderProducts()});renderAccount();if(session)syncFavsFromDb()}catch(e){console.warn('auth init',e)}}
let recoveryMode=false,idMode='email';
function normalizePhone(p){p=(p||'').replace(/[^0-9+]/g,'');if(p.indexOf('0020')===0)p='0'+p.slice(4);if(p.indexOf('+20')===0)p='0'+p.slice(3);if(p.indexOf('20')===0&&p.length===12)p='0'+p.slice(2);return p}
function phoneInput(el){var v=el.value||'';if(/^(\+|00|20)/.test(v))v=normalizePhone(v);v=v.replace(/[^0-9]/g,'').slice(0,11);if(el.value!==v)el.value=v}
function pseudoEmail(phone){return 'p.'+phone+'@5derstore.com'}
function isEmail(s){return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(s||'').trim())}
function authTab(t){['authLogin','authSignup','authForgot'].forEach(function(id){var e=document.getElementById(id);if(e)e.hidden=true});
['tabLogin','tabSignup'].forEach(function(id){var e=document.getElementById(id);if(e)e.classList.remove('active')});
if(t==='signup'){var as=document.getElementById('authSignup');if(as){as.hidden=false;document.getElementById('tabSignup').classList.add('active')}}
else if(t==='forgot'){var af=document.getElementById('authForgot');if(af)af.hidden=false}
else{var al=document.getElementById('authLogin');if(al){al.hidden=false;document.getElementById('tabLogin').classList.add('active')}}}
function setIdMode(m){idMode=m;document.getElementById('idEmail').classList.toggle('active',m==='email');document.getElementById('idPhone').classList.toggle('active',m==='phone');document.getElementById('semail').hidden=m!=='email';document.getElementById('sphone').hidden=m!=='phone';var sr=document.getElementById('srec');if(sr)sr.hidden=m!=='phone'}
function renderAccount(){var b=document.getElementById('acctBody');if(!b)return;
if(recoveryMode){var at=document.getElementById('acctTitle');if(at)at.textContent='كلمة مرور جديدة';b.innerHTML='<div class="acct-card"><h3 class="acct-h">كلمة مرور جديدة</h3><p class="field-note" style="margin-bottom:12px">اكتب كلمة مرور جديدة لحسابك.</p><div class="authform"><input id="npass" type="password" placeholder="كلمة المرور الجديدة (٦ أحرف على الأقل)" dir="ltr"><button class="gold-btn" data-act="setNewPass">حفظ كلمة المرور</button></div></div>';return}
if(!session){b.innerHTML='<div class="acct-card acct-auth"><div class="authtabs"><button id="tabLogin" class="active" data-act="authTab" data-arg="login">تسجيل الدخول</button><button id="tabSignup" data-act="authTab" data-arg="signup">حساب جديد</button></div>'
+'<div id="authLogin" class="authform"><input id="lident" placeholder="البريد الإلكتروني أو رقم الهاتف" dir="ltr"><input id="lpass" type="password" placeholder="كلمة المرور" dir="ltr"><button class="linkbtn" data-act="authTab" data-arg="forgot">نسيت كلمة السر؟</button><button class="gold-btn" data-act="signIn">دخول</button></div>'
+'<div id="authSignup" class="authform" hidden><input id="sname" placeholder="الاسم بالكامل"><div class="idtoggle"><button type="button" id="idEmail" class="active" data-act="setIdMode" data-arg="email">بالإيميل</button><button type="button" id="idPhone" data-act="setIdMode" data-arg="phone">برقم الهاتف</button></div><input id="semail" type="email" placeholder="البريد الإلكتروني" dir="ltr"><input id="sphone" placeholder="رقم الهاتف (01xxxxxxxxx)" dir="ltr" inputmode="tel" hidden><input id="srec" type="email" placeholder="بريد لاسترجاع كلمة السر (اختياري)" dir="ltr" hidden><input id="spass" type="password" placeholder="كلمة المرور (٦ أحرف على الأقل)" dir="ltr"><button class="gold-btn" id="btnSignup" data-act="signUp">إنشاء الحساب</button><small class="field-note">بياناتك بتتحفظ بأمان في قاعدة بيانات المتجر، وطلباتك ومفضلتك بتوصل لحسابك. لو سجلت برقم هاتف، اربط بريد إلكتروني من صفحة حسابك بعد التسجيل عشان تقدر تسترجع كلمة السر لو نسيتها.</small></div>'
+'<div id="authForgot" class="authform" hidden><div class="idtoggle"><button type="button" id="fpEmail" class="active" data-act="setFpMode" data-arg="email">بالإيميل</button><button type="button" id="fpPhone" data-act="setFpMode" data-arg="phone">برقم الهاتف</button></div>'
+'<div id="fpEmailBox" class="authform"><small class="field-note">اكتب بريدك وهنبعتلك لينك تعمل بيه كلمة سر جديدة.</small><input id="femail" type="email" placeholder="البريد الإلكتروني" dir="ltr"><button class="gold-btn" data-act="sendReset">إرسال اللينك</button></div>'
+'<div id="fpPhoneBox" class="authform" hidden><small class="field-note">لو حسابك اتسجل برقم هاتف، استرجاع كلمة السر بيتم عن طريق البريد اللي ربطته بحسابك. اكتبه هنا وهنبعتلك اللينك.</small><input id="fphoneMail" type="email" placeholder="البريد المربوط بحسابك" dir="ltr"><button class="gold-btn" data-act="sendReset" data-arg="fphoneMail">إرسال اللينك</button><small class="field-note">ما ربطتش بريد قبل كده؟ مفيش طريقة استرجاع ذاتية. كلم خدمة العملاء <a href="https://wa.me/201020189483" target="_blank" rel="noopener">واتساب</a> وهنساعدك.</small></div>'
+'<button class="linkbtn" data-act="authTab" data-arg="login">رجوع لتسجيل الدخول</button></div></div>';return}
var u=session.user,meta=u.user_metadata||{},name=meta.full_name||u.email||'عميل 5DER',email=u.email||'',ph=meta.phone||'';
b.innerHTML='<div class="acct-grid"><section class="acct-main" id="acctMain"></section><aside class="acct-side"><div class="acct-side-head">حسابي</div>'
+'<button class="acct-nav'+(acctSec==='profile'?' active':'')+'" data-act="acctGo" data-arg="profile">معلوماتي الشخصية</button>'
+'<button class="acct-nav'+(acctSec==='orders'?' active':'')+'" data-act="acctGo" data-arg="orders">طلباتي</button>'
+'<button class="acct-nav'+(acctSec==='addr'?' active':'')+'" data-act="acctGo" data-arg="addr">عنواني</button>'
+'<button class="acct-nav'+(acctSec==='fav'?' active':'')+'" data-act="acctGo" data-arg="fav">المفضلة</button>'
+'<button class="acct-nav acct-out" data-act="doSignOut">تسجيل الخروج</button></aside></div>';
var tt=document.getElementById('acctTitle');
if(tt)tt.textContent=acctSec==='orders'?'طلباتي':(acctSec==='profile'?'معلوماتي الشخصية':(acctSec==='addr'?'عنواني':'المفضلة'));
if(acctSec==='orders')renderAcctOrders();else if(acctSec==='profile')renderAcctProfile();else if(acctSec==='addr')renderAcctAddr();else renderAcctFav()}
function openTrackPrefilled(){try{var g=JSON.parse(localStorage.getItem('5der_guest_last')||'null');if(g){var a=document.getElementById('trkNum'),b=document.getElementById('trkPhone');if(a&&!a.value)a.value=String(g.order_number||'');if(b&&!b.value)b.value=String(g.phone||'')}}catch(e){}
openTrack();var n=document.getElementById('trkNum');if(n&&n.value)doTrack()}
function openTrack(){closeAllModals();var m=document.getElementById('trackModal');if(m)m.classList.add('open');var o=document.getElementById('trkOut');if(o)o.innerHTML=''}
async function doTrack(){var out=document.getElementById('trkOut');if(!out)return;
var n=(document.getElementById('trkNum').value||'').replace(/\D/g,''),ph=normalizePhone((document.getElementById('trkPhone').value||''));
if(!n){out.innerHTML='<div class="notice">اكتب رقم الطلب.</div>';return}
if(!/^01[0-9]{9}$/.test(ph)){out.innerHTML='<div class="notice">اكتب رقم الموبايل اللي طلبت بيه (11 رقم يبدأ بـ 01).</div>';return}
if(!ensureDb()){out.innerHTML='<div class="notice">مش متاح دلوقتي، جرّب تاني بعد شوية.</div>';return}
out.innerHTML='<p class="field-note">بندور على طلبك…</p>';
try{var r=await db.rpc('track_order',{p_number:n,p_phone:ph});
 if(r.error){var msg=(r.error.code==='PGRST202')?'التتبع مش متفعّل على المتجر لسه.':'مقدرناش نقرا الطلب دلوقتي.';out.innerHTML='<div class="notice">'+msg+'</div>';return}
 var d=r.data;if(typeof d==='string'){try{d=JSON.parse(d)}catch(e2){d=null}}
 if(Array.isArray(d))d=d[0]||null;
 if(d&&d.ok===false&&d.error==='too_many_attempts'){out.innerHTML='<div class="notice">حاولت كتير في وقت قصير. استنى ربع ساعة وجرّب تاني، أو <a href="https://wa.me/'+STORE_WA+'" target="_blank" rel="noopener">كلمنا واتساب</a>.</div>';return}
 if(!d){out.innerHTML='<div class="notice">مفيش طلب بالرقم والموبايل دول. راجع رقم الطلب أو جرّب الرقم اللي طلبت بيه.</div>';return}
 var st=ordStatus(d.order_status),items=(d.items&&d.items.length)?d.items:[];
 out.innerHTML='<div class="trk-card"><div class="trk-top"><span>طلب رقم <b>'+esc(String(d.order_number||'').replace(/^ORD-/,''))+'</b></span><span class="st '+st[1]+'">'+st[0]+'</span></div>'
 +'<div class="trk-row"><span>الإجمالي</span><b>'+money(d.total)+'</b></div>'
 +(d.created_at?'<div class="trk-row"><span>تاريخ الطلب</span><b>'+new Date(d.created_at).toLocaleDateString('ar-EG')+'</b></div>':'')
 +(d.governorate?'<div class="trk-row"><span>التوصيل</span><b>'+esc(d.governorate)+'</b></div>':'')
 +(items.length?'<div class="trk-items">'+items.map(function(it){return '<div class="od-item"><span>'+esc(it.name||it.product_name||'منتج')+(Number(it.qty||it.quantity||0)>1?' × '+Number(it.qty||it.quantity):'')+((it.color)?(' · '+esc(it.color)):'')+'</span></div>'}).join('')+'</div>':'')
 +'<p class="field-note">الحالة دي بتتحدث أول ما المتجر يغيّرها. لو محتاج تعدّل الطلب كلمنا واتساب.</p></div>'
}catch(e){out.innerHTML='<div class="notice">حصل خطأ، جرّب تاني.</div>'}}
async function doSignOut(){await signOut();acctSec='orders';closeAccount()}
var myOrdersCache=[],myItemsCache=[];
function ordStatus(s){s=String(s||'').toLowerCase().trim();
if(s==='cancelled'||s.indexOf('cancel')>=0||s.indexOf('ملغ')>=0)return['ملغي','st-cancel'];
if(s==='returned'||s.indexOf('return')>=0||s.indexOf('مرتجع')>=0)return['مرتجع','st-cancel'];
if(s==='delivered'||s.indexOf('deliver')>=0||s.indexOf('تم التوصيل')>=0)return['تم التوصيل','st-done'];
if(s==='shipped'||s.indexOf('ship')>=0||s.indexOf('الشحن')>=0)return['قيد الشحن','st-ship'];
if(s==='confirmed'||s.indexOf('confirm')>=0||s.indexOf('مؤكد')>=0||s.indexOf('تأكيد')>=0)return['تم التأكيد','st-prep'];
if(s==='new'||s.indexOf('جديد')>=0)return['طلب جديد','st-prep'];
if(s==='pending')return['طلب جديد','st-prep'];
return['قيد التجهيز','st-prep']}
async function loadMyOrders(){var out=[];if(!session||!ensureDb())return out;
var uid=session.user.id;
try{var r=await db.rpc('my_orders');var d=r.error?null:r.data;
 if(typeof d==='string'){try{d=JSON.parse(d)}catch(e2){d=null}}
 if(Array.isArray(d))out=d.slice();else if(d&&Array.isArray(d.rows))out=d.rows.slice()}catch(e){}
try{var ri=await db.rpc('my_order_items');var di=ri.error?null:ri.data;
 if(typeof di==='string'){try{di=JSON.parse(di)}catch(e3){di=null}}
 myItemsCache=Array.isArray(di)?di:[]}catch(e){myItemsCache=[]}
var local=[];try{local=JSON.parse(localStorage.getItem('5der_orders_'+uid)||'[]')}catch(e){}
var seen={};out.forEach(function(o){seen[String(o.order_number).replace(/^ORD-/,'')]=1});
local.forEach(function(l){var k=String(l.order_number).replace(/^ORD-/,'');if(!seen[k]){seen[k]=1;out.push({order_number:k,order_status:l.order_status,total:l.total,created_at:l.created_at,payment_method:l.payment_method,payment_status:l.payment_status,governorate:l.governorate,city:l.city,address:l.address,phone:l.phone,notes:l.notes,customer_name:l.customer_name,_local:1})}});
myOrdersCache=out;return out}
async function renderAcctOrders(){var el=document.getElementById('acctMain');if(!el)return;
el.innerHTML='<div class="acct-card"><h3 class="acct-h">طلباتي</h3><p class="field-note" id="ordNote">بنحمّل طلباتك…</p><div id="ordTable"></div></div>';
var rows=await loadMyOrders(),box=document.getElementById('ordTable'),note=document.getElementById('ordNote');
if(!box||!note)return;
if(!rows.length){note.innerHTML='مفيش طلبات مسجلة على الحساب ده لسه. أول ما تعمل طلب وانت مسجل دخول هتلاقيه هنا.<br><small>لو طلبت قبل كده من غير حساب، تقدر تتابع طلبك برقم الطلب ورقم الموبايل.</small><div style="margin-top:10px"><button class="ghost-btn" data-act="openTrack">تتبع طلب برقم الطلب</button></div>';return}
note.textContent='';
box.innerHTML='<div class="ord-thead"><span>رقم الطلب</span><span>التاريخ</span><span>الحالة</span><span>الإجمالي</span><span>تفاصيل</span></div>'
+rows.map(function(o){var num=String(o.order_number).replace(/^ORD-/,''),st=ordStatus(o.order_status),dt=String(o.created_at||'').slice(0,10);
return '<div class="ord-row"><span class="ord-num" data-l="رقم الطلب">#'+esc(num)+'</span><span data-l="التاريخ" dir="ltr">'+esc(dt)+'</span><span data-l="الحالة"><span class="chip '+st[1]+'">'+st[0]+'</span></span><span data-l="الإجمالي">'+money(o.total)+'</span><span><button class="ord-view" data-act="openOrderDetails" data-arg="'+esc(num)+'">عرض التفاصيل</button></span></div>'}).join('')}
async function openOrderDetails(num){closeAllModals();var o=null;(myOrdersCache||[]).forEach(function(x){if(String(x.order_number).replace(/^ORD-/,'')===String(num))o=x});
if(!o){toast('مش لاقيين الطلب ده');return}
var body=document.getElementById('ordBody');if(!body)return;
var st=ordStatus(o.order_status),pay=o.payment_method||'cod',online=(pay==='vodafone_cash'||pay==='instapay'),num2=String(o.order_number).replace(/^ORD-/,'');
body.innerHTML='<div class="od-head"><b dir="ltr">ORD-'+esc(num2)+'</b><span class="chip '+st[1]+'">'+st[0]+'</span></div>'
+'<div class="od-meta"><div><span>التاريخ</span><b dir="ltr">'+esc(String(o.created_at||'').slice(0,10))+'</b></div><div><span>طريقة الدفع</span><b>'+payLabel(pay)+'</b></div><div><span>حالة الدفع</span><b>'+(online?'بانتظار تأكيد التحويل':'الدفع عند الاستلام')+'</b></div></div>'
+'<div id="odItems" class="od-items"><p class="field-note">بنحمّل المنتجات…</p></div>'
+'<div class="co-totals od-tot"><div><span>المجموع الفرعي</span><b>'+money(o.subtotal!=null?o.subtotal:o.total)+'</b></div>'+(o.shipping_fee!=null?'<div><span>الشحن</span><b>'+money(o.shipping_fee)+'</b></div>':'')+'<div class="co-grand"><span>الإجمالي</span><b>'+money(o.total)+'</b></div></div>'
+'<div class="od-addr"><b>بيانات التوصيل</b><div>'+esc([o.customer_name,o.phone,o.governorate,o.city,o.address].filter(Boolean).join(' · '))+'</div>'+(o.notes?'<div class="od-note">'+esc(o.notes)+'</div>':'')+'</div>'
+((online&&payLink(pay))?('<a class="ghost-btn pay-open" href="'+esc(payLink(pay))+'" target="_blank" rel="noopener">افتح لينك الدفع ('+payLabel(pay)+') ↗</a>'):'')
+(online?('<button class="gold-btn wa-shot" data-act="sendTransferShot" data-arg="'+esc(num2)+'" data-arg2="'+Number(o.total||0)+'" data-arg3="'+esc(pay)+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" style="width:17px;height:17px;vertical-align:-3px"><path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg> بعت سكرين التحويل على واتساب</button>'):'');
document.getElementById('ordModal').classList.add('open');
var box=document.getElementById('odItems');
if(o.id&&myItemsCache.length){try{var its=myItemsCache.filter(function(it){return String(it.order_id)===String(o.id)});
if(its.length){box.innerHTML=its.map(function(it){return '<div class="od-item"><span>'+esc(it.product_name||'منتج')+' × '+it.quantity+(it.color?(' · '+esc(it.color)):'')+'</span><b>'+money(Number(it.unit_price||0)*Number(it.quantity||1))+'</b></div>'}).join('')}
else box.innerHTML='<p class="field-note">تفاصيل المنتجات مش متاحة للطلب ده.</p>'}catch(e){box.innerHTML='<p class="field-note">تفاصيل المنتجات مش متاحة للطلب ده.</p>'}}
else box.innerHTML='<p class="field-note">تفاصيل المنتجات مش متاحة للطلب ده.</p>'}
function renderAcctProfile(){var el=document.getElementById('acctMain');if(!el)return;
var u=session.user,meta=u.user_metadata||{},name=meta.full_name||'عميل 5DER',email=u.email||'',ph=meta.phone||'';
var isPseudo=email.indexOf('p.')===0&&/@5derstore\.com$/.test(email);
el.innerHTML='<div class="acct-card"><h3 class="acct-h">معلوماتي الشخصية</h3><div class="acct-head"><div class="avatar">'+esc(String(name).trim().charAt(0)||'5')+'</div><div><b>'+esc(name)+'</b><br><small dir="ltr">'+esc(isPseudo?(ph||email):email)+'</small></div></div>'
+'<div class="acct-fields"><div><span>الاسم</span><b>'+esc(name)+'</b></div>'+(ph?'<div><span>رقم الهاتف</span><b dir="ltr">'+esc(ph)+'</b></div>':'')+'<div><span>البريد الإلكتروني</span><b dir="ltr">'+esc(isPseudo?'غير مربوط':email)+'</b></div></div>'
+(isPseudo?'<div class="acct-box"><b class="acct-sub">ربط بريد لاسترجاع كلمة السر</b><small class="field-note">مهم: اربط بريدك عشان تقدر تسترجع كلمة السر لو نسيتها، مفيش طريقة تانية.</small><input id="nemail" type="email" placeholder="بريدك الإلكتروني" dir="ltr"><button class="gold-btn" data-act="linkEmail">إرسال لينك التأكيد</button></div>':'')
+'<div class="acct-box"><b class="acct-sub">تغيير كلمة المرور</b><input id="chpass" type="password" placeholder="كلمة المرور الجديدة (٦ أحرف على الأقل)" dir="ltr"><button class="gold-btn" data-act="changePass">حفظ كلمة المرور</button></div></div>'}
async function renderAcctAddr(){var el=document.getElementById('acctMain');if(!el)return;
el.innerHTML='<div class="acct-card"><h3 class="acct-h">عنواني</h3><p class="field-note">بنحمّل عناوينك…</p></div>';
var rows=await loadMyOrders(),seen={},out=[];
rows.forEach(function(o){if(!o.address)return;var k=[o.governorate,o.city,o.address,o.phone].join('|');if(seen[k])return;seen[k]=1;out.push(o)});
el.innerHTML='<div class="acct-card"><h3 class="acct-h">عنواني</h3>'
+(out.length?out.map(function(o){return '<div class="addr-card"><b>'+esc(o.customer_name||'')+'</b><small dir="ltr">'+esc(o.phone||'')+'</small><div>'+esc([o.governorate,o.city,o.address].filter(Boolean).join(' - '))+'</div></div>'}).join(''):'<p class="field-note">لسه مفيش عناوين محفوظة. أول طلب هيتحفظ عنوانه هنا.</p>')
+'<p class="field-note">العناوين بتتكوّن تلقائيًا من طلباتك المسجلة.</p></div>'}
function renderAcctFav(){var el=document.getElementById('acctMain');if(!el)return;
var list=products.filter(function(p){return favs.indexOf(p.id)>=0});
el.innerHTML='<div class="acct-card"><h3 class="acct-h">المفضلة</h3>'
+(list.length?list.map(function(p){return '<div class="fav-row">'+(p.primary_image?'<img src="'+esc(p.primary_image)+'" alt="">':'')+'<div class="ci-info"><b>'+esc(p.name_ar)+'</b><small>'+money(p.price)+'</small></div><button class="add-btn" data-act="addCart" data-arg="'+esc(p.id)+'">أضف للسلة</button></div>'}).join(''):'<p class="field-note">مفيش منتجات في المفضلة لسه.</p>')+'</div>'}
async function signUp(){if(!ensureDb()){dbDown();return}var name=gv('sname'),pass=document.getElementById('spass').value,email='',phone='',rec='';
if(idMode==='email'){email=gv('semail');if(!isEmail(email)){toast('اكتب بريد إلكتروني صحيح');return}}
else{phone=normalizePhone(gv('sphone'));if(!/^01[0-9]{9}$/.test(phone)){toast('اكتب رقم هاتف مصري صحيح (01xxxxxxxxx)');return}email=pseudoEmail(phone);rec=gv('srec');if(rec&&!isEmail(rec)){toast('اكتب بريد استرجاع صحيح أو سيبه فاضي');return}}
if(!name){toast('اكتب اسمك');return}
if(pass.length<6){toast('كلمة المرور ٦ أحرف على الأقل');return}
var btn=document.getElementById('btnSignup');if(btn){btn.disabled=true;btn.textContent='بيتم إنشاء الحساب…'}
var r=null;
try{r=await db.auth.signUp({email:email,password:pass,options:{data:{full_name:name,phone:phone,recovery_email:rec}}})}
finally{if(btn){btn.disabled=false;btn.textContent='إنشاء الحساب'}}
if(r.error){var em2=(r.error.message||''),cd2=((r.error.code||'')+' '+(r.error.error_code||''));
if(/already registered|already been registered|user_already_exists/i.test(em2+' '+cd2)){authTab('login');var li=document.getElementById('lident');if(li)li.value=idMode==='phone'?phone:email;toast('الحساب ده موجود بالفعل، سجّل دخولك. لو ناسي كلمة السر دوس "نسيت كلمة السر"')}
else if(/password/i.test(em2+' '+cd2)){toast('كلمة المرور ضعيفة أو قصيرة — استخدم ٦ حروف على الأقل')}
else if(/email/i.test(em2+' '+cd2)){toast('البريد الإلكتروني مش مقبول — راجع كتابته')}
else if(/rate|too many/i.test(em2+' '+cd2)){toast('محاولات كتير في وقت قصير، استنى دقيقة وجرب تاني')}
else if(/not allowed|disabled/i.test(em2+' '+cd2)){toast('التسجيل مقفول دلوقتي — كلمنا واتساب')}
else{toast('حصل خطأ أثناء إنشاء الحساب ('+em2+')')}
return}
if(r.data.session){toast('تم إنشاء حسابك، أهلاً بيك يا '+name)}else{toast('اتبعتلك لينك تأكيد على بريدك، افتحه وارجع سجّل دخول')}}
async function signIn(){if(!ensureDb()){dbDown();return}var ident=gv('lident'),pass=document.getElementById('lpass').value;
if(!ident||!pass){toast('اكتب البريد أو رقم الهاتف وكلمة المرور');return}
var email=isEmail(ident)?ident:pseudoEmail(normalizePhone(ident));
var r=await db.auth.signInWithPassword({email:email,password:pass});
if(r.error){toast('بيانات الدخول غير صحيحة');return}toast('أهلاً بيك تاني')}
function publicBase(){try{var p=location.protocol;if(p!=='http:'&&p!=='https:')return '';var h=String(location.hostname||'').toLowerCase();
if(h==='localhost'||h==='127.0.0.1'||h==='::1'||h==='[::1]')return location.origin+location.pathname;
if(/(^|\.)vercel\.app$/.test(h)||h==='www.5derstore.com'||h==='5derstore.com')return 'https://5derstore.com/';
return location.origin+location.pathname}catch(e){return ''}}
async function sendReset(fid){if(!ensureDb()){dbDown();return}var email=gv(typeof fid==='string'?fid:'femail');if(!isEmail(email)){toast('اكتب بريدك الإلكتروني');return}
if(location.protocol!=='http:'&&location.protocol!=='https:'){toast('استرجاع كلمة السر بالإيميل بيشتغل بعد رفع الموقع على الإنترنت. لو محتاج دلوقتي، اختار "برقم الهاتف" وكلمنا واتساب');return}
var base=publicBase();
if(!base){toast('استرجاع كلمة السر بالإيميل بيشتغل بعد رفع الموقع على الإنترنت');return}
var r=await db.auth.resetPasswordForEmail(email,{redirectTo:base});
if(r.error){var m=(r.error.message||'')+' '+(r.error.code||'');
if(/rate|too many/i.test(m)){toast('محاولات كتير متتالية، استنى دقيقة وحاول تاني');return}
if(/redirect|url/i.test(m)){toast('لينك الاسترجاع محتاج يتظبط في إعدادات الموقع. جرّب تبويب "برقم الهاتف" وكلمنا واتساب');return}
toast('حصل خطأ، حاول تاني');return}
toast('لو البريد مسجل عندنا هيوصلك لينك إعادة التعيين، شوف كمان مجلد السبام')}
async function setNewPass(){var e=document.getElementById('npass');if(!e)return;var pass=e.value;
if(pass.length<6){toast('كلمة المرور ٦ أحرف على الأقل');return}
var r=await db.auth.updateUser({password:pass});
if(r.error){toast('حصل خطأ، حاول تاني');return}
recoveryMode=false;renderAccount();toast('تم تغيير كلمة المرور بنجاح')}
function setFpMode(m){document.getElementById('fpEmail').classList.toggle('active',m==='email');document.getElementById('fpPhone').classList.toggle('active',m==='phone');document.getElementById('fpEmailBox').hidden=m!=='email';document.getElementById('fpPhoneBox').hidden=m!=='phone'}
function toggleBox(id){var e=document.getElementById(id);if(e)e.hidden=!e.hidden}
async function changePass(){if(!ensureDb()){dbDown();return}var e=document.getElementById('chpass');var pass=e?e.value:'';
if(pass.length<6){toast('كلمة المرور ٦ أحرف على الأقل');return}
var r=await db.auth.updateUser({password:pass});
if(r.error){toast('حصل خطأ، حاول تاني');return}
e.value='';document.getElementById('changePassBox').hidden=true;toast('تم تغيير كلمة المرور بنجاح')}
async function linkEmail(){if(!ensureDb()){dbDown();return}var email=gv('nemail');if(!isEmail(email)){toast('اكتب بريد إلكتروني صحيح');return}
var r=await db.auth.updateUser({email:email});
if(r.error){toast('حصل خطأ، حاول تاني');return}
toast('هيوصلك لينك تأكيد على بريدك الجديد، أكّده وهيتربط بحسابك')}
async function signOut(){if(!ensureDb()){dbDown();return}recoveryMode=false;await db.auth.signOut();toast('تم تسجيل الخروج')}
(function resetLinkGuard(){try{var h=String(location.hash||'');if(!h)return;
if(!/error=/.test(h))return;
var m='';try{m=decodeURIComponent((h.match(/error_description=([^&]*)/)||[])[1]||'')}catch(e){}
if(/expired|invalid|otp|token/i.test(m+h)){setTimeout(function(){toast('لينك استرجاع كلمة السر انتهت صلاحيته. اطلب لينك جديد من «نسيت كلمة السر».',true)},1200)}
try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}catch(e){}})();
async function syncFavsFromDb(){if(!session||!ensureDb())return;try{var r=await db.from('favorites').select('product_id').eq('user_id',session.user.id);if(r.error)return;var ids=(r.data||[]).map(function(x){return x.product_id});var merged=favs.slice();ids.forEach(function(id){if(!merged.includes(id))merged.push(id)});favs=merged;saveFavs();renderProducts();renderFavs()}catch(e){}}
async function toggleFav(id,btn){var i=favs.indexOf(id);
if(i>=0){favs.splice(i,1)}else{favs.push(id)}
saveFavs();
document.querySelectorAll('.wish').forEach(function(b){});
if(btn)btn.classList.toggle('active',i<0);
renderFavs();
if(session&&ensureDb()){try{if(i>=0){await db.from('favorites').delete().eq('user_id',session.user.id).eq('product_id',id)}else{await db.from('favorites').insert({user_id:session.user.id,product_id:id})}}catch(e){}}
toast(i>=0?'اتشالت من المفضلة':'اتضافت للمفضلة')}
function openFavorites(){closeAllModals();renderFavs();document.getElementById('favModal').classList.add('open')}
function renderFavs(){var el=document.getElementById('favItems');if(!el)return;var list=products.filter(function(p){return favs.includes(p.id)});
el.innerHTML=list.length?list.map(function(p){return '<div class="fav-row">'+(p.primary_image?'<img src="'+esc(p.primary_image)+'" alt="">':'')+'<div class="ci-info"><b>'+esc(p.name_ar)+'</b><small>'+money(p.price)+'</small></div><button class="add-btn" data-act="addCart" data-arg="'+esc(p.id)+'">أضف للسلة</button><button class="close" data-act="toggleFav" data-arg="'+esc(p.id)+'">×</button></div>'}).join(''):'<p style="color:#6f6f6f;text-align:center;padding:20px">مفيش منتجات في المفضلة لسه. دوس على القلب في أي منتج وهتلاقيه هنا.</p>'}
async function submitOrder(){var name=gv('cname'),phone=normalizePhone(gv('cphone')),phone2=normalizePhone(gv('cphone2')),gov=gv('cgov'),city=gv('ccity'),address=gv('caddress'),notes=gv('cnotes'),msg=document.getElementById('orderMsg');
if(!cart.length){toast('السلة فارغة');return}
if(!coValid())return;
var pay=paySel();
if(receiptNeeded()&&!receiptFile){coSetStep(2);toast('لازم ترفع صورة تحويل الدفع عشان تكمّل');return}
var extra=[];if(notes)extra.push('ملاحظات: '+notes);if(phone2)extra.push('رقم إضافي: '+phone2);
var fullAddr=address+(extra.length?' | '+extra.join(' | '):'');
var em=(gv('cemail')||'').trim().toLowerCase();
if(em&&!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(em))em='';
var subtotal=cart.reduce(function(s,x){return s+x.price*x.qty},0);
var fee=effShipFee(subtotal);
if(fee==null){if(msg)msg.innerHTML=shipBlockHtml(gov);toast('مش هنقدر نأكد الطلب من غير حساب الشحن');return}
var total=subtotal+fee;
var payload={customer_name:name,phone:phone,email:em,governorate:gov,city:city||gov,address:fullAddr,payment_method:pay,items:cart.map(function(x){return {id:x.id,qty:x.qty,color:(x.color||null)}})};
var done=null,err='',netErr='';
var fnHeaders={'Content-Type':'application/json','apikey':SUPABASE_KEY};
try{if(session&&session.access_token)fnHeaders.Authorization='Bearer '+session.access_token}catch(eh){}
try{var resp=await fetch(SUPABASE_URL+'/functions/v1/create-order',{method:'POST',headers:fnHeaders,body:JSON.stringify(payload)});
var js=null;try{js=await resp.json()}catch(e2){js=null}
if(resp.ok&&js&&js.ok){done=js}else{err=(js&&js.error)?js.error:('HTTP '+resp.status)}}
catch(e3){netErr=(e3&&e3.message)?e3.message:'network'}
if(done){var onum=String(done.order_number||'').replace(/^ORD-/,'');var tot=freeShipOn(subtotal)?total:((done.total!=null&&!isNaN(Number(done.total)))?Number(done.total):total);
var uidNow=(session&&session.user)?session.user.id:'guest',key='5der_orders_'+uidNow,hist=[];try{hist=JSON.parse(localStorage.getItem(key)||'[]')}catch(e){}
hist.unshift({order_number:onum,total:tot,order_status:NEW_ORDER_STATUS,payment_method:pay,payment_status:(pay==='cod'?'cod':'pending'),created_at:new Date().toISOString(),governorate:gov,city:city,address:address,phone:phone,phone2:phone2,customer_name:name,email:em});
try{localStorage.setItem(key,JSON.stringify(hist.slice(0,50)))}catch(e){}
try{localStorage.setItem('5der_last_phone_'+uidNow,phone)}catch(e){}
try{localStorage.setItem('5der_guest_last',JSON.stringify({order_number:onum,phone:phone}))}catch(e){}
var rcFile=receiptFile;cart=[];saveCart();if(msg)msg.innerHTML='';renderCoDone(onum,tot,pay);
if(rcFile&&pay!=='cod'){renderReceiptNote('uploading',onum);uploadReceipt(onum).then(function(ok){renderReceiptNote(ok?'ok':'fail',onum);receiptFile=null})}else{receiptFile=null}}
else{var lines=['طلب جديد','الاسم: '+name,'الهاتف: '+phone].concat(phone2?['رقم إضافي: '+phone2]:[]).concat(['العنوان: '+gov+' - '+city+' - '+address]).concat(notes?['ملاحظات: '+notes]:[]).concat(['المنتجات:']).concat(cart.map(function(x){return '- '+x.name+' x '+x.qty+' = '+(x.price*x.qty)+' '+curLabel()})).concat(fee!=null?['الشحن: '+fee+' '+curLabel(),'الإجمالي: '+total+' '+curLabel()]:['الإجمالي: '+subtotal+' '+curLabel()]);
var hint=netErr?'مفيش اتصال بسيرفر الطلبات دلوقتي — يمكن النت فصل. جرّب تعمل ريفريش وتبعت تاني، أو ابعته واتساب وهنأكده فورًا:':'مقدرناش نسجّل الطلب في النظام دلوقتي. ابعته واتساب وهنأكده فورًا:';
if(msg)msg.innerHTML='<div class="notice" style="margin-top:12px">'+hint+'<br><a class="gold-btn" style="display:block;margin-top:8px;text-align:center" target="_blank" rel="noopener" href="https://wa.me/'+STORE_WA+'?text='+encodeURIComponent(lines.join('\n'))+'">إرسال الطلب واتساب</a><div style="margin-top:8px;font-size:11px;color:#8a8a8a">كود الخطأ: '+esc(netErr||err||'')+'</div></div>'}
}
(function(){try{var p=location.protocol;if(p!=='https:'&&p!=='http:'){var el=document.getElementById('orderMsg');if(el)el.innerHTML='<div class="notice" style="margin-top:10px;font-size:12px">إنت بتشوف نسخة محلية من الملف: تسجيل الطلب في النظام بيشتغل بعد رفع المتجر على دومين المتجر، ولو مش مرفوع استخدم زرار الواتساب اللي هيظهرلك.</div>'}}catch(e){}})();
/* ===== v50: سجل الأكشنز + التفويض — بدل on*="..." عشان CSP من غير unsafe-inline =====
   كل عنصر في الصفحة بيشيل data-act / data-chg / data-inp / data-key / data-sub
   (ومعاها data-arg, data-arg2, data-arg3 للباراميترات) والملف ده بيربطها بالدوال هنا.
   التفويض بيمشي من العنصر نفسه لفوق زي ما الـ inline handlers كانت بتشتغل بالظبط:
   الأقرب الأول، ولو الأكشن عمل stopPropagation الأب مش بيتنفذ. */
var ACTIONS={
 /* --- الهيدر والقائمة الجانبية --- */
 annClose:function(el){el.parentNode.style.display='none'},
 homeLink:function(el,ev,arg){ev.preventDefault();goHomeSection(arg)},
 catDropToggle:function(el,ev){toggleCatDrop(ev)},
 menuToggle:function(){document.getElementById('mmenu').classList.toggle('open')},
 menuClose:function(){document.getElementById('mmenu').classList.remove('open')},
 menuCloseHome:function(){document.getElementById('mmenu').classList.remove('open');goHomePage()},
 menuCloseCat:function(el,ev,arg){document.getElementById('mmenu').classList.remove('open');openCategory(arg)},
 menuCloseFav:function(){document.getElementById('mmenu').classList.remove('open');openFavorites()},
 menuCloseCart:function(){document.getElementById('mmenu').classList.remove('open');openCart()},
 menuCloseAccount:function(){document.getElementById('mmenu').classList.remove('open');openAccount()},
 menuCloseTrack:function(){document.getElementById('mmenu').classList.remove('open');openTrack()},
 menuCloseFooter:function(){document.getElementById('mmenu').classList.remove('open');document.getElementById('footer').scrollIntoView({behavior:'smooth'})},
 menuCloseAbout:function(){document.getElementById('mmenu').classList.remove('open');showInfoView('about')},
 menuCloseFaq:function(){document.getElementById('mmenu').classList.remove('open');showInfoView('faq')},
 menuBackdrop:function(el,ev){if(ev.target===el)el.classList.remove('open')},
 scrollFooter:function(){document.getElementById('footer').scrollIntoView({behavior:'smooth'})},
 toggleTheme:function(){window.toggleTheme()},
 /* --- التصفح والأقسام --- */
 openCart:function(){openCart()},
 openAccount:function(){openAccount()},
 toggleMobileSearch:function(){toggleMobileSearch()},
 clearSearch:function(){clearSearch()},
 searchBackHome:function(){clearSearch();goHomePage()},
 scrollProducts:function(){scrollProducts()},
 scrollProductsKey:function(el,ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();scrollProducts()}},
 openCategory:function(el,ev,arg){openCategory(arg)},
 openCategoryKey:function(el,ev,arg){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();openCategory(arg)}},
 setGender:function(el,ev,arg){setGender(arg)},
 goHomePage:function(){goHomePage()},
 openAbout:function(el,ev){if(ev&&ev.preventDefault)ev.preventDefault();showInfoView('about')},
 openFaq:function(el,ev){if(ev&&ev.preventDefault)ev.preventDefault();showInfoView('faq')},
 goHomeSection:function(el,ev,arg){goHomeSection(arg)},
 closeCategory:function(){closeCategory()},
 toggleCatFilters:function(){toggleCatFilters()},
 applyCatPrice:function(){applyCatPrice()},
 clearCatFilters:function(){clearCatFilters()},
 catSort:function(el){catState.sort=el.value;catState.page=1;renderCategory()},
 catStock:function(el){catState.inStock=el.checked;catState.page=1;renderCategory()},
 catSale:function(el){catState.onSale=el.checked;catState.page=1;renderCategory()},
 catGo:function(el,ev,arg){catGo(Number(arg))},
 toggleCatBrand:function(el){toggleCatBrand(el)},
 /* --- المفضلة والسلة --- */
 openFavorites:function(){openFavorites()},
 toggleFav:function(el,ev,arg){toggleFav(arg)},
 wishToggle:function(el,ev,arg){ev.stopPropagation();toggleFav(arg,el)},
 addCart:function(el,ev,arg){addCart(arg)},
 addCartStop:function(el,ev,arg){ev.stopPropagation();addCart(arg)},
 outOfStock:function(el,ev){ev.stopPropagation();toast('المنتج ده خلص خلاص — مش متوفر حاليًا')},
 changeQty:function(el,ev,arg,arg2){changeQty(Number(arg),Number(arg2))},
 removeCartItem:function(el,ev,arg){removeCartItem(Number(arg))},
 /* --- صفحة المنتج --- */
 openProduct:function(el,ev,arg){if(ev&&ev.preventDefault)ev.preventDefault();openProduct(arg)},
 closeProduct:function(){closeProduct()},
 pdpToCategory:function(el,ev,arg){pdpToCategory(arg)},
 pdpImg:function(el,ev,arg){pdpImg(arg,el)},
 pdpVid:function(el,ev,arg){pdpVid(arg,el)},
 pdpQty:function(el,ev,arg){pdpQty(Number(arg))},
 pdpColor:function(el,ev,arg){pdpColor(Number(arg),el)},
 pdpAdd:function(el,ev,arg){addCartQty(arg,pdpState.qty,pdpState.color)},
 pdpBuyNow:function(){pdpBuyNow()},
 pdpToggle:function(el,ev,arg){pdpToggle(arg)},
 /* --- الشيك أوت --- */
 openCheckout:function(){openCheckout()},
 closeCheckout:function(){closeCheckout()},
 coBackdrop:function(el,ev){if(ev.target===el)closeCheckout()},
 coBack:function(){coBack()},
 coNext:function(el,ev,arg){coNext(Number(arg))},
 coQty:function(el,ev,arg,arg2){coQty(Number(arg),Number(arg2))},
 coRemove:function(el,ev,arg){coRemove(Number(arg))},
 renderCoSummary:function(){renderCoSummary()},
 renderPayInfo:function(){renderPayInfo()},
 pickReceipt:function(el){pickReceipt(el)},
 clearReceipt:function(){clearReceipt(false)},
 copyHandle:function(el,ev,arg){copyHandle(arg)},
 submitOrder:function(){submitOrder()},
 sendTransferShot:function(el,ev,arg,arg2,arg3){sendTransferShot(arg,Number(arg2||0),arg3)},
 continueShopping:function(){closeCheckout();if(session)renderAccount()},
 openTrackPrefilled:function(){openTrackPrefilled()},
 /* --- تتبع الطلب --- */
 openTrack:function(){openTrack()},
 doTrack:function(){doTrack()},
 /* --- الحساب --- */
 closeAccount:function(){closeAccount()},
 acctGo:function(el,ev,arg){acctGo(arg)},
 openOrderDetails:function(el,ev,arg){openOrderDetails(arg)},
 doSignOut:function(){doSignOut()},
 authTab:function(el,ev,arg){authTab(arg)},
 signIn:function(){signIn()},
 signUp:function(){signUp()},
 setIdMode:function(el,ev,arg){setIdMode(arg)},
 setFpMode:function(el,ev,arg){setFpMode(arg)},
 sendReset:function(el,ev,arg){sendReset(arg)},
 setNewPass:function(){setNewPass()},
 linkEmail:function(){linkEmail()},
 changePass:function(){changePass()},
 /* --- نوافذ ومودالات --- */
 closeModal:function(el,ev,arg){closeModal(arg)},
 modalBackdrop:function(el,ev,arg){if(ev.target===el)closeModal(arg)},
 policyLink:function(el,ev,arg){ev.preventDefault();openPolicy(arg)},
 trackLink:function(el,ev){ev.preventDefault();openTrack()},
 /* --- البحث والنشرة --- */
 onSearchInput:function(){onSearchInput()},
 syncSearch:function(el){syncSearch(el)},
 searchEnter:function(el,ev){if(ev.key==='Enter'){ev.preventDefault();runSearch();el.blur()}},
 searchMEnter:function(el,ev){if(ev.key==='Enter'){ev.preventDefault();syncSearch(el);runSearch();el.blur()}},
 renderProducts:function(){renderProducts()},
 phoneInput:function(el){phoneInput(el)},
 newsletter:function(el,ev){ev.preventDefault();subscribeNewsletter()},
 /* v53: فتح وقفل سؤال في قسم الأسئلة الشائعة */
 faqToggle:function(el){var id=el.getAttribute('aria-controls'),p=id?document.getElementById(id):null;if(!p)return;
  var open=el.getAttribute('aria-expanded')==='true';
  el.setAttribute('aria-expanded',open?'false':'true');p.hidden=open;
  var it=el.closest?el.closest('.faq-item'):null;if(it)it.classList.toggle('open',!open)}
};
/* attribute الحدث → اسم الأكشن */
var ACT_ATTRS={click:'data-act',change:'data-chg',input:'data-inp',keydown:'data-key',submit:'data-sub'};
function actRun(ev,attr){
 var node=ev.target;
 if(node&&node.nodeType!==1)node=node.parentNode;
 while(node&&node.nodeType===1){
  var name=node.getAttribute(attr);
  if(name!=null){
   var fn=ACTIONS[name];
   if(fn)fn(node,ev,node.getAttribute('data-arg'),node.getAttribute('data-arg2'),node.getAttribute('data-arg3'));
   else console.warn('Unknown action:',name);
   if(ev.cancelBubble)return;
  }
  node=node.parentNode;
 }
}
(function bindActions(){
 Object.keys(ACT_ATTRS).forEach(function(type){
  document.addEventListener(type,function(ev){actRun(ev,ACT_ATTRS[type])},false);
 });
})();

initVisuals();updateCart();initAuth();loadShipRates();loadSiteSettings();loadHeroSlides();loadSiteCategories();loadProducts().then(function(){backfillCartImages();updateCart();renderProducts();renderFavs();routeFromUrl()});

;
function toggleTheme(){var d=document.documentElement,n=d.getAttribute('data-theme')==='dark'?'light':'dark';d.setAttribute('data-theme',n);try{localStorage.setItem('5der-theme',n)}catch(e){}}
try{var _t=localStorage.getItem('5der-theme');if(_t)document.documentElement.setAttribute('data-theme',_t)}catch(e){}
;
(function(){
function showLibBanner(){var b=document.getElementById('libBanner');if(b)b.hidden=false}
function bootAgain(){try{initAuth();loadShipRates();loadSiteSettings();loadHeroSlides();loadSiteCategories();loadProducts().then(function(){backfillCartImages();updateCart();renderProducts();renderFavs()})}catch(e){}}
function fallback(){if(window.supabase)return;var sc=document.createElement('script');sc.src='https://unpkg.com/@supabase/supabase-js@2';sc.onload=function(){if(window.supabase){bootAgain()}else{showLibBanner()}};sc.onerror=function(){showLibBanner()};document.head.appendChild(sc)}
function check(){if(window.supabase)return;fallback();setTimeout(function(){if(!window.supabase)showLibBanner()},8000)}
if(document.readyState==='complete')check();else window.addEventListener('load',check);
window.addEventListener('error',function(){try{toast('حصل خطأ في الصفحة — اعمل ريفريش وجرب تاني')}catch(e){}});
})()
;
(function(){var m=document.getElementById('mmenu');if(m&&m.parentNode!==document.body)document.body.appendChild(m)})()
;
document.addEventListener("keydown",function(e){if(e.key==="Escape"){var m=document.getElementById("mmenu");m&&m.classList.remove("open")}})
;

/* ===== v45: نافذة السياسات (النص من site_settings) + قايمة الأقسام ===== */
var POLICY_META={
 shipping:{key:'policy_shipping',title:'الشحن والتوصيل'},
 returns:{key:'policy_returns',title:'الاستبدال والاسترجاع'},
 privacy:{key:'policy_privacy',title:'سياسة الخصوصية'},
 terms:{key:'policy_terms',title:'الشروط والأحكام'}
};
function policyText(k){var v=SITE[k];if(v&&typeof v==='object'){v=(v.text!=null?v.text:(v.body!=null?v.body:v.value))}return String(v==null?'':v).trim()}
function applyPolicies(){Object.keys(POLICY_META).forEach(function(id){var a=document.getElementById('polLink_'+id);if(!a)return;a.style.display=policyText(POLICY_META[id].key)?'':'none'})}
function openPolicy(id){var m=POLICY_META[id];if(!m)return;var t=policyText(m.key);if(!t)return;closeCatDrop();
 document.getElementById('polTitle').textContent=m.title;
 document.getElementById('polBody').innerHTML=t.split(/\n{2,}/).map(function(p){return '<p>'+esc(p).replace(/\n/g,'<br>')+'</p>'}).join('');
 document.getElementById('policyModal').classList.add('open')}
function closeCatDrop(){var d=document.getElementById('catDrop'),a=document.getElementById('navCats');if(d)d.classList.remove('on');if(a)a.classList.remove('navdrop-on')}
function placeCatDrop(){var a=document.getElementById('navCats'),d=document.getElementById('catDrop');if(!a||!d)return;
 var r=a.getBoundingClientRect(),hd=a.closest('header'),hr=hd?hd.getBoundingClientRect():null;
 var top=Math.max(r.bottom,hr?hr.bottom:r.bottom)+10;d.style.top=top+'px';
 d.style.left=Math.max(8,Math.min(r.left-40,window.innerWidth-d.offsetWidth-8))+'px'}
function buildCatDrop(){var d=document.getElementById('catDrop');if(!d)return;
 var cats=(SITE_CATS||[]).filter(function(c){return c&&c.is_active!==false&&(c.name_ar||c.name_en)});
 if(!cats.length){cats=[{name_ar:'ساعات رجالي',slug:'men'},{name_ar:'ساعات حريمي',slug:'women'},{name_ar:'ساعات كابل',slug:'couple'}]}
 var _swr=null;cats=cats.filter(function(c){if(c&&c.slug==='smart-watch'){_swr=c;return false}return true});
 cats.push(_swr||{name_ar:'Smart Watch',name_en:'Smart Watch',slug:'smart-watch'});
 d.innerHTML=cats.map(function(c,i){return '<button type="button" data-i="'+i+'"><span>'+esc(c.name_ar||c.name_en||'')+'</span><i class="dot"></i></button>'}).join('')
  +'<div class="sep"></div><button type="button" data-all="1"><span>كل المنتجات</span><i class="dot"></i></button>';
 Array.prototype.forEach.call(d.querySelectorAll('button'),function(b){b.onclick=function(){
  var all=b.getAttribute('data-all');closeCatDrop();
  if(all){openCatExtra('كل المنتجات','',null);return}
  var c=cats[Number(b.getAttribute('data-i'))];if(!c)return;if(c.slug==='smart-watch'){openCategory('smart-watch');return}
  if(c.id)openCatExtra(c.name_ar||c.name_en||'',c.description||'',c.id);else openCategory(c.slug||'all')}})}
function toggleCatDrop(ev){if(ev){ev.preventDefault();ev.stopPropagation()}
 var d=document.getElementById('catDrop'),a=document.getElementById('navCats');if(!d||!a)return false;
 if(d.classList.contains('on')){closeCatDrop();return false}
 buildCatDrop();d.classList.add('on');a.classList.add('navdrop-on');placeCatDrop();return false}
document.addEventListener('click',function(e){var d=document.getElementById('catDrop');if(!d||!d.classList.contains('on'))return;
 if(d.contains(e.target))return;if(e.target&&e.target.closest&&e.target.closest('#navCats'))return;closeCatDrop()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeCatDrop()});
window.addEventListener('resize',function(){var d=document.getElementById('catDrop');if(d&&d.classList.contains('on'))placeCatDrop()});
window.addEventListener('scroll',function(){closeCatDrop()},{passive:true});
applyPolicies();
;

/* ===== PWA: تسجيل السيرفس وركر + لون شريط النظام ===== */
function syncThemeColor(){try{var m=document.querySelector('meta[name="theme-color"]');if(!m)return;var d=document.documentElement.getAttribute('data-theme')==='dark';m.setAttribute('content',d?'#080808':'#faf9f7')}catch(e){}}
(function(){try{var old=toggleTheme;toggleTheme=function(){old();syncThemeColor()}}catch(e){};syncThemeColor()})();
if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'}).catch(function(){})})}

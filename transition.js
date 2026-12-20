/* Одна плавная заставка при открытии страницы.
   При клике на ссылку экран просто мягко затемняется кремовым (без второй анимации),
   а сама заставка — лепестки + надпись — играет один раз на новой странице.
   Подключение: <script src="transition.js"></script> в <head>. */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- надписи ---------- */
  var CATS={mix:'Сборные букеты',ready:'Готовые букеты',baskets:'Цветочные корзины',
            mono:'Монобукеты',box:'Цветы в коробках',wedding:'Свадебные композиции'};
  var PHRASES=[
    'Красота в каждом мгновении','Каждый лепесток — тихая история','Цветы говорят то, что молчат слова',
    'Пусть утро начинается с цветов','Нежность, собранная в букет','Где расцветает настроение',
    'Маленькая радость для большого дня','Лето, спрятанное в лепестках','Подари улыбку цветами',
    'Природа рисует лучше всех','Дыхание сада в твоих руках','Любовь живёт в мелочах',
    'Пусть всё расцветает','Тишина, в которой растут цветы','Немного сада в каждом дне'];
  function phrase(){
    var last=-1; try{last=+sessionStorage.getItem('ptLast')}catch(_){}
    var i; do{ i=Math.floor(Math.random()*PHRASES.length) }while(i===last);
    try{sessionStorage.setItem('ptLast',i)}catch(_){}
    return PHRASES[i];
  }
  function info(){
    var u=new URL(location.href), f=u.pathname.split('/').pop().toLowerCase();
    if(f==='school.html')  return {t:'Botanical School',s:'искусство создавать красоту'};
    if(f==='catalog.html') return {t:phrase(),s:CATS[u.searchParams.get('cat')]||CATS.mix,ph:1};
    return {t:'Garden Wonders',s:'ботаническая студия флористики'};
  }

  /* ---------- стили ---------- */
  var BG='radial-gradient(circle at 50% 42%,#fffaf6,#f6e9e2 60%,#efdcd4 100%)';
  var css=
  '#pt,#pt-cover{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;background:'+BG+'}'+
  '#pt{z-index:99999;display:grid;place-items:center;overflow:hidden;transition:opacity .8s ease,visibility .8s}'+
  '#pt.off{opacity:0;visibility:hidden;pointer-events:none}'+
  '#pt-cover{z-index:99998;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .4s ease}'+
  '#pt-cover.on{opacity:1;visibility:visible;pointer-events:all}'+
  '#pt .pt-box{position:relative;z-index:2;width:min(920px,92vw);text-align:center}'+
  '#pt .pt-t{font-family:"Cormorant Garamond",serif;font-weight:600;font-size:clamp(32px,6vw,62px);letter-spacing:6px;color:#5D593C;text-transform:uppercase;line-height:1.15}'+
  '#pt .pt-t.ph{text-transform:none;font-style:italic;font-weight:500;letter-spacing:1px;font-size:clamp(30px,5.6vw,64px)}'+
  '#pt .pt-t span{display:inline-block;margin:0 .13em;animation:ptUp .9s cubic-bezier(.2,.7,.2,1) both}'+
  '#pt .pt-s{font-family:"Montserrat",sans-serif;font-size:12px;letter-spacing:5px;text-transform:uppercase;color:#904d49;margin-top:18px;animation:ptUp .9s .7s both}'+
  '#pt .pt-l{width:150px;height:1px;margin:26px auto 0;background:rgba(93,89,60,.18);overflow:hidden;position:relative}'+
  '#pt .pt-l i{position:absolute;inset:0;background:linear-gradient(90deg,#D29E9E,#78866a);transform:translateX(-100%);animation:ptBar 1.8s ease-in-out forwards}'+
  /* лепестки: падение и покачивание — только transform (без лагов) */
  '#pt .pt-p{position:absolute;top:0;z-index:1;pointer-events:none;will-change:transform;animation:ptFall linear forwards}'+
  '#pt .pt-p i{display:block;border-radius:150% 0 150% 0;opacity:.9;will-change:transform;animation:ptSway ease-in-out infinite alternate;'+
  'box-shadow:inset -3px -3px 6px rgba(144,77,73,.18)}'+
  '@keyframes ptFall{from{transform:translate3d(0,-80px,0)}to{transform:translate3d(0,calc(100vh + 80px),0)}}'+
  '@keyframes ptSway{from{transform:translate3d(-35px,0,0) rotate(0)}to{transform:translate3d(55px,0,0) rotate(var(--r,240deg))}}'+
  '@keyframes ptUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}'+
  '@keyframes ptBar{to{transform:none}}';
  var st=document.createElement('style'); st.textContent=css; document.documentElement.appendChild(st);

  /* ---------- заставка ---------- */
  var ov=document.createElement('div'); ov.id='pt';
  var i0=info();
  var words=i0.t.split(' ').map(function(w,k){return '<span style="animation-delay:'+(.15+k*.11)+'s">'+w+'</span>'}).join(' ');
  ov.innerHTML='<div class="pt-box"><div class="pt-t'+(i0.ph?' ph':'')+'">'+words+'</div><div class="pt-s">'+i0.s+'</div><div class="pt-l"><i></i></div></div>';
  document.documentElement.appendChild(ov);

  if(!reduce){
    var cols=['#f3c4c4','#eaa5a9','#f7dcd8','#d29e9e','#fbe9e3','#c9d6b3'], frag=document.createDocumentFragment();
    for(var k=0;k<30;k++){
      var p=document.createElement('span'),q=document.createElement('i'),s=14+Math.random()*24;
      p.className='pt-p';
      p.style.cssText='left:'+Math.random()*100+'%;animation-duration:'+(3+Math.random()*2.5)+'s;animation-delay:'+(-Math.random()*1.5)+'s';
      q.style.cssText='width:'+s+'px;height:'+s*1.15+'px;background:linear-gradient(135deg,'+cols[k%cols.length]+',#fff6);'+
        'animation-duration:'+(1.6+Math.random()*2)+'s;--r:'+(120+Math.random()*300)+'deg';
      p.appendChild(q); frag.appendChild(p);
    }
    ov.appendChild(frag);
  }

  var cover=document.createElement('div'); cover.id='pt-cover';
  document.documentElement.appendChild(cover);

  /* ---------- скрытие ---------- */
  var hidden=false, t0=Date.now();
  function hide(){ if(hidden) return; hidden=true; ov.classList.add('off'); window.dispatchEvent(new Event('pt:done'));
    setTimeout(function(){ ov.remove(); },1000); }
  function go(){ setTimeout(hide,Math.max(0,2000-(Date.now()-t0))); }
  if(document.readyState==='complete') go(); else addEventListener('load',go);
  setTimeout(hide,5000);
  addEventListener('pageshow',function(e){ if(e.persisted){ hide(); cover.classList.remove('on'); } });

  /* ---------- выход: только мягкое затемнение ---------- */
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    var a=e.target.closest&&e.target.closest('a[href]'); if(!a) return;
    var h=a.getAttribute('href');
    if(!h||h.charAt(0)==='#'||a.target==='_blank'||a.hasAttribute('download')||/^(mailto:|tel:|javascript:)/i.test(h)) return;
    var u; try{u=new URL(a.href,location.href)}catch(_){return}
    if(u.protocol!==location.protocol||(u.origin!==location.origin&&location.protocol!=='file:')) return;
    if(u.pathname===location.pathname&&u.search===location.search) return;
    e.preventDefault(); cover.classList.add('on');
    setTimeout(function(){ location.href=a.href; }, reduce?50:380);
  });
})();

(function(){
const D=window.CINE,$=s=>document.querySelector(s);
const DN=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
const MN=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const byId={};D.movies.forEach(m=>byId[m.id]=m);
const keys=Object.keys(D.days);
const parse=k=>{const[a,b,c]=k.split('/');return new Date(+c,b-1,+a)};
let curDay=keys[0],genre='Todos';
const PM={"407": "5-p-407.png", "463": "6-p-463.png", "464": "7-p-464.png", "489": "8-p-489.png", "491": "9-p-491.png", "492": "10-p-492.png", "493": "11-p-493.png", "503": "12-p-503.png", "504": "13-p-504.png", "505": "14-p-505.png", "506": "15-p-506.png", "507": "16-p-507.png", "508": "17-p-508.png", "509": "18-p-509.png"};
const poster=id=>PM[id];
const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function hero(){
  const m=byId['491']||D.movies[0];
  $('#heroBg').style.backgroundImage='url('+poster(m.id)+')';
  $('#heroPoster').src=poster(m.id);$('#heroPoster').alt='Afiche de '+m.name;
  $('#heroTitle').textContent=m.name;
  $('#heroMeta').innerHTML='<span class="badge">'+esc(m.rating)+'</span><span>'+esc(m.genre)+'</span><span>'+m.dur+' min</span>';
  $('#heroSyn').textContent=m.syn;
  $('#heroInfo').onclick=()=>openFilm(m.id);
}
function days(){
  $('#days').innerHTML=keys.map(k=>{const d=parse(k),n=Object.keys(D.days[k]).length;
    return '<button class="day" role="tab" data-k="'+k+'" aria-selected="'+(k===curDay)+'"><small>'+DN[d.getDay()].slice(0,3)+'</small><b>'+d.getDate()+'</b><em>'+MN[d.getMonth()]+' · '+n+' peli'+(n>1?'s':'')+'</em></button>'}).join('');
  document.querySelectorAll('.day').forEach(b=>b.onclick=()=>{curDay=b.dataset.k;genre='Todos';days();filters();grid()});
}
function filters(){
  const gs=['Todos',...new Set(Object.keys(D.days[curDay]).map(i=>byId[i]&&byId[i].genre).filter(Boolean))];
  $('#filters').innerHTML=gs.length>2?gs.map(g=>'<button class="chip" aria-pressed="'+(g===genre)+'">'+g+'</button>').join(''):'';
  document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{genre=b.textContent;filters();grid()});
}
function grid(){
  const day=D.days[curDay];
  const ids=Object.keys(day).filter(i=>byId[i]&&(genre==='Todos'||byId[i].genre===genre));
  $('#empty').hidden=ids.length>0;
  $('#grid').innerHTML=ids.map(i=>{const m=byId[i];
    return '<article class="film"><img class="poster" src="'+poster(i)+'" alt="Afiche de '+esc(m.name)+'" loading="lazy" data-f="'+i+'"><div><h3 data-f="'+i+'">'+esc(m.name)+'</h3><div class="tags"><span class="badge">'+esc(m.rating)+'</span><span class="badge">'+esc(m.genre)+'</span><span class="badge">'+esc(m.fmt)+'</span></div><div class="dur">'+m.dur+' min</div><div class="times">'+day[i].map(t=>'<button class="time" data-f="'+i+'" data-h="'+t.h+'">'+t.h+(t.sub?'<small>SUB</small>':'')+'</button>').join('')+'</div></div></article>'}).join('');
  document.querySelectorAll('.poster,.film h3').forEach(e=>e.onclick=()=>openFilm(e.dataset.f));
  document.querySelectorAll('.time').forEach(e=>e.onclick=()=>openSeats(e.dataset.f,e.dataset.h));
}
function soon(){
  $('#soon').innerHTML=D.soon.map(s=>'<div class="soon" data-i="'+s[0]+'"><img src="'+poster(s[0])+'" alt="Afiche de '+esc(s[1])+'" loading="lazy"><h4>'+esc(s[1])+'</h4><p>'+(s[2].indexOf('/')>0?'Estreno '+s[2]:s[2])+'</p></div>').join('');
  document.querySelectorAll('.soon').forEach(e=>e.onclick=()=>{const m=byId[e.dataset.i];const s=D.soon.find(x=>x[0]===e.dataset.i);
    open('<div class="m-film"><img src="'+poster(s[0])+'" alt=""><div><h3 id="mTitle">'+esc(s[1])+'</h3><p>'+(s[2].indexOf('/')>0?'Estreno: '+s[2]:'Fecha de estreno por confirmar.')+'</p>'+(m&&m.syn?'<p>'+esc(m.syn)+'</p>':'')+'</div></div>')});
}
const modal=$('#modal');
function open(h){$('#mBody').innerHTML=h;modal.hidden=false;document.body.style.overflow='hidden';$('#mClose').focus()}
function close(){modal.hidden=true;document.body.style.overflow='';$('#mBody').innerHTML=''}
$('#mClose').onclick=close;modal.onclick=e=>{if(e.target===modal)close()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)close()});
function yt(u){const m=/youtu\.be\/([\w-]{11})|v=([\w-]{11})/.exec(u||'');return m?(m[1]||m[2]):null}
function openFilm(id){const m=byId[id],v=yt(m.trailer);
  open('<div class="m-film"><img src="'+poster(id)+'" alt="Afiche de '+esc(m.name)+'"><div><h3 id="mTitle">'+esc(m.name)+'</h3><div class="tags"><span class="badge">'+esc(m.rating)+'</span><span class="badge">'+esc(m.genre)+'</span><span class="badge">'+m.dur+' min</span></div><p>'+esc(m.syn)+'</p><dl><dt>Director</dt><dd>'+esc(m.director||'-')+'</dd><dt>Elenco</dt><dd>'+esc(m.cast||'-')+'</dd><dt>Estreno</dt><dd>'+esc(m.release)+'</dd></dl></div></div>'+(v?'<div class="trailer"><iframe title="Tráiler" loading="lazy" src="https://www.youtube-nocookie.com/embed/'+v+'" allow="encrypted-media;picture-in-picture" allowfullscreen></iframe></div>':''));
}
// Demo seat map (ocupación simulada)
function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
function openSeats(id,h){
  const m=byId[id],R='ABCDEFGHIJ'.split(''),C=12,r=rng((+id)*97+h.replace(':','')*1),sel=new Set();
  let rows='';R.forEach(l=>{rows+='<div class="srow"><i>'+l+'</i>';for(let c=1;c<=C;c++){const occ=r()<.28;rows+='<button class="seat'+(occ?' occ':'')+'" data-s="'+l+c+'" '+(occ?'disabled':'')+' aria-label="Butaca '+l+c+(occ?' ocupada':'')+'"></button>';if(c===6)rows+='<span style="flex:0 0 10px"></span>'}rows+='</div>'});
  open('<h3 id="mTitle" style="padding-right:44px;font-size:1.4rem">'+esc(m.name)+'</h3><p style="color:var(--mut);margin-bottom:6px">'+DN[parse(curDay).getDay()]+' '+parse(curDay).getDate()+' · '+h+' hs · '+esc(m.fmt)+' · Elegí tus butacas</p><div class="screen"></div><div class="sl">PANTALLA</div><div class="seats">'+rows+'</div><div class="legend"><span><i></i>Libre</span><span><i style="background:var(--red)"></i>Elegida</span><span><i style="background:#171d38"></i>Ocupada</span></div><div class="summary"><div id="sum" style="color:var(--mut)">Ninguna butaca elegida</div><button class="btn primary" id="buy" disabled>Reservar (demo)</button></div>');
  document.querySelectorAll('.seat:not(.occ)').forEach(b=>b.onclick=()=>{const s=b.dataset.s;sel.has(s)?sel.delete(s):sel.add(s);b.classList.toggle('sel');
    $('#sum').innerHTML=sel.size?'<b style="color:#fff">'+sel.size+' butaca'+(sel.size>1?'s':'')+'</b>: '+[...sel].sort().join(', '):'Ninguna butaca elegida';$('#buy').disabled=!sel.size});
  $('#buy').onclick=()=>{$('#mBody').innerHTML='<div class="ok"><h3>¡Reserva simulada!</h3><p>'+esc(m.name)+' · '+h+' hs<br>Butacas: '+[...sel].sort().join(', ')+'</p><p style="color:var(--mut);margin-top:14px;font-size:.9rem">Esto es una demostración. En la versión real se conecta con el sistema de ventas del cine.</p></div>'};
}
// nav
const nav=document.querySelector('.nav'),bg=document.querySelector('.burger'),ln=document.querySelector('.links');
bg.onclick=()=>{const o=ln.classList.toggle('open');nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o)};
ln.querySelectorAll('a').forEach(a=>a.onclick=()=>{ln.classList.remove('open');nav.classList.remove('open')});
$('#cform').onsubmit=e=>{e.preventDefault();const f=e.target;$('#cnote').textContent=(f.e.validity.valid&&f.m.value.trim())?'Gracias. (Demo: el mensaje no se envía.)':'Completá correo y mensaje.'};
hero();days();filters();grid();soon();
})();

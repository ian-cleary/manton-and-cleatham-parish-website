
const SEASONS={spring:"Spring. Lambing and drilling, with longer evenings. Watch for slow farm traffic.",summer:"Summer. Haymaking and harvest. Tractors and combines may be on the lanes late into the evening.",autumn:"Autumn. Harvest ends and fields are drilled for next year. Expect mud on the roads after rain.",winter:"Winter. Short days and bare hedges. Watch for frost and mud on the lanes."};
const biggerBtn=document.getElementById('bigger');
function setBigger(on){document.documentElement.classList.toggle('bigger',on);biggerBtn.setAttribute('aria-pressed',on);biggerBtn.textContent=on?'Make text normal size':'Make text bigger';try{localStorage.setItem('parish-bigger-text-v3',on?'1':'0');}catch(e){}}
try{if(localStorage.getItem('parish-bigger-text-v3')==='1')setBigger(true);}catch(e){}
biggerBtn.onclick=()=>setBigger(!document.documentElement.classList.contains('bigger'));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const n=Number(v);return Number.isFinite(n)?n:0};
const safeUrl=u=>{try{const x=new URL(String(u));return x.protocol==='https:'?x.href:null}catch(e){return null}};
const fmtDate=iso=>new Date(iso+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const todayIso=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Europe/London'});
const isArchived=it=>!!it.archived||(!!it.deadline&&it.deadline<todayIso());
function itemCard(it){
  const date=it.deadline?`<p><strong>${isArchived(it)?'Deadline was':'Date'}: ${fmtDate(it.deadline)}</strong></p>`:'';
  const link=(name,url)=>{const u=safeUrl(url);return u?`<a href="${esc(u)}" rel="noopener noreferrer">${esc(name)}</a>`:esc(name)};
  const src=Array.isArray(it.sources)&&it.sources.length?`Sources: ${it.sources.map(x=>link(x.name,x.url)).join(', ')}`:`Source: ${link(it.sourceName,it.sourceUrl)}`;
  return `<article class="card" id="item-${esc(it.id)}">${isArchived(it)?'<span class="pill archived">Archived</span> ':''}<span class="pill">${esc(it.statusLabel)}</span><h3>${esc(it.title)}</h3>${date}<p>${esc(it.summary)}</p><p>${esc(it.detail)}</p><p class="source">${src} · checked ${esc(it.checkedAt)}</p></article>`;
}
fetch('data.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{
  const _b=document.getElementById('banner');
  if(_b){const _bn=/^banner-[a-z-]+\.webp$/.test(data.banner||'')?data.banner:'banner-winter.webp';if(_bn.includes('christmas-eve'))_b.style.objectPosition='center 28%';_b.onerror=()=>{_b.onerror=null;_b.src='banner-winter.webp?v=20261221x';};_b.src=_bn+'?v=20261221x';}
  const _s=document.getElementById('seasonline');if(_s)_s.textContent=SEASONS[data.season]||SEASONS.winter;
  const _d=document.getElementById('dateline');if(_d)_d.textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const w=data.weather;const weatherEl=document.getElementById('weather');
  if(w&&weatherEl){
    const today=w.days[0];
    const rain=today.rainMm>0?`, about ${num(today.rainMm)} mm of rain still to come`:(today.rainChance>=60?', rain likely':', little or no rain');
    const updated=new Date(w.asOf).toLocaleString('en-GB',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Europe/London'});
    const dayLabel=(d,i)=>i===0?'Today':new Date(d.date+'T12:00:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
    const rainText=d=>d.rainMm>0?`Rain ${num(d.rainMm)} mm`:(d.rainChance>=30?`Rain chance ${num(d.rainChance)}%`:'Mostly dry');
    weatherEl.innerHTML=`
      <div class="weather-head"><h3>Manton weather</h3><p class="weather-updated">${esc(w.source)} forecast, updated ${updated}</p></div>
      <div class="weather-now"><span class="temp">${num(w.currentTemp)}°C</span>
        <div><p class="weather-summary">${esc(w.currentSummary)}</p>
        <p class="weather-sub">Today ${num(today.minTemp)}°C to ${num(today.maxTemp)}°C${rain}.</p></div></div>
      <div class="statgrid">
        <div class="stat"><span class="k">Wind now</span><span class="v">${num(w.currentWindMph)} mph ${esc(w.currentWindDirection)}</span></div>
        <div class="stat"><span class="k">Sunrise</span><span class="v">${esc(w.sunrise)}</span></div>
        <div class="stat"><span class="k">Sunset</span><span class="v">${esc(w.sunset)}</span></div>
        <div class="stat"><span class="k">Daylight</span><span class="v">${esc(w.daylight.replace(' of daylight',''))}</span></div>
      </div>
      ${w.farmingNotes.length?`<div class="outdoors"><h4>Outdoors today</h4><ul>${w.farmingNotes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div>`:''}
      <div class="forecast"><h4>The next few days</h4>
      ${w.days.map((d,i)=>`<div class="frow${i===0?' today-row':''}"><span class="fday">${dayLabel(d,i)}</span><span class="fsummary">${esc(d.summary)}${d.minTemp<=0?', frost':''}</span><span class="frain">${rainText(d)} · wind ${num(d.maxWindMph)} mph</span><span class="ftemp"><span class="lo">${num(d.minTemp)}°</span> to ${num(d.maxTemp)}°</span></div>`).join('')}
      </div>`;
  } else if(weatherEl) {
    weatherEl.innerHTML='<p>No forecast is available just now.</p>';
  }
  const news=data.items.filter(i=>i.category==='news');
  const current=news.filter(i=>!isArchived(i)), archive=news.filter(i=>isArchived(i));
  const list=document.getElementById('news-list'); if(list){
  const tabA=document.getElementById('tab-archive');
  if(archive.length) tabA.textContent=`Archive (${archive.length})`;
  function show(which){
    document.getElementById('tab-current').setAttribute('aria-selected',which==='current');document.getElementById('tab-current').tabIndex=which==='current'?0:-1;tabA.tabIndex=which==='archive'?0:-1;
    tabA.setAttribute('aria-selected',which==='archive');
    if(which==='current') list.innerHTML=current.length?current.map(itemCard).join(''):'<p>No current news items just now. Older items are in the archive.</p>';
    else list.innerHTML='<p>News moves here once its deadline has passed, or a month after it was checked if it has no deadline.</p>'+(archive.length?archive.map(itemCard).join(''):'<p>Nothing in the archive yet.</p>');
  }
  ['tab-current','tab-archive'].forEach(id=>{const b=document.getElementById(id);b.setAttribute('aria-controls','news-list');b.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const next=id==='tab-current'?'archive':'current';show(next);document.getElementById('tab-'+next).focus();}};});list.setAttribute('role','tabpanel');document.getElementById('tab-current').onclick=()=>show('current');
  tabA.onclick=()=>show('archive');
  show('current');}
  const planning=data.items.filter(i=>i.category==='planning');
  const _pl=document.getElementById('planning-list');if(_pl)_pl.innerHTML=planning.length?planning.map(itemCard).join(''):'<p>No planning items at the moment.</p>';
  const transport=data.items.filter(i=>i.category==='transport'&&!isArchived(i));
  const _tl=document.getElementById('transport-list');if(_tl)_tl.innerHTML=transport.length?transport.map(itemCard).join(''):'<p>No closures affecting the parish are listed just now.</p>';
  const upcoming=current.filter(i=>i.deadline&&i.deadline>=new Date().toISOString().slice(0,10)).sort((a,b)=>a.deadline.localeCompare(b.deadline))[0];
  if(upcoming){
    const nd=document.getElementById('nextdeadline');if(nd){nd.hidden=false;
    nd.innerHTML=`<span class="pill">Next deadline</span><p><strong>${fmtDate(upcoming.deadline)}: ${esc(upcoming.title)}</strong></p><p><a href="news.html">Read it under News and deadlines</a></p>`;}}
const hl=document.getElementById('headlines');
  if(hl){const top=current.slice(0,3);hl.innerHTML=top.length?top.map(i=>`<li><a href="news.html">${esc(i.title)}</a></li>`).join(''):'<li>No current news just now.</li>';}

  const bins=data.bins;
  if(bins){
    const todayIso=new Date().toLocaleDateString('en-CA',{timeZone:'Europe/London'});
    const upcoming=bins.collections.filter(c=>c.date>=todayIso);
    const nb=document.getElementById('nextbin');
    if(nb&&upcoming.length){nb.hidden=false;const c=upcoming[0];
      nb.innerHTML=`<span class="pill">Bins</span><p><strong>${esc(c.label)}: ${fmtDate(c.date)}</strong></p><p>${esc(c.bins)}. Out by 7am. Rounds differ by address.</p><p><a href="useful-numbers.html#bins">Bin collections and check your address</a></p>`;}
    const bl=document.getElementById('bin-list');
    if(bl){bl.innerHTML='<div class="tablewrap"><table class="rowtable"><thead><tr><th scope="col">Round</th><th scope="col">Date</th><th scope="col">Bins</th></tr></thead><tbody>'+
      upcoming.map(c=>`<tr><td>${esc(c.label)}</td><td>${fmtDate(c.date)}</td><td>${esc(c.bins)}</td></tr>`).join('')+'</tbody></table></div>';}
  }
}).catch(()=>{const _w=document.getElementById('weather');if(_w)_w.innerHTML='<p>Sorry, this page could not load. Check your connection and try again.</p>';});


const SEASONS={spring:"Spring. Lambing and drilling, with longer evenings. Watch for slow farm traffic.",summer:"Summer. Haymaking and harvest. Tractors and combines may be on the lanes late into the evening.",autumn:"Autumn. Harvest ends and fields are drilled for next year. Expect mud on the roads after rain.",winter:"Winter. Short days and bare hedges. Watch for frost and mud on the lanes."};
const biggerBtn=document.getElementById('bigger');
function setBigger(on){document.documentElement.classList.toggle('bigger',on);biggerBtn.setAttribute('aria-pressed',on);biggerBtn.textContent=on?'Make text normal size':'Make text bigger';try{localStorage.setItem('parish-bigger-text-v2',on?'1':'0');}catch(e){}}
try{if(localStorage.getItem('parish-bigger-text-v2')==='1')setBigger(true);}catch(e){}
biggerBtn.onclick=()=>setBigger(!document.documentElement.classList.contains('bigger'));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmtDate=iso=>new Date(iso+'T12:00:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
function itemCard(it){
  const date=it.deadline?`<p><strong>${it.archived?'Deadline was':'Date'}: ${fmtDate(it.deadline)}</strong></p>`:'';
  const src=it.sourceUrl?`<a href="${esc(it.sourceUrl)}">${esc(it.sourceName)}</a>`:esc(it.sourceName);
  return `<article class="card">${it.archived?'<span class="pill archived">Archived</span> ':''}<span class="pill">${esc(it.statusLabel)}</span><h3>${esc(it.title)}</h3>${date}<p>${esc(it.summary)}</p><p>${esc(it.detail)}</p><p class="source">Source: ${src} · checked ${esc(it.checkedAt)}</p></article>`;
}
fetch('data.json',{cache:'no-cache'}).then(r=>r.json()).then(data=>{
  const _b=document.getElementById('banner');if(_b)_b.src=data.banner||'banner-winter.webp';
  const _s=document.getElementById('seasonline');if(_s)_s.textContent=SEASONS[data.season]||SEASONS.winter;
  const _d=document.getElementById('dateline');if(_d)_d.textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const w=data.weather;const weatherEl=document.getElementById('weather');
  if(w&&weatherEl){
    const today=w.days[0];
    const rain=today.rainMm>0?`, about ${today.rainMm} mm of rain still to come`:(today.rainChance>=60?', rain likely':', little or no rain');
    const updated=new Date(w.asOf).toLocaleString('en-GB',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Europe/London'});
    weatherEl.innerHTML=`
      <p class="weather-now">Manton weather now</p>
      <p><span class="temp">${w.currentTemp}°C</span> ${esc(w.currentSummary)}</p>
      <p>Today: ${today.minTemp}°C to ${today.maxTemp}°C${rain}.</p>
      <p>Wind ${w.currentWindMph} mph from the ${esc(w.currentWindDirection)}.</p>
      <p>Sunrise ${w.sunrise} · Sunset ${w.sunset}<br>${esc(w.daylight)}</p>
      <h3>Outdoors today</h3><ul>${w.farmingNotes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>
      <h3>The next few days</h3><div class="days${weatherEl.dataset.compact?' compact':''}">${w.days.map((d,i)=>`<div class="day"><h4>${i===0?'Today':esc(d.label)}</h4><p>${esc(d.summary)}<br>${d.minTemp}°C to ${d.maxTemp}°C<br>${d.rainMm>0?`Rain about ${d.rainMm} mm`:(d.rainChance>=30?`Chance of rain ${d.rainChance}%`:'Mostly dry')}<br>Wind up to ${d.maxWindMph} mph${d.minTemp<=0?'<br>Frost expected':''}</p></div>`).join('')}</div>
      <p class="source">${esc(w.source)} forecast, updated ${updated}.</p>`;
  } else if(weatherEl) {
    weatherEl.innerHTML='<p>No forecast is available just now.</p>';
  }
  const news=data.items.filter(i=>i.category==='news');
  const current=news.filter(i=>!i.archived), archive=news.filter(i=>i.archived);
  const list=document.getElementById('news-list'); if(list){
  const tabA=document.getElementById('tab-archive');
  if(archive.length) tabA.textContent=`Archive (${archive.length})`;
  function show(which){
    document.getElementById('tab-current').setAttribute('aria-selected',which==='current');
    tabA.setAttribute('aria-selected',which==='archive');
    if(which==='current') list.innerHTML=current.length?current.map(itemCard).join(''):'<p>No current news items just now. Older items are in the archive.</p>';
    else list.innerHTML='<p>News moves here once its deadline has passed, or a month after it was checked if it has no deadline.</p>'+(archive.length?archive.map(itemCard).join(''):'<p>Nothing in the archive yet.</p>');
  }
  document.getElementById('tab-current').onclick=()=>show('current');
  tabA.onclick=()=>show('archive');
  show('current');}
  const planning=data.items.filter(i=>i.category==='planning');
  const _pl=document.getElementById('planning-list');if(_pl)_pl.innerHTML=planning.length?planning.map(itemCard).join(''):'<p>No planning items at the moment.</p>';
  const transport=data.items.filter(i=>i.category==='transport'&&!i.archived);
  const _tl=document.getElementById('transport-list');if(_tl)_tl.innerHTML=transport.length?transport.map(itemCard).join(''):'<p>No closures affecting the parish are listed just now.</p>';
  const upcoming=current.filter(i=>i.deadline&&i.deadline>=new Date().toISOString().slice(0,10)).sort((a,b)=>a.deadline.localeCompare(b.deadline))[0];
  if(upcoming){
    const nd=document.getElementById('nextdeadline');if(nd){nd.hidden=false;
    nd.innerHTML=`<span class="pill">Next deadline</span><p><strong>${fmtDate(upcoming.deadline)}: ${esc(upcoming.title)}</strong></p><p><a href="news.html">Read it under News and deadlines</a></p>`;}}
const hl=document.getElementById('headlines');
  if(hl){const top=current.slice(0,3);hl.innerHTML=top.length?top.map(i=>`<li><a href="news.html">${esc(i.title)}</a></li>`).join(''):'<li>No current news just now.</li>';}
}).catch(()=>{const _w=document.getElementById('weather');if(_w)_w.innerHTML='<p>Sorry, this page could not load. Check your connection and try again.</p>';});

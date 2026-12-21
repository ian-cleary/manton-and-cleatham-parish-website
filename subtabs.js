(function(){
  var tabs=[].slice.call(document.querySelectorAll('[data-subtab]'));
  if(!tabs.length)return;
  function show(name,push){
    tabs.forEach(function(t){t.setAttribute('aria-selected',t.dataset.subtab===name?'true':'false');});
    document.querySelectorAll('[data-subpanel]').forEach(function(p){p.hidden=p.dataset.subpanel!==name;});
    if(name==='walks'){[80,300,800].forEach(function(ms){setTimeout(function(){if(window.__walksFit)window.__walksFit();},ms);});}
    if(name==='footpaths'){[80,300,800].forEach(function(ms){setTimeout(function(){if(window.__rowmapFit)window.__rowmapFit();else if(window.__rowmap)window.__rowmap.invalidateSize();},ms);});}
    if(push&&history.replaceState)history.replaceState(null,'','#'+name);
  }
  tabs.forEach(function(t){t.onclick=function(){show(t.dataset.subtab,true);};});
  var h=(location.hash||'').slice(1);
  var names=tabs.map(function(t){return t.dataset.subtab;});
  show(names.indexOf(h)>=0?h:names[0],false);
})();

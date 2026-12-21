(function(){
  var tabs=[].slice.call(document.querySelectorAll('[data-subtab]'));
  if(!tabs.length)return;
  function show(name,push){
    tabs.forEach(function(t){t.setAttribute('aria-selected',t.dataset.subtab===name?'true':'false');});
    document.querySelectorAll('[data-subpanel]').forEach(function(p){p.hidden=p.dataset.subpanel!==name;});
    if(name==='footpaths'&&window.__rowmap){setTimeout(function(){window.__rowmap.invalidateSize();},80);}
    if(push&&history.replaceState)history.replaceState(null,'','#'+name);
  }
  tabs.forEach(function(t){t.onclick=function(){show(t.dataset.subtab,true);};});
  var h=(location.hash||'').slice(1);
  var names=tabs.map(function(t){return t.dataset.subtab;});
  show(names.indexOf(h)>=0?h:names[0],false);
})();

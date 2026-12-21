(function(){
  var tabs=[].slice.call(document.querySelectorAll('[data-subtab]'));
  if(!tabs.length)return;
  var panels=[].slice.call(document.querySelectorAll('[data-subpanel]'));
  tabs.forEach(function(t){
    var name=t.dataset.subtab;
    if(!t.id)t.id='subtab-'+name;
    var panel=panels.filter(function(p){return p.dataset.subpanel===name;})[0];
    if(panel){
      if(!panel.id)panel.id='subpanel-'+name;
      t.setAttribute('aria-controls',panel.id);
      panel.setAttribute('role','tabpanel');
      panel.setAttribute('aria-labelledby',t.id);
    }
  });
  function show(name,push,focus){
    tabs.forEach(function(t){
      var on=t.dataset.subtab===name;
      t.setAttribute('aria-selected',on?'true':'false');
      t.tabIndex=on?0:-1;
      if(on&&focus)t.focus();
    });
    panels.forEach(function(p){p.hidden=p.dataset.subpanel!==name;});
    if(name==='walks'){[80,300,800].forEach(function(ms){setTimeout(function(){if(window.__walksFit)window.__walksFit();},ms);});}
    if(name==='footpaths'){[80,300,800].forEach(function(ms){setTimeout(function(){if(window.__rowmapFit)window.__rowmapFit();else if(window.__rowmap)window.__rowmap.invalidateSize();},ms);});}
    if(push&&history.replaceState)history.replaceState(null,'','#'+name);
  }
  tabs.forEach(function(t,i){
    t.onclick=function(){show(t.dataset.subtab,true,false);};
    t.onkeydown=function(e){
      var j=null;
      if(e.key==='ArrowRight')j=(i+1)%tabs.length;
      else if(e.key==='ArrowLeft')j=(i-1+tabs.length)%tabs.length;
      else if(e.key==='Home')j=0;
      else if(e.key==='End')j=tabs.length-1;
      if(j!==null){e.preventDefault();show(tabs[j].dataset.subtab,true,true);}
    };
  });
  var h=(location.hash||'').slice(1);
  var names=tabs.map(function(t){return t.dataset.subtab;});
  show(names.indexOf(h)>=0?h:names[0],false,false);
})();

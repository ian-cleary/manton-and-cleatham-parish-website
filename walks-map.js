(function(){
  if(typeof L==='undefined')return;
  document.querySelectorAll('.walkmap').forEach(function(el){
    var map=L.map(el,{scrollWheelZoom:true,touchZoom:true});
    map.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'}).addTo(map);
    L.control.scale({imperial:true,metric:true,position:'bottomleft'}).addTo(map);
    fetch(el.dataset.walk).then(function(r){return r.json();}).then(function(g){
      L.geoJSON(g,{style:{color:'#ffffff',weight:8,opacity:.9,lineCap:'round'}}).addTo(map);
      var line=L.geoJSON(g,{style:{color:'#8c4a38',weight:4.5,lineCap:'round'}}).addTo(map);
      var pts=g.features[0].geometry.coordinates;
      L.circleMarker([pts[0][1],pts[0][0]],{radius:7,color:'#333f2b',weight:2,fillColor:'#a98a56',fillOpacity:1}).addTo(map).bindPopup('Start and finish');
      map.fitBounds(line.getBounds(),{padding:[24,24]});
    }).catch(function(){el.innerHTML='<p class="map-fallback-note">The map could not load. The GPX download below still works.</p>';});
  });
})();

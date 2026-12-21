(function () {
  var el = document.getElementById('rowmap');
  if (!el || typeof L === 'undefined') return;
  var styles = {
    'Footpath': { color: '#1f6937', dashArray: '8 7' },
    'Bridleway': { color: '#a63022', dashArray: '14 8' },
    'Restricted byway': { color: '#b87912', dashArray: '14 8' }
  };
  var map = L.map(el, { scrollWheelZoom: true, touchZoom: true, doubleClickZoom: true, attributionControl: true });
  map.attributionControl.setPrefix(false); window.__rowmap=map;
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'
  }).addTo(map);
  L.control.scale({ imperial: true, metric: true, position: 'bottomleft' }).addTo(map);

  var Fullscreen = L.Control.extend({
    options: { position: 'topright' },
    onAdd: function () {
      var b = L.DomUtil.create('button', 'rowmap-fullscreen');
      b.type = 'button'; b.textContent = '⛶'; b.title = 'Full screen map'; b.setAttribute('aria-label', 'Full screen map');
      L.DomEvent.disableClickPropagation(b);
      L.DomEvent.on(b, 'click', function () {
        var wrap = el.parentElement;
        if (document.fullscreenElement) { document.exitFullscreen(); }
        else if (wrap.requestFullscreen) { wrap.requestFullscreen(); }
      });
      return b;
    }
  });
  map.addControl(new Fullscreen());
  document.addEventListener('fullscreenchange', function () { setTimeout(function () { map.invalidateSize(); }, 150); });

  var Legend = L.Control.extend({
    options: { position: 'bottomright' },
    onAdd: function () {
      var d = L.DomUtil.create('div', 'rowmap-legend');
      d.innerHTML = '<strong>Public rights of way</strong>' +
        '<span><i class="foot"></i>Footpath</span>' +
        '<span><i class="bridle"></i>Bridleway</span>' +
        '<span><i class="restricted"></i>Restricted byway</span>' +
        '<span><i class="boundary"></i>Parish boundary</span>';
      return d;
    }
  });
  map.addControl(new Legend());

  function midpoint(coords) {
    var best = null, bestLen = -1;
    for (var i = 0; i < coords.length - 1; i++) {
      var dx = coords[i+1][0] - coords[i][0], dy = coords[i+1][1] - coords[i][1];
      var len = dx*dx + dy*dy;
      if (len > bestLen) { bestLen = len; best = [(coords[i][1]+coords[i+1][1])/2, (coords[i][0]+coords[i+1][0])/2]; }
    }
    return best;
  }

  Promise.all([
    fetch('parish-boundary.geojson').then(function (r) { return r.json(); }),
    fetch('rights-of-way.geojson').then(function (r) { return r.json(); })
  ]).then(function (data) {
    var boundary = L.geoJSON(data[0], {
      style: { color: '#26365c', weight: 3, dashArray: '10 7', fillColor: '#b99745', fillOpacity: 0.05 }
    }).addTo(map);
    boundary.bindPopup('<strong>Manton parish boundary</strong><br>Office for National Statistics open data');
    // white casing under coloured routes
    L.geoJSON(data[1], { style: { color: '#ffffff', weight: 8, opacity: 0.9, lineCap: 'round' } }).addTo(map);
    var routes = L.geoJSON(data[1], {
      style: function (f) {
        var s = styles[f.properties.status] || styles.Footpath;
        return { color: s.color, weight: 4.5, dashArray: s.dashArray, lineCap: 'round' };
      },
      onEachFeature: function (f, layer) {
        var p = f.properties;
        var miles = Number(p.length_miles);
        var title = p.status + (p.number ? ' ' + p.number : ' (unnumbered)');
        layer.bindPopup('<strong>' + title + '</strong><br>Length in parish data: ' +
          miles.toFixed(2) + ' miles (' + (miles * 1.60934).toFixed(2) + ' km)');
        layer.on('mouseover', function () { layer.setStyle({ weight: 7 }); });
        layer.on('mouseout', function () { routes.resetStyle(layer); });
        if (p.number) {
          var at = midpoint(f.geometry.coordinates);
          L.marker(at, {
            interactive: false,
            icon: L.divIcon({ className: 'route-label-wrap', html: '<span class="route-label">' + p.number + '</span>', iconSize: null })
          }).addTo(map);
        }
      }
    }).addTo(map);
    map.fitBounds(boundary.getBounds(), { padding: [18, 18] });
  }).catch(function () {
    el.innerHTML = '<p class="map-fallback-note">The interactive map could not load. Use the static map below.</p>';
  });
})();

(function () {
  var el = document.getElementById('rowmap');
  if (!el || typeof L === 'undefined') return;
  var styles = {
    'Footpath': { color: '#1f6937', dashArray: '8 7' },
    'Bridleway': { color: '#a63022', dashArray: '14 8' },
    'Restricted byway': { color: '#b87912', dashArray: '14 8' }
  };
  var map = L.map(el, { scrollWheelZoom: true, touchZoom: true, doubleClickZoom: true, attributionControl: true, minZoom: 11, maxZoom: 18 });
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

  var data=[{"type": "FeatureCollection", "features": [{"type": "Feature", "geometry": {"type": "Polygon", "coordinates": [[[-0.576503037947976, 53.5380968578462], [-0.578280584317561, 53.5256205013186], [-0.579451857005589, 53.5245170424192], [-0.579938075142147, 53.5195437621601], [-0.580231162358393, 53.5182105196889], [-0.57985759217731, 53.5140100861763], [-0.581552890452558, 53.511341537787], [-0.582818798370661, 53.5076585102361], [-0.581955871878479, 53.5023860424746], [-0.582730889876974, 53.4993092619531], [-0.583793641753946, 53.4982251421235], [-0.58354433692733, 53.4950310729804], [-0.594256568655254, 53.4942514196134], [-0.602361525333778, 53.4926161073111], [-0.602871340014212, 53.4930660899616], [-0.611901232211785, 53.4920288357835], [-0.615581109979514, 53.4912768345758], [-0.625442754298569, 53.488459303287], [-0.628160302356762, 53.4881291627438], [-0.628451303357817, 53.4887815067722], [-0.628643548307597, 53.4907657775359], [-0.628013223528193, 53.4917086906868], [-0.625710702188055, 53.4960707160049], [-0.625771250189027, 53.4986728204965], [-0.628193216650824, 53.5068231529788], [-0.624491104429227, 53.5128392139564], [-0.620536973954011, 53.5225881827753], [-0.609189492201774, 53.5234482091906], [-0.607398318076872, 53.5338141737683], [-0.605985019479704, 53.5356836051793], [-0.60380955674637, 53.5356276720775], [-0.600950681837363, 53.536025700913], [-0.599658352302461, 53.5419442415835], [-0.59248395335727, 53.5404424955065], [-0.591577906604344, 53.5383238743383], [-0.592964964880658, 53.5356767041926], [-0.591586868114121, 53.5352793664683], [-0.587517335581242, 53.5370957012147], [-0.587482564894886, 53.5373703658836], [-0.589214898099942, 53.5378689847576], [-0.588948346051344, 53.5388060939844], [-0.576503037947976, 53.5380968578462]]]}, "properties": {"PARNCP24CD": "E04000568", "PARNCP24NM": "Manton"}}], "attribution": "Parish boundary: Office for National Statistics, Parishes and Non Civil Parished Areas (December 2024) Boundaries EW BGC, Open Government Licence v3.0. Contains OS data \u00a9 Crown copyright and database right 2024."},{"type": "FeatureCollection", "attribution": "North Lincolnshire Council public rights of way data, Open Government Licence v3.0. Contains OS data \u00a9 Crown copyright and database right 2026. Data provided by www.rowmaps.com \u00a9 www.rowmaps.com copyright and database right 2026. The Definitive Map is authoritative; this is for information only. Data date 30 April 2026.", "features": [{"type": "Feature", "properties": {"name": "NI|MANT|1", "status": "Restricted byway", "number": "1", "length_miles": 0.109}, "geometry": {"type": "LineString", "coordinates": [[-0.5905, 53.51263], [-0.5906, 53.51264], [-0.59096, 53.51269], [-0.59121, 53.51274], [-0.59143, 53.51278], [-0.59174, 53.51286], [-0.59206, 53.51321], [-0.5927, 53.51333]]}}, {"type": "Feature", "properties": {"name": "NI|MANT|305", "status": "Bridleway", "number": "305", "length_miles": 1.338}, "geometry": {"type": "LineString", "coordinates": [[-0.62772, 53.50747], [-0.62746, 53.50749], [-0.62694, 53.50757], [-0.62641, 53.50766], [-0.62607, 53.5077], [-0.62588, 53.50772], [-0.62556, 53.50778], [-0.62526, 53.50781], [-0.62485, 53.50789], [-0.62421, 53.50801], [-0.62343, 53.50815], [-0.62305, 53.50822], [-0.6228, 53.50826], [-0.62252, 53.50829], [-0.62225, 53.50833], [-0.62067, 53.50856], [-0.61954, 53.50874], [-0.61691, 53.50915], [-0.61455, 53.50951], [-0.61403, 53.50959], [-0.61377, 53.50963], [-0.61294, 53.50976], [-0.61222, 53.50989], [-0.61173, 53.50996], [-0.61076, 53.51011], [-0.61014, 53.51021], [-0.6095, 53.51031], [-0.60903, 53.51038], [-0.60887, 53.5104], [-0.60867, 53.51043], [-0.60839, 53.51047], [-0.6078, 53.51052], [-0.60671, 53.51062], [-0.60562, 53.51071], [-0.60502, 53.51076], [-0.60272, 53.51094], [-0.60262, 53.51095], [-0.59908, 53.51108], [-0.59802, 53.51113], [-0.59593, 53.51118]]}}, {"type": "Feature", "properties": {"name": "NI|MANT|241", "status": "Bridleway", "number": "241", "length_miles": 1.108}, "geometry": {"type": "LineString", "coordinates": [[-0.59386, 53.51366], [-0.59382, 53.5137], [-0.59362, 53.51393], [-0.59343, 53.51454], [-0.59309, 53.51489], [-0.59308, 53.51491], [-0.59307, 53.51496], [-0.5931, 53.51512], [-0.59313, 53.51525], [-0.59317, 53.5154], [-0.59317, 53.51573], [-0.59315, 53.5161], [-0.59311, 53.51666], [-0.59306, 53.51734], [-0.59304, 53.51755], [-0.59305, 53.51785], [-0.59302, 53.51839], [-0.59291, 53.52005], [-0.59279, 53.52142], [-0.59265, 53.52308], [-0.59263, 53.5232], [-0.59262, 53.5233], [-0.59257, 53.52338], [-0.5925, 53.52345], [-0.59241, 53.52351], [-0.59234, 53.52358], [-0.59231, 53.52367], [-0.5923, 53.5238], [-0.59232, 53.52397], [-0.59238, 53.52417], [-0.59251, 53.52466], [-0.59263, 53.52511], [-0.59266, 53.52529], [-0.59263, 53.52559], [-0.59259, 53.52591], [-0.59244, 53.52671], [-0.59239, 53.52715], [-0.59242, 53.52776], [-0.59246, 53.52849], [-0.59253, 53.52944]]}}, {"type": "Feature", "properties": {"name": "NI|MANT|210", "status": "Footpath", "number": "210", "length_miles": 1.13}, "geometry": {"type": "LineString", "coordinates": [[-0.60918, 53.52356], [-0.60895, 53.5235], [-0.60861, 53.52341], [-0.60849, 53.52337], [-0.60838, 53.52334], [-0.60303, 53.5226], [-0.60407, 53.52026], [-0.60394, 53.52013], [-0.60481, 53.518], [-0.60484, 53.51795], [-0.60495, 53.51787], [-0.60493, 53.51781], [-0.60484, 53.51778], [-0.60211, 53.51702], [-0.59897, 53.51616], [-0.59845, 53.51606], [-0.59733, 53.51576], [-0.59566, 53.51528], [-0.59513, 53.51508], [-0.59456, 53.51489], [-0.59343, 53.51454]]}}, {"type": "Feature", "properties": {"name": "NI|MANT|249", "status": "Footpath", "number": "249", "length_miles": 0.472}, "geometry": {"type": "LineString", "coordinates": [[-0.60385, 53.52014], [-0.60285, 53.51993], [-0.60167, 53.51968], [-0.60024, 53.51939], [-0.5966, 53.51863], [-0.5935, 53.51797], [-0.59305, 53.51785]]}}, {"type": "Feature", "properties": {"name": "NI|MANT|244", "status": "Footpath", "number": "244", "length_miles": 0.57}, "geometry": {"type": "LineString", "coordinates": [[-0.60952, 53.50096], [-0.60928, 53.50102], [-0.60917, 53.50101], [-0.60901, 53.50101], [-0.60902, 53.50085], [-0.60898, 53.50078], [-0.60893, 53.50074], [-0.60888, 53.5007], [-0.60857, 53.50053], [-0.60838, 53.50047], [-0.60825, 53.50046], [-0.60804, 53.50044], [-0.60772, 53.50047], [-0.6074, 53.50051], [-0.60713, 53.50055], [-0.60685, 53.50069], [-0.60652, 53.50085], [-0.60638, 53.5009], [-0.60633, 53.50094], [-0.60505, 53.50029], [-0.60495, 53.50024], [-0.60492, 53.50023], [-0.60473, 53.50024], [-0.60262, 53.50017], [-0.6024, 53.50012], [-0.60203, 53.50007], [-0.60148, 53.50006], [-0.6013, 53.50006], [-0.60118, 53.50007], [-0.60111, 53.50007], [-0.60101, 53.50007], [-0.60083, 53.50005], [-0.60066, 53.50004], [-0.60059, 53.50003], [-0.60051, 53.49993], [-0.60047, 53.49986], [-0.60043, 53.49981], [-0.60034, 53.49975], [-0.60028, 53.49971], [-0.60017, 53.49957], [-0.59985, 53.49916], [-0.59977, 53.49868], [-0.59959, 53.49801]]}}, {"type": "Feature", "properties": {"name": "NI|MANT|", "status": "Footpath", "number": "", "length_miles": 0.056}, "geometry": {"type": "LineString", "coordinates": [[-0.59451, 53.51298], [-0.59395, 53.51282], [-0.59324, 53.51271]]}}, {"type": "Feature", "properties": {"name": "NI|MANT|245", "status": "Footpath", "number": "245", "length_miles": 0.13}, "geometry": {"type": "LineString", "coordinates": [[-0.59985, 53.49916], [-0.59937, 53.49915], [-0.59892, 53.49921], [-0.59853, 53.49928], [-0.59678, 53.49953]]}}, {"type": "Feature", "properties": {"name": "NI|MANT|246", "status": "Footpath", "number": "246", "length_miles": 0.167}, "geometry": {"type": "LineString", "coordinates": [[-0.59946, 53.49794], [-0.5995, 53.49783], [-0.59951, 53.49781], [-0.59951, 53.4978], [-0.59952, 53.49779], [-0.59953, 53.49776], [-0.59954, 53.49773], [-0.59988, 53.49676], [-0.60044, 53.49561]]}}, {"type": "Feature", "properties": {"name": "NI|MANT|248", "status": "Footpath", "number": "248", "length_miles": 0.269}, "geometry": {"type": "LineString", "coordinates": [[-0.59545, 53.49801], [-0.59537, 53.49744], [-0.59531, 53.49711], [-0.59527, 53.49704], [-0.5952, 53.49676], [-0.59516, 53.49658], [-0.59515, 53.49639], [-0.59517, 53.49601], [-0.59504, 53.49565], [-0.59446, 53.49418]]}}, {"type": "Feature", "properties": {"name": "NI|MANT|243", "status": "Footpath", "number": "243", "length_miles": 0.714}, "geometry": {"type": "LineString", "coordinates": [[-0.62812, 53.50683], [-0.62802, 53.50669], [-0.62802, 53.50667], [-0.62802, 53.50663], [-0.628, 53.5065], [-0.62793, 53.50622], [-0.62781, 53.50587], [-0.62768, 53.50548], [-0.62752, 53.50509], [-0.62742, 53.50481], [-0.62724, 53.50442], [-0.62718, 53.5042], [-0.62713, 53.50411], [-0.62683, 53.50314], [-0.62645, 53.50163], [-0.6234, 53.50177], [-0.62324, 53.50117], [-0.61913, 53.50151], [-0.619, 53.50156]]}}, {"type": "Feature", "properties": {"name": "NI|MANT|247", "status": "Footpath", "number": "247", "length_miles": 0.526}, "geometry": {"type": "LineString", "coordinates": [[-0.62439, 53.49314], [-0.62418, 53.49316], [-0.62375, 53.49315], [-0.62314, 53.49315], [-0.62006, 53.49368], [-0.61915, 53.49345], [-0.6162, 53.49274], [-0.61519, 53.49252], [-0.61516, 53.49249], [-0.61408, 53.49225], [-0.61262, 53.49196], [-0.6125, 53.49195], [-0.6125, 53.49194], [-0.6125, 53.49191], [-0.61238, 53.49186]]}}]}];
  try {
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
    var bounds=boundary.getBounds();
    window.__rowmapFit=function(){map.invalidateSize();map.fitBounds(bounds,{padding:[42,42],maxZoom:15});};
    window.__rowmapFit();
    setTimeout(window.__rowmapFit,150); setTimeout(window.__rowmapFit,600);
  } catch(e) {
    el.innerHTML = '<p class="map-fallback-note">The interactive map could not load. Use the static map below.</p>';
  }
})();

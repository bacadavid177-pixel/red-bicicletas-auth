// Mapa centrado en Buenos Aires (Obelisco)
var map = L.map('main_map').setView([-34.6037, -58.3816], 15);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// Marcador fijo de referencia
L.marker([-34.6037, -58.3816]).addTo(map)
  .bindPopup('Obelisco de Buenos Aires');

// Marcadores de las bicicletas (los envía el servidor al renderizar la página)
var bicis = JSON.parse(document.getElementById('bicis-data').textContent || '[]');
bicis.forEach(function (bici) {
  L.circleMarker(bici.ubicacion, { radius: 9, color: '#e4572e', fillOpacity: 0.8 })
    .addTo(map)
    .bindPopup('Bicicleta ' + bici.code + ' - ' + bici.color + ' (' + bici.modelo + ')');
});

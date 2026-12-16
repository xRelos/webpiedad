const lat = 37.60156865041941, lng = -0.9858765822089172;
const map = L.map('map', { center: [lat, lng], zoom: 16, scrollWheelZoom: true });
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);
L.marker([lat, lng]).addTo(map).bindPopup(
    '<strong>Cofradía Marraja</strong><br>Agrupación de Portapasos<br>Promesas de la Stma. Virgen de la Piedad<br><br>Calle Mayor, 32 · Cartagena'
).openPopup();
setTimeout(() => map.invalidateSize(), 300);
// Fade-out al hacer clic en enlaces internos
document.querySelectorAll('a[href$=".html"]').forEach(link => {
    link.addEventListener('click', e => {
        // Ignora enlaces con ancla (#) o externos
        if (link.target === '_blank' || link.href.includes('#')) return;
        e.preventDefault();
        document.body.classList.add('page-exit');
        setTimeout(() => { window.location.href = link.href; }, 250);
    });
});
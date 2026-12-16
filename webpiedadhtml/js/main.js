const menuBtn = document.getElementById('menuBtn');
const navLinks = document.getElementById('navLinks');

if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        menuBtn.textContent = open ? 'Cerrar' : 'Menú';
    });

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('open');
            menuBtn.setAttribute('aria-expanded', 'false');
            menuBtn.textContent = 'Menú';
        });
    });
}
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
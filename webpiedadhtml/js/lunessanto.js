const b = document.querySelector('.menu'), l = document.querySelector('.links');
if (b && l) {
    b.addEventListener('click', () => {
        l.style.display = l.style.display === 'flex' ? 'none' : 'flex';
        if (l.style.display === 'flex') {
            l.style.position = 'absolute';
            l.style.top = '104px';
            l.style.left = '0';
            l.style.right = '0';
            l.style.background = '#292929';
            l.style.padding = '28px';
            l.style.flexDirection = 'column';
            l.style.alignItems = 'flex-start';
        }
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
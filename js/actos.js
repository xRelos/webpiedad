function toggleEvent(e, a) {
    e.preventDefault();
    let x = a.closest('.event');
    x.classList.toggle('open');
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
    a.textContent = x.classList.contains('open') ? 'Cerrar −' : 'Descubrir el acto +';
}
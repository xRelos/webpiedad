function openRepo(n, u) {
    document.getElementById('repoName').textContent = n;
    document.getElementById('repoLink').href = u;
    document.getElementById('modal').classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeRepo() {
    document.getElementById('modal').classList.remove('show');
    document.body.style.overflow = '';
}

window.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeRepo();
});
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
// ============================================================
// ESTADO
// ============================================================
let ADMIN_MODE = false;
let NUEVOS = []; // [{anio, nombre, desc}]

// Cargar añadidos previos del localStorage
try { NUEVOS = JSON.parse(localStorage.getItem('sexta_vara_nuevos') || '[]'); } catch(e){ NUEVOS = []; }

// ============================================================
// ABRIR / CERRAR PANEL ADMIN
// ============================================================
function abrirAdmin(){
    ADMIN_MODE = true;
    document.getElementById('admin-panel').classList.add('visible');
    document.body.classList.add('modo-admin');
    actualizarContador();
}
function cerrarAdmin(){
    ADMIN_MODE = false;
    document.getElementById('admin-panel').classList.remove('visible');
    document.body.classList.remove('modo-admin');
}

// Atajo Ctrl+Shift+A / Cmd+Shift+A
document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a'){
        e.preventDefault();
        ADMIN_MODE ? cerrarAdmin() : abrirAdmin();
    }
});

// Triple click sobre el copyright (hotspot secreto)
let clicks = 0, timer = null;
const logo = document.getElementById('logo-secreto');
if (logo){
    logo.addEventListener('click', () => {
        clicks++;
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => { clicks = 0; }, 500);
        if (clicks >= 3){
            clicks = 0;
            ADMIN_MODE ? cerrarAdmin() : abrirAdmin();
        }
    });
}

// #admin en la URL
if (location.hash === '#admin') abrirAdmin();

// ============================================================
// AÑADIR GALARDONADO
// ============================================================
function abrirModalAnadir(){
    document.getElementById('input-anio').value = '';
    document.getElementById('input-nombre').value = '';
    document.getElementById('input-desc').value = '';
    document.getElementById('modal-anadir').classList.add('visible');
    setTimeout(() => document.getElementById('input-anio').focus(), 100);
}
function cerrarModalAnadir(){
    document.getElementById('modal-anadir').classList.remove('visible');
}
function guardarNuevoGalardonado(){
    const anio   = document.getElementById('input-anio').value.trim();
    const nombre = document.getElementById('input-nombre').value.trim();
    const desc   = document.getElementById('input-desc').value.trim();

    if (!anio || !nombre){
        abrirModalMensaje('Faltan datos', 'El año y el nombre son obligatorios.');
        return;
    }

    NUEVOS.push({ anio, nombre, desc });
    guardarLocal();
    renderNuevos();
    actualizarContador();
    cerrarModalAnadir();
}

// ============================================================
// RENDERIZAR AÑADIDOS EN LA LISTA
// ============================================================
function renderNuevos(){
    // Quitar los <li> previos marcados como nuevos
    document.querySelectorAll('#awards-list li.nuevo').forEach(el => el.remove());

    const ul = document.getElementById('awards-list');
    if (!ul) return;

    // Insertar al principio (más recientes primero)
    NUEVOS.slice().reverse().forEach(g => {
        const li = document.createElement('li');
        li.className = 'nuevo';
        li.textContent = g.desc
            ? `${g.anio} - ${g.nombre}, ${g.desc}`
            : `${g.anio} - ${g.nombre}`;
        ul.insertBefore(li, ul.firstChild);
    });

    // Abrir el <details> para que se vean
    const d = document.getElementById('sexta-details');
    if (d) d.open = true;
}

// ============================================================
// CONTADOR
// ============================================================
function actualizarContador(){
    const c = document.getElementById('admin-count');
    if (c) c.textContent = NUEVOS.length;
}

// ============================================================
// PERSISTENCIA
// ============================================================
function guardarLocal(){
    try { localStorage.setItem('sexta_vara_nuevos', JSON.stringify(NUEVOS)); } catch(e){}
}

// ============================================================
// VER LISTA COMPLETA (los del HTML + los añadidos)
// ============================================================
function verListaActual(){
    const li = document.querySelectorAll('#awards-list li');
    const lineas = Array.from(li).map(el => el.textContent.trim());
    abrirModalMensaje(`Lista completa (${lineas.length})`, lineas.join('\n'));
}

// ============================================================
// GENERAR BLOQUE HTML COMPLETO
// ============================================================
function generarBloqueHTML(){
    if (NUEVOS.length === 0 && !confirm('No has añadido galardonados nuevos. ¿Generar el bloque tal cual está?')){
        return;
    }
    const li = document.querySelectorAll('#awards-list li');
    let out = '<ul class="awards" id="awards-list">\n';
    li.forEach(el => {
        out += '  <li>' + el.textContent.trim() + '</li>\n';
    });
    out += '</ul>';
    document.getElementById('modal-html-texto').value = out;
    document.getElementById('modal-html').classList.add('visible');
}
function cerrarModalHTML(){
    document.getElementById('modal-html').classList.remove('visible');
}
async function copiarHTML(){
    const txt = document.getElementById('modal-html-texto');
    txt.select();
    txt.setSelectionRange(0, 99999);
    try {
        await navigator.clipboard.writeText(txt.value);
        const btn = document.getElementById('btn-copiar-html');
        const orig = btn.textContent;
        btn.textContent = '✅ ¡Copiado!';
        setTimeout(() => btn.textContent = orig, 2000);
    } catch(e){
        try { document.execCommand('copy'); abrirModalMensaje('Copiado', 'El bloque HTML se ha copiado.'); }
        catch(err){ abrirModalMensaje('Copia manual', 'Selecciona todo el texto y pulsa Ctrl+C.'); }
    }
}

// ============================================================
// LIMPIAR AÑADIDOS
// ============================================================
function limpiarAnadidos(){
    if (NUEVOS.length === 0){
        abrirModalMensaje('Nada que borrar', 'No has añadido galardonados en esta sesión.');
        return;
    }
    if (!confirm('¿Borrar todos los galardonados añadidos en esta sesión?')) return;
    NUEVOS = [];
    guardarLocal();
    renderNuevos();
    actualizarContador();
}

// ============================================================
// MODAL MENSAJE GENÉRICO
// ============================================================
function abrirModalMensaje(titulo, texto){
    document.getElementById('modal-msg-titulo').textContent = titulo;
    document.getElementById('modal-msg-texto').textContent = texto;
    document.getElementById('modal-mensaje').classList.add('visible');
}
function cerrarModalMensaje(){
    document.getElementById('modal-mensaje').classList.remove('visible');
}

// Cerrar modales al hacer click en el overlay
document.querySelectorAll('.modal-overlay').forEach(ov => {
    ov.addEventListener('click', e => { if (e.target === ov) ov.classList.remove('visible'); });
});
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.visible').forEach(o => o.classList.remove('visible'));
});

// ============================================================
// RENDER INICIAL
// ============================================================
renderNuevos();
actualizarContador();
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
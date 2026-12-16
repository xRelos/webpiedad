// ============================================================
// UTILIDADES
// ============================================================
async function sha256(str) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function slotId(slot) {
    const zona = slot.dataset.zona || '';
    const pos  = slot.dataset.pos || '';

    if (zona === 'Costado Superior') return `C_SUP_${pos}`;
    if (zona === 'Costado Inferior') return `C_INF_${pos}`;
    const mV = zona.match(/^Vara (\d)$/);
    if (mV) return `V${mV[1]}_${pos}`;
    const mL = zona.match(/Línea (\d)/);
    if (mL && zona.startsWith('Cajón')) return `CAJON_L${mL[1]}_${pos}`;

    return zona.replace(/[^A-Za-z0-9]/g, '_') + '_' + pos;
}

// ============================================================
// CARGA DE DATOS DESDE <script id="datos-trono">
// ============================================================
let DATOS = {};
try {
    const raw = document.getElementById('datos-trono').textContent.trim();
    DATOS = JSON.parse(raw);
} catch (e) {
    console.warn('No se pudo leer datos-trono. ¿Está bien el JSON?', e);
    DATOS = {};
}

document.querySelectorAll('.slot').forEach(slot => {
    const id = slotId(slot);
    if (DATOS[id]) slot.dataset.hash = DATOS[id];
});

// ============================================================
// BÚSQUEDA PÚBLICA
// ============================================================
const inputDni    = document.getElementById('dni-input');
const botonBuscar = document.getElementById('buscar-btn');
const mensaje     = document.getElementById('mensaje');

function limpiarResaltados() {
    document.querySelectorAll('.slot.destacado').forEach(el => el.classList.remove('destacado'));
}

function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = 'mt-4 text-center font-body-md text-body-md min-h-[22px] transition-colors';
    if (tipo === 'ok')    mensaje.classList.add('text-secondary', 'font-bold');
    if (tipo === 'error') mensaje.classList.add('text-error');
}

async function buscar() {
    limpiarResaltados();
    const dni = inputDni.value.trim().toUpperCase().replace(/\s/g, '');
    if (!dni) { mostrarMensaje('Por favor, introduce tu DNI.', 'error'); return; }
    try {
        const hash = await sha256(dni);
        const puesto = document.querySelector(`.slot[data-hash="${hash}"]`);
        if (puesto) {
            puesto.classList.add('destacado');
            const zona = puesto.dataset.zona;
            const num  = puesto.dataset.pos;
            mostrarMensaje(`✓ Tu puesto: ${zona} · Nº ${num}`, 'ok');
            puesto.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
        } else {
            mostrarMensaje('No se ha encontrado ningún puesto con ese DNI. Contacta con la Agrupación.', 'error');
        }
    } catch (e) {
        mostrarMensaje('Error al procesar el DNI. Inténtalo de nuevo.', 'error');
        console.error(e);
    }
}

botonBuscar.addEventListener('click', buscar);
inputDni.addEventListener('keydown', e => { if (e.key === 'Enter') buscar(); });
inputDni.addEventListener('input', () => {
    if (inputDni.value.trim() === '') { limpiarResaltados(); mostrarMensaje('', ''); }
});

// ============================================================
// MODALES CUSTOM
// ============================================================
const modalInput   = document.getElementById('modal-input');
const modalMensaje = document.getElementById('modal-mensaje');
const modalJSON    = document.getElementById('modal-json');

let slotActual = null;

function abrirModalInput(slot) {
    slotActual = slot;
    document.getElementById('modal-titulo').textContent = 'Asignar DNI';
    document.getElementById('modal-subtitulo').textContent =
        slot.dataset.zona + ' · Nº ' + slot.dataset.pos;
    const id = slotId(slot);
    document.getElementById('modal-dni').value = ADMIN_DATOS[id] || '';
    modalInput.classList.add('visible');
    setTimeout(() => document.getElementById('modal-dni').focus(), 100);
}
function cerrarModalInput() {
    modalInput.classList.remove('visible');
    slotActual = null;
}
function guardarPuestoActual() {
    if (!slotActual) return;
    const dni = document.getElementById('modal-dni').value.trim().toUpperCase().replace(/\s/g, '');
    const id = slotId(slotActual);
    if (dni === '') {
        delete ADMIN_DATOS[id];
    } else {
        ADMIN_DATOS[id] = dni;
    }
    guardarAdminLocal();
    marcarAsignados();
    const s = slotActual;
    s.style.transition = 'transform 0.15s';
    s.style.transform = 'scale(1.5)';
    setTimeout(() => { s.style.transform = ''; }, 250);
    cerrarModalInput();
}
function borrarPuestoActual() {
    if (!slotActual) return;
    const id = slotId(slotActual);
    delete ADMIN_DATOS[id];
    guardarAdminLocal();
    marcarAsignados();
    cerrarModalInput();
}

function abrirModalMensaje(titulo, texto) {
    document.getElementById('modal-msg-titulo').textContent = titulo;
    document.getElementById('modal-msg-texto').textContent = texto;
    modalMensaje.classList.add('visible');
}
function cerrarModalMensaje() { modalMensaje.classList.remove('visible'); }

function abrirModalJSON(texto) {
    document.getElementById('modal-json-texto').value = texto;
    modalJSON.classList.add('visible');
}
function cerrarModalJSON() { modalJSON.classList.remove('visible'); }

async function copiarJSON() {
    const txt = document.getElementById('modal-json-texto');
    txt.select();
    txt.setSelectionRange(0, 99999);
    try {
        await navigator.clipboard.writeText(txt.value);
        const btn = document.getElementById('btn-copiar-json');
        const orig = btn.textContent;
        btn.textContent = '✅ ¡Copiado!';
        setTimeout(() => { btn.textContent = orig; }, 2000);
    } catch (e) {
        try {
            document.execCommand('copy');
            abrirModalMensaje('Copiado', 'El JSON se ha copiado al portapapeles.');
        } catch (err) {
            abrirModalMensaje('Copia manual', 'Selecciona todo el texto del cuadro y pulsa Ctrl+C.');
        }
    }
}

// ============================================================
// MODO ADMINISTRADOR
// ============================================================
let ADMIN_DATOS = {};
let modoAdmin = false;

function cargarAdminLocal() {
    try { ADMIN_DATOS = JSON.parse(localStorage.getItem('trono_admin') || '{}'); }
    catch (e) { ADMIN_DATOS = {}; }
}
function guardarAdminLocal() {
    try { localStorage.setItem('trono_admin', JSON.stringify(ADMIN_DATOS)); } catch (e) {}
    actualizarContador();
}
function actualizarContador() {
    const c = document.getElementById('admin-count');
    if (c) c.textContent = Object.keys(ADMIN_DATOS).length;
}
function marcarAsignados() {
    document.querySelectorAll('.slot').forEach(slot => {
        const id = slotId(slot);
        slot.classList.toggle('asignado', !!ADMIN_DATOS[id]);
    });
}

function abrirAdmin() {
    modoAdmin = true;
    document.getElementById('admin-panel').classList.add('visible');
    document.body.classList.add('modo-admin');
    cargarAdminLocal();
    marcarAsignados();
    actualizarContador();
}
function cerrarAdmin() {
    modoAdmin = false;
    document.getElementById('admin-panel').classList.remove('visible');
    document.body.classList.remove('modo-admin');
}

document.addEventListener('click', (e) => {
    if (!modoAdmin) return;
    const slot = e.target.closest('.slot');
    if (!slot) return;
    e.stopPropagation();
    abrirModalInput(slot);
});

document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        if (modoAdmin) cerrarAdmin(); else abrirAdmin();
    }
});

let clickCount = 0, clickTimer = null;
const logoSecreto = document.getElementById('logo-secreto');
if (logoSecreto) {
    logoSecreto.addEventListener('click', () => {
        clickCount++;
        if (clickTimer) clearTimeout(clickTimer);
        clickTimer = setTimeout(() => { clickCount = 0; }, 500);
        if (clickCount >= 3) {
            clickCount = 0;
            if (modoAdmin) cerrarAdmin(); else abrirAdmin();
        }
    });
}

if (location.hash === '#admin') abrirAdmin();

// ============================================================
// GENERAR / VER / BORRAR
// ============================================================
async function generarJSON() {
    const total = Object.keys(ADMIN_DATOS).length;
    if (total === 0) {
        abrirModalMensaje('Sin datos', 'No has asignado ningún DNI todavía.');
        return;
    }
    const out = {};
    document.querySelectorAll('.slot').forEach(slot => {
        out[slotId(slot)] = '';
    });
    for (const [id, dni] of Object.entries(ADMIN_DATOS)) {
        out[id] = await sha256(dni);
    }
    const json = JSON.stringify(out, null, 2);
    abrirModalJSON(json);
}

function verLista() {
    const entries = Object.entries(ADMIN_DATOS).sort();
    if (entries.length === 0) {
        abrirModalMensaje('Lista vacía', 'Aún no has asignado ningún DNI.');
        return;
    }
    const texto = entries.map(([id, dni]) => `${id}  →  ${dni}`).join('\n');
    abrirModalMensaje(`Lista (${entries.length} puestos)`, texto);
}

function limpiarTodo() {
    if (Object.keys(ADMIN_DATOS).length === 0) {
        abrirModalMensaje('Nada que borrar', 'No hay DNIs asignados.');
        return;
    }
    document.getElementById('modal-msg-titulo').textContent = '¿Borrar todos los DNIs?';
    document.getElementById('modal-msg-texto').textContent = 'Esta acción no se puede deshacer.';
    const botones = document.querySelector('#modal-mensaje .modal-botones');
    botones.innerHTML = `
        <button class="btn-secundario" onclick="cerrarModalMensaje()">Cancelar</button>
        <button class="btn-peligro" onclick="confirmarLimpiarTodo()">Sí, borrar todo</button>
    `;
    modalMensaje.classList.add('visible');
}
function confirmarLimpiarTodo() {
    ADMIN_DATOS = {};
    guardarAdminLocal();
    marcarAsignados();
    actualizarContador();
    cerrarModalMensaje();
    setTimeout(() => {
        document.querySelector('#modal-mensaje .modal-botones').innerHTML =
            '<button class="btn-primario" onclick="cerrarModalMensaje()">Aceptar</button>';
    }, 300);
}

window.addEventListener('beforeunload', (e) => {
    if (modoAdmin && Object.keys(ADMIN_DATOS).length > 0) {
        e.preventDefault();
        e.returnValue = '';
    }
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
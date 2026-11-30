// --- 1. SONIDO ELÉCTRICO SINTETIZADO (No requiere archivos externos) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function sonidoChispa(frecuencia = 500, duracion = 0.15) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(frecuencia, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + duracion);

    gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duracion);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duracion);
}

// --- 2. FONDO DE PARTÍCULAS ELÉCTRICAS ---
const canvasFondo = document.getElementById('fondo-electrico');
const ctxFondo = canvasFondo.getContext('2d');
let ancho, alto, particulas = [];

function ajustarFondo() {
    ancho = canvasFondo.width = window.innerWidth;
    alto = canvasFondo.height = window.innerHeight;
}
window.addEventListener('resize', ajustarFondo);
ajustarFondo();

for (let i = 0; i < 45; i++) {
    particulas.push({
        x: Math.random() * ancho,
        y: Math.random() * alto,
        vx: (Math.random() - 0.5) * 1.4,
        vy: (Math.random() - 0.5) * 1.4,
        color: Math.random() > 0.5 ? '#ff2a85' : '#00f0ff'
    });
}

function animarFondo() {
    ctxFondo.fillStyle = 'rgba(7, 4, 18, 0.25)';
    ctxFondo.fillRect(0, 0, ancho, alto);

    for (let i = 0; i < particulas.length; i++) {
        let p = particulas[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > ancho) p.vx *= -1;
        if (p.y < 0 || p.y > alto) p.vy *= -1;

        ctxFondo.beginPath();
        ctxFondo.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctxFondo.fillStyle = p.color;
        ctxFondo.fill();

        // Conectar partículas cercanas como rayos
        for (let j = i + 1; j < particulas.length; j++) {
            let p2 = particulas[j];
            let dist = Math.hypot(p.x - p2.x, p.y - p2.y);
            if (dist < 95) {
                ctxFondo.beginPath();
                ctxFondo.moveTo(p.x, p.y);
                ctxFondo.lineTo(p2.x, p2.y);
                ctxFondo.strokeStyle = `rgba(180, 70, 255, ${1 - dist / 95})`;
                ctxFondo.lineWidth = 0.7;
                ctxFondo.stroke();
            }
        }
    }
    requestAnimationFrame(animarFondo);
}
animarFondo();

// --- 3. NAVEGACIÓN ENTRE PANTALLAS ---
function mostrarPantalla(id) {
    document.querySelectorAll('.pantalla').forEach(p => p.classList.remove('activa'));
    document.getElementById(id).classList.add('activa');
}

document.getElementById('btn-empezar').addEventListener('click', () => {
    sonidoChispa(700, 0.2);
    mostrarPantalla('pantalla-mensajes');
});

// --- 4. TARJETAS INTERACTIVAS ---
const tarjetas = document.querySelectorAll('.tarjeta-energia');
const btnIrJuego = document.getElementById('btn-ir-juego');
let abiertas = new Set();

tarjetas.forEach(tarjeta => {
    tarjeta.addEventListener('click', () => {
        sonidoChispa(550 + Math.random() * 300, 0.18);
        tarjeta.classList.add('abierta');
        tarjeta.querySelector('.tarjeta-contenido').classList.remove('oculto');
        abiertas.add(tarjeta.dataset.indice);

        // Cuando abre las 3 tarjetas, aparece el botón al juego
        if (abiertas.size === tarjetas.length) {
            btnIrJuego.classList.remove('oculto');
        }
    });
});

btnIrJuego.addEventListener('click', () => {
    sonidoChispa(850, 0.25);
    mostrarPantalla('pantalla-juego');
    iniciarJuego();
});

// --- 5. MINIJUEGO IMPOSIBLE ---
const canvasJuego = document.getElementById('canvas-juego');
const ctxJuego = canvasJuego.getContext('2d');
const textoDesafio = document.getElementById('texto-desafio');
const contadorTiempo = document.getElementById('contador-tiempo');

let jugando = false;
let jugador = { x: 0, y: 0, radio: 18 };
let rayos = [];
let inicioTiempo = 0;
let animacionJuegoId;

function iniciarJuego() {
    canvasJuego.width = window.innerWidth;
    canvasJuego.height = window.innerHeight;
    jugador.x = canvasJuego.width / 2;
    jugador.y = canvasJuego.height * 0.75;
    rayos = [];
    inicioTiempo = Date.now();
    jugando = true;
    textoDesafio.textContent = "NIVEL 1: ¡ESQUIVÁ LOS RAYOS!";
    textoDesafio.style.color = "#00f0ff";
    bucleJuego();
}

// Control táctil (celular) y mouse (compu)
function moverJugador(clientX, clientY) {
    if (!jugando) return;
    jugador.x = clientX;
    jugador.y = clientY;
}

canvasJuego.addEventListener('touchmove', (e) => {
    e.preventDefault();
    moverJugador(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: false });

canvasJuego.addEventListener('mousemove', (e) => {
    moverJugador(e.clientX, e.clientY);
});

function bucleJuego() {
    if (!jugando) return;

    const segundos = (Date.now() - inicioTiempo) / 1000;
    contadorTiempo.textContent = segundos.toFixed(1) + "s";

    ctxJuego.clearRect(0, 0, canvasJuego.width, canvasJuego.height);

    // A los 3.5 segundos activa el MODO IMPOSIBLE con la frase que pediste
    let modoImposible = segundos > 3.5;

    if (modoImposible) {
        textoDesafio.textContent = "¡ÚLTIMO NIVEL! SI PERDÉS ESTO... ¡SOS MÍA! ⚡😏";
        textoDesafio.style.color = "#ff2a85";
    }

    // Generar rayos enemigos
    let probabilidad = modoImposible ? 0.65 : 0.08;
    if (Math.random() < probabilidad) {
        rayos.push({
            x: Math.random() * canvasJuego.width,
            y: -20,
            velocidad: modoImposible ? (9 + Math.random() * 8) : (4 + Math.random() * 3),
            tamano: modoImposible ? 22 : 16
        });
    }

    // Muro imposible a los 7 segundos por si logra esquivar mucho
    if (segundos > 7) {
        for (let x = 0; x < canvasJuego.width; x += 25) {
            rayos.push({ x: x, y: -10, velocidad: 14, tamano: 24 });
        }
    }

    // Dibujar jugador (Corazón eléctrico)
    ctxJuego.font = "32px Arial";
    ctxJuego.textAlign = "center";
    ctxJuego.textBaseline = "middle";
    ctxJuego.shadowColor = "#ff2a85";
    ctxJuego.shadowBlur = 20;
    ctxJuego.fillText("💜", jugador.x, jugador.y);
    ctxJuego.shadowBlur = 0;

    // Mover y dibujar rayos
    for (let i = rayos.length - 1; i >= 0; i--) {
        let r = rayos[i];
        r.y += r.velocidad;

        ctxJuego.font = `${r.tamano}px Arial`;
        ctxJuego.fillText("⚡", r.x, r.y);

        // Detectar choque
        let distancia = Math.hypot(jugador.x - r.x, jugador.y - r.y);
        if (distancia < jugador.radio + 10) {
            terminarJuego();
            return;
        }

        if (r.y > canvasJuego.height + 30) {
            rayos.splice(i, 1);
        }
    }

    animacionJuegoId = requestAnimationFrame(bucleJuego);
}

function terminarJuego() {
    jugando = false;
    cancelAnimationFrame(animacionJuegoId);
    sonidoChispa(180, 0.45);
    // Vibración en el celular si el navegador lo soporta
    if (navigator.vibrate) navigator.vibrate([150, 80, 250]);
    mostrarPantalla('pantalla-final');
}

document.getElementById('btn-reiniciar').addEventListener('click', () => {
    sonidoChispa(600, 0.2);
    mostrarPantalla('pantalla-inicio');
    // Reiniciar tarjetas
    abiertas.clear();
    tarjetas.forEach(t => {
        t.classList.remove('abierta');
        t.querySelector('.tarjeta-contenido').classList.add('oculto');
    });
    btnIrJuego.classList.add('oculto');
});
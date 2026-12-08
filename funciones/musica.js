// LUMARIA RADIO

function iniciarMusica() {

    const boton = document.getElementById("abrir-musica");
    const plataforma = document.getElementById("plataforma");

    if (!boton || !plataforma) return;
    if (document.getElementById("panel-musica")) return;

    // CANCIONES DISPONIBLES

    const canciones = [
        {
            nombre: "Amanecer",
            ambiente: "Un nuevo comienzo",
            archivo: "recursos/musica/amanecer.mp3"
        },
        {
            nombre: "Lluvia nocturna",
            ambiente: "Una noche de inspiración",
            archivo: "recursos/musica/lluvia.mp3"
        },
        {
            nombre: "Entre páginas",
            ambiente: "Concentración y creatividad",
            archivo: "recursos/musica/paginas.mp3"
        },
        {
            nombre: "Universo distante",
            ambiente: "Imaginación sin límites",
            archivo: "recursos/musica/universo.mp3"
        },
        {
            nombre: "Atardecer",
            ambiente: "Un momento de tranquilidad",
            archivo: "recursos/musica/atardecer.mp3"
        }
    ];

    let cancionActual = 0;

    const audio = new Audio();

    audio.loop = true;
    audio.volume = 0.35;
    audio.preload = "none";

    // CREAR PANEL

    const panel = document.createElement("aside");

    panel.id = "panel-musica";
    panel.className = "panel-musica";
    panel.hidden = true;

    panel.innerHTML = `

        <div class="cabecera-musica">

            <div class="marca-musica">
                <i data-lucide="headphones"></i>
                <h2>Lumaria Radio</h2>
            </div>

            <button id="cerrar-musica"
                class="boton-icono"
                aria-label="Minimizar música">
                <i data-lucide="minus"></i>
            </button>

        </div>

        <div class="contenido-musica">

            <p>Un espacio para escuchar, imaginar y crear.</p>

            <div class="portada-radio">

                <i data-lucide="audio-lines"></i>

                <span>AMBIENTE CREATIVO</span>

                <h3 id="nombre-cancion">Amanecer</h3>

                <p id="ambiente-cancion">
                    Un nuevo comienzo
                </p>

            </div>

            <div class="controles-radio">

                <button id="cancion-anterior"
                    class="boton-icono"
                    aria-label="Canción anterior">
                    <i data-lucide="skip-back"></i>
                </button>

                <button id="reproducir-radio"
                    class="boton-radio-principal"
                    aria-label="Reproducir">
                    <i data-lucide="play"></i>
                </button>

                <button id="cancion-siguiente"
                    class="boton-icono"
                    aria-label="Siguiente canción">
                    <i data-lucide="skip-forward"></i>
                </button>

            </div>

            <div class="volumen-radio">

                <button id="silenciar-radio"
                    class="boton-icono"
                    aria-label="Silenciar">
                    <i data-lucide="volume-2"></i>
                </button>

                <input id="volumen-radio"
                    type="range"
                    min="0"
                    max="100"
                    value="35"
                    aria-label="Volumen">

                <span id="porcentaje-volumen">35%</span>

            </div>

            <div class="biblioteca-musical">

                <h3>Ambientes musicales</h3>

                <div id="lista-musical"></div>

            </div>

            <div class="musica-proximamente">

                <span>PRÓXIMAMENTE</span>

                <p>YouTube y Spotify</p>

            </div>

        </div>

    `;

    plataforma.appendChild(panel);

    // ABRIR Y MINIMIZAR

    function mostrarPanel(visible) {

        panel.hidden = !visible;

        boton.setAttribute(
            "aria-expanded",
            String(visible)
        );

        if (visible) lucide.createIcons();

    }

    boton.onclick = () => {
        mostrarPanel(panel.hidden);
    };

    panel.querySelector("#cerrar-musica").onclick = () => {
        mostrarPanel(false);
    };

    // ELEMENTOS DEL REPRODUCTOR

    const reproducir = panel.querySelector("#reproducir-radio");
    const silenciar = panel.querySelector("#silenciar-radio");
    const volumen = panel.querySelector("#volumen-radio");
    const lista = panel.querySelector("#lista-musical");

    // ACTUALIZAR CONTROLES

    function actualizarControles() {

        reproducir.innerHTML = audio.paused
            ? '<i data-lucide="play"></i>'
            : '<i data-lucide="pause"></i>';

        reproducir.setAttribute(
            "aria-label",
            audio.paused ? "Reproducir" : "Pausar"
        );

        silenciar.innerHTML = audio.muted || audio.volume === 0
            ? '<i data-lucide="volume-x"></i>'
            : '<i data-lucide="volume-2"></i>';

        silenciar.setAttribute(
            "aria-label",
            audio.muted ? "Activar sonido" : "Silenciar"
        );

        panel.querySelector("#porcentaje-volumen").textContent =
            Math.round(audio.volume * 100) + "%";

        lucide.createIcons();

    }

    // REPRODUCIR AUDIO

    async function reproducirAudio() {

        try {

            await audio.play();

        } catch (error) {

            mostrarNotificacion(
                "No se pudo reproducir esta pista musical."
            );

        }

        actualizarControles();

    }

    // CAMBIAR CANCIÓN

    function cargarCancion(indice, iniciar = false) {

        cancionActual =
            (indice + canciones.length) % canciones.length;

        const cancion = canciones[cancionActual];

        audio.src = cancion.archivo;

        panel.querySelector("#nombre-cancion").textContent =
            cancion.nombre;

        panel.querySelector("#ambiente-cancion").textContent =
            cancion.ambiente;

        mostrarLista();

        if (iniciar) reproducirAudio();

        actualizarControles();

    }

    // LISTA MUSICAL

    function mostrarLista() {

        lista.replaceChildren();

        canciones.forEach((cancion, indice) => {

            const elemento = document.createElement("button");

            elemento.className = "pista-radio";

            if (indice === cancionActual) {
                elemento.classList.add("activo");
            }

            elemento.innerHTML = `
                <i data-lucide="music-2"></i>
                <span>${cancion.nombre}</span>
                <i data-lucide="play"></i>
            `;

            elemento.onclick = () => {
                cargarCancion(indice, true);
            };

            lista.appendChild(elemento);

        });

        lucide.createIcons();

    }

    // BOTONES

    reproducir.onclick = () => {

        if (audio.paused) {
            reproducirAudio();
        } else {
            audio.pause();
        }

    };

    panel.querySelector("#cancion-anterior").onclick = () => {

        cargarCancion(cancionActual - 1, !audio.paused);

    };

    panel.querySelector("#cancion-siguiente").onclick = () => {

        cargarCancion(cancionActual + 1, !audio.paused);

    };

    silenciar.onclick = () => {

        audio.muted = !audio.muted;

        actualizarControles();

    };

    volumen.oninput = () => {

        audio.volume = Number(volumen.value) / 100;

        audio.muted = false;

        actualizarControles();

    };

    audio.addEventListener("play", actualizarControles);
    audio.addEventListener("pause", actualizarControles);

    // INICIAR RADIO

    cargarCancion(0);

}
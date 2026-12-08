// VARIABLES DEL MURO CREATIVO

let notasMuro = [];
let versionMuro = 0;

const coloresMuro = [
    "#f0dca1",
    "#c9b5e8",
    "#b5d7c5",
    "#e5b5b5",
    "#b6cce5",
    "#e8c5a5"
];

// MOSTRAR MURO CREATIVO

async function mostrarMuroCreativo() {

    if (!proyectoActual) return;

    const idProyecto = proyectoActual.id;
    const version = ++versionMuro;

    const notas = await obtenerDatosProyecto(
        "notas",
        idProyecto
    );

    if (
        proyectoActual?.id !== idProyecto ||
        seccionActual !== "muro-creativo" ||
        version !== versionMuro
    ) return;

    notasMuro = notas;

    const area = document.getElementById(
        "area-proyecto"
    );

    area.innerHTML = `

        <section class="modulo-muro">

            <div class="encabezado-muro">

                <div>

                    <span class="etiqueta-muro">
                        DA FORMA A TUS IDEAS
                    </span>

                    <h1>Muro creativo</h1>

                    <p>
                        Un espacio libre para imaginar,
                        organizar y crear.
                    </p>

                </div>

                <button
                    id="nueva-nota-muro"
                    class="boton boton-principal">

                    <i data-lucide="plus"></i>

                    Nueva nota

                </button>

            </div>

            <div class="barra-muro">

                <div class="colores-muro"
                    id="colores-muro">
                </div>

                <span id="contador-notas">
                    0 notas
                </span>

            </div>

            <div class="tablero-muro"
                id="tablero-muro">
            </div>

        </section>

    `;

    let colorSeleccionado = coloresMuro[0];

    const selector = document.getElementById(
        "colores-muro"
    );

    coloresMuro.forEach((color, indice) => {

        const boton = document.createElement(
            "button"
        );

        boton.className = "color-muro";

        boton.style.backgroundColor = color;

        boton.title = "Color de nueva nota";

        if (indice === 0) {
            boton.classList.add("seleccionado");
        }

        boton.onclick = () => {

            colorSeleccionado = color;

            selector.querySelectorAll("button")
                .forEach(elemento => {

                    elemento.classList.remove(
                        "seleccionado"
                    );

                });

            boton.classList.add("seleccionado");

        };

        selector.appendChild(boton);

    });

    document.getElementById(
        "nueva-nota-muro"
    ).onclick = async () => {

        await crearNotaMuro(colorSeleccionado);

    };

    renderizarNotasMuro();

    if (window.lucide) {
        lucide.createIcons();
    }

}

// CREAR NOTA

async function crearNotaMuro(color) {

    if (!proyectoActual) return;

    const idProyecto = proyectoActual.id;

    const desplazamiento =
        (notasMuro.length % 7) * 28;

    const nota = {

        id: crypto.randomUUID(),

        proyectoId: idProyecto,

        titulo: "Nueva idea",

        contenido: "",

        color: color,

        x: 25 + desplazamiento,

        y: 25 + desplazamiento,

        ancho: 250,

        alto: 210,

        fijada: false,

        dibujo: "",

        fechaCreacion: new Date().toISOString(),

        fechaModificacion: new Date().toISOString()

    };

    try {

        await guardarElemento("notas", nota);

        if (
            proyectoActual?.id !== idProyecto ||
            seccionActual !== "muro-creativo"
        ) return;

        notasMuro.push(nota);

        renderizarNotasMuro();

        mostrarNotificacion("Nota creada.");

    } catch (error) {

        console.error(error);

        mostrarNotificacion(
            "No se pudo crear la nota."
        );

    }

}

// RENDERIZAR NOTAS

function renderizarNotasMuro() {

    const tablero = document.getElementById(
        "tablero-muro"
    );

    if (!tablero) return;

    tablero.innerHTML = "";

    document.getElementById(
        "contador-notas"
    ).textContent = `${notasMuro.length} notas`;

    if (notasMuro.length === 0) {

        tablero.innerHTML = `

            <div class="muro-vacio">

                <i data-lucide="sticky-note"></i>

                <h3>Todo comienza con una idea</h3>

                <p>
                    Crea tu primera nota y deja
                    volar tu imaginación.
                </p>

            </div>

        `;

    }

    notasMuro.forEach(nota => {

        const tarjeta = document.createElement(
            "article"
        );

        tarjeta.className = "nota-muro";

        tarjeta.style.backgroundColor = nota.color;

        tarjeta.style.left = `${nota.x}px`;

        tarjeta.style.top = `${nota.y}px`;

        tarjeta.style.width = `${nota.ancho}px`;

        tarjeta.style.height = `${nota.alto}px`;

        tarjeta.dataset.id = nota.id;

        tarjeta.innerHTML = `

           <div class="cabecera-nota-muro">

    <i data-lucide="sticky-note"></i>

    <input
        class="titulo-nota-muro"
        placeholder="Título">

    <div class="controles-nota-muro">

        <button type="button"
            class="fijar-nota-muro"
            title="Fijar nota">

            <i data-lucide="pin"></i>

        </button>

        <button type="button"
    class="dibujar-nota-muro"
    title="Dibujar">

    <i data-lucide="pencil"></i>

</button>

        <button type="button"
            class="color-nota-muro"
            title="Cambiar color">

            <i data-lucide="palette"></i>

        </button>

        <button type="button"
            class="eliminar-nota-muro"
            title="Eliminar nota">

            <i data-lucide="trash-2"></i>

        </button>

    </div>

</div>

            <textarea
                class="contenido-nota-muro"
                placeholder="Escribe tu idea..."
            ></textarea>

            <div class="zona-dibujo-nota" hidden>

    <div class="herramientas-dibujo-nota">

        <input type="color"
            class="color-lapiz-nota"
            value="#403a34"
            title="Color del lápiz">

        <input type="range"
            class="grosor-lapiz-nota"
            min="1"
            max="20"
            value="3"
            title="Grosor del lápiz">

        <button type="button"
            class="borrador-nota"
            title="Borrador">
            <i data-lucide="eraser"></i>
        </button>

        <button type="button"
            class="limpiar-dibujo-nota"
            title="Limpiar dibujo">
            <i data-lucide="trash-2"></i>
        </button>

    </div>

    <canvas class="lienzo-nota"
        width="600"
        height="400">
    </canvas>

</div>

        `;

        const titulo = tarjeta.querySelector(
            ".titulo-nota-muro"
        );

        const contenido = tarjeta.querySelector(
            ".contenido-nota-muro"
        );

        titulo.value = nota.titulo;

        contenido.value = nota.contenido;

        titulo.oninput = () => {

            nota.titulo = titulo.value;

            guardarNotaMuro(nota);

        };

        contenido.oninput = () => {

            nota.contenido = contenido.value;

            guardarNotaMuro(nota);

        };

        tablero.appendChild(tarjeta);

        // FIJAR Y DESFIJAR NOTA

const botonFijar = tarjeta.querySelector(
    ".fijar-nota-muro"
);

function actualizarFijacion() {

    tarjeta.classList.toggle(
        "fijada",
        Boolean(nota.fijada)
    );

    botonFijar.classList.toggle(
        "activo",
        Boolean(nota.fijada)
    );

    botonFijar.title = nota.fijada
        ? "Desfijar nota"
        : "Fijar nota";

}

actualizarFijacion();

botonFijar.onclick = async () => {

    console.log("Botón de fijar presionado");

    nota.fijada = !nota.fijada;

    actualizarFijacion();

    await guardarNotaMuro(nota);

};

// ELIMINAR NOTA

const botonEliminar = tarjeta.querySelector(
    ".eliminar-nota-muro"
);

botonEliminar.onclick = async () => {

    const confirmado = await confirmarAccion({

    titulo: "¿Eliminar nota?",

    mensaje: "Esta nota se eliminará permanentemente de tu muro creativo. Esta acción no se puede deshacer.",

    textoBoton: "Eliminar nota"

});

if (!confirmado) return;

    botonEliminar.disabled = true;

    try {

        await eliminarElemento("notas", nota.id);

        const indice = notasMuro.findIndex(
            elemento => elemento.id === nota.id
        );

        if (indice !== -1) {
            notasMuro.splice(indice, 1);
        }

        renderizarNotasMuro();

        mostrarNotificacion("Nota eliminada correctamente.");

    } catch (error) {

        console.error(error);

        mostrarNotificacion("No se pudo eliminar la nota.");

    } finally {

        botonEliminar.disabled = false;

    }

};

// CAMBIAR COLOR DE LA NOTA

const botonColor = tarjeta.querySelector(
    ".color-nota-muro"
);

botonColor.onclick = evento => {

    evento.stopPropagation();

    const menuExistente = tarjeta.querySelector(
        ".selector-color-nota"
    );

    document.querySelectorAll(
        ".selector-color-nota"
    ).forEach(menu => menu.remove());

    if (menuExistente) return;

    const colores = [
        "#efdda4",
        "#c5b3e6",
        "#b5d8c9",
        "#e5b5b7",
        "#b7cee5",
        "#ebc5a5"
    ];

    const menu = document.createElement("div");

    menu.className = "selector-color-nota";

    colores.forEach(color => {

        const opcion = document.createElement("button");

        opcion.type = "button";

        opcion.style.backgroundColor = color;

        opcion.title = "Aplicar color " + color;

        opcion.onclick = async evento => {

            evento.stopPropagation();

            nota.color = color;

            tarjeta.style.backgroundColor = color;

            menu.remove();

            await guardarNotaMuro(nota);

        };

        menu.appendChild(opcion);

    });

    tarjeta.appendChild(menu);

};

        activarMovimientoNota(tarjeta, nota);


        activarTamanoNota(tarjeta, nota);

        activarDibujoNota(tarjeta, nota);

    });

    if (window.lucide) {
        lucide.createIcons();
    }

}

// GUARDAR NOTA

async function guardarNotaMuro(nota) {

    nota.fechaModificacion =
        new Date().toISOString();

    try {

        await guardarElemento("notas", {
            ...nota
        });

    } catch (error) {

        console.error(error);

        mostrarNotificacion(
            "No se pudo guardar la nota."
        );

    }

}

// CAPAS DE LAS NOTAS

let capaNotaMuro = 1;

// MOVIMIENTO DE NOTAS

function activarMovimientoNota(tarjeta, nota) {

    const cabecera = tarjeta.querySelector(
        ".cabecera-nota-muro"
    );

    const tablero = tarjeta.parentElement;

    tarjeta.addEventListener("pointerdown", () => {

        tarjeta.style.zIndex = ++capaNotaMuro;

    });

    cabecera.addEventListener("pointerdown", evento => {

        if (evento.button !== 0) return;

        if (evento.target.closest(
            "input, button, textarea"
        )) return;

        if (nota.fijada) return;

        evento.preventDefault();

        const inicioX = evento.clientX;
        const inicioY = evento.clientY;

        const posicionX = nota.x;
        const posicionY = nota.y;

        cabecera.setPointerCapture(evento.pointerId);

        tarjeta.classList.add("arrastrando");

        function mover(evento) {

            nota.x = Math.max(
                0,
                Math.min(
                    tablero.clientWidth - tarjeta.offsetWidth,
                    posicionX + evento.clientX - inicioX
                )
            );

            nota.y = Math.max(
                0,
                Math.min(
                    tablero.clientHeight - tarjeta.offsetHeight,
                    posicionY + evento.clientY - inicioY
                )
            );

            tarjeta.style.left = `${nota.x}px`;

            tarjeta.style.top = `${nota.y}px`;

        }

        function terminar() {

            tarjeta.classList.remove("arrastrando");

            cabecera.removeEventListener(
                "pointermove", mover
            );

            cabecera.removeEventListener(
                "pointerup", terminar
            );

            cabecera.removeEventListener(
                "pointercancel", terminar
            );

            guardarNotaMuro(nota);

        }

        cabecera.addEventListener(
            "pointermove", mover
        );

        cabecera.addEventListener(
            "pointerup", terminar
        );

        cabecera.addEventListener(
            "pointercancel", terminar
        );

    });

}

// CAMBIAR TAMAÑO DE NOTAS

function activarTamanoNota(tarjeta, nota) {

    const esquina = document.createElement("div");

    esquina.className = "redimensionar-nota";

    esquina.title = "Cambiar tamaño";

    tarjeta.appendChild(esquina);

    esquina.addEventListener("pointerdown", evento => {

        if (evento.button !== 0) return;

        if (nota.fijada) return;

        evento.preventDefault();

        const inicioX = evento.clientX;
        const inicioY = evento.clientY;

        const anchoInicial = nota.ancho;
        const altoInicial = nota.alto;

        esquina.setPointerCapture(evento.pointerId);

        function cambiar(evento) {

            nota.ancho = Math.max(
                180,
                anchoInicial + evento.clientX - inicioX
            );

            nota.alto = Math.max(
                150,
                altoInicial + evento.clientY - inicioY
            );

            tarjeta.style.width = `${nota.ancho}px`;

            tarjeta.style.height = `${nota.alto}px`;

        }

        function terminar() {

            esquina.removeEventListener(
                "pointermove", cambiar
            );

            esquina.removeEventListener(
                "pointerup", terminar
            );

            esquina.removeEventListener(
                "pointercancel", terminar
            );

            guardarNotaMuro(nota);

        }

        esquina.addEventListener(
            "pointermove", cambiar
        );

        esquina.addEventListener(
            "pointerup", terminar
        );

        esquina.addEventListener(
            "pointercancel", terminar
        );

    });

}

// SISTEMA DE DIBUJO DE LAS NOTAS

function activarDibujoNota(tarjeta, nota) {

    const boton = tarjeta.querySelector(".dibujar-nota-muro");
    const texto = tarjeta.querySelector(".contenido-nota-muro");
    const zona = tarjeta.querySelector(".zona-dibujo-nota");
    const canvas = tarjeta.querySelector(".lienzo-nota");

    const color = tarjeta.querySelector(".color-lapiz-nota");
    const grosor = tarjeta.querySelector(".grosor-lapiz-nota");
    const borrador = tarjeta.querySelector(".borrador-nota");
    const limpiar = tarjeta.querySelector(".limpiar-dibujo-nota");

    const ctx = canvas.getContext("2d");

    let dibujando = false;
    let borrando = false;
    let cargando = false;

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // CAMBIAR ENTRE TEXTO Y DIBUJO

    function actualizarModoNota() {

    const abrir = Boolean(nota.modoDibujo);

    zona.hidden = !abrir;
    texto.hidden = abrir;

    boton.classList.toggle("activo", abrir);

    boton.title = abrir
        ? "Volver al texto"
        : "Dibujar";

}

actualizarModoNota();

boton.onclick = async () => {

    nota.modoDibujo = !nota.modoDibujo;

    actualizarModoNota();

    await guardarNotaMuro(nota);

};

    // RECUPERAR DIBUJO GUARDADO

    if (nota.dibujo) {

        cargando = true;

        const imagen = new Image();

        imagen.onload = () => {
            ctx.drawImage(imagen, 0, 0);
            cargando = false;
        };

        imagen.onerror = () => {
            cargando = false;
        };

        imagen.src = nota.dibujo;

    }

    // OBTENER POSICION DEL RATON

    function posicion(evento) {

        const rect = canvas.getBoundingClientRect();

        return {
            x: (evento.clientX - rect.left)
                * canvas.width / rect.width,

            y: (evento.clientY - rect.top)
                * canvas.height / rect.height
        };

    }

    // COMENZAR A DIBUJAR

    canvas.addEventListener("pointerdown", evento => {

        if (evento.button !== 0 || cargando || dibujando) return;

        evento.preventDefault();

        dibujando = true;

        canvas.setPointerCapture(evento.pointerId);

        const punto = posicion(evento);

        ctx.globalCompositeOperation = borrando
            ? "destination-out"
            : "source-over";

        ctx.strokeStyle = color.value;
        ctx.fillStyle = color.value;
        ctx.lineWidth = Number(grosor.value);

        ctx.beginPath();

        ctx.arc(
            punto.x,
            punto.y,
            ctx.lineWidth / 2,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(punto.x, punto.y);

    });

    // TRAZAR LINEAS

    canvas.addEventListener("pointermove", evento => {

        if (!dibujando) return;

        const punto = posicion(evento);

        ctx.lineTo(punto.x, punto.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(punto.x, punto.y);

    });

    // GUARDAR DIBUJO

    function terminarDibujo() {

        if (!dibujando) return;

        dibujando = false;

        nota.dibujo = canvas.toDataURL("image/png");

        guardarNotaMuro(nota);

    }

    canvas.addEventListener("pointerup", terminarDibujo);
    canvas.addEventListener("pointercancel", terminarDibujo);
    canvas.addEventListener("lostpointercapture", terminarDibujo);

    // ACTIVAR BORRADOR

    borrador.onclick = () => {

        borrando = !borrando;

        borrador.classList.toggle("activo", borrando);

    };

    // VOLVER AL LAPIZ AL CAMBIAR COLOR

    color.oninput = () => {

        borrando = false;

        borrador.classList.remove("activo");

    };

    // LIMPIAR LIENZO

    limpiar.onclick = () => {

        if (cargando || dibujando) return;

        if (!confirm("¿Deseas borrar todo el dibujo?")) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        nota.dibujo = "";

        guardarNotaMuro(nota);

    };

}
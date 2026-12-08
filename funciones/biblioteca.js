
// VARIABLES DE LA BIBLIOTECA

let proyectos = [];
let proyectoEditando = null;
let portadaSeleccionada = "";
let procesandoPortada = false;


// CARGAR PROYECTOS

async function cargarBiblioteca() {

    try {

        proyectos = await obtenerElementos("proyectos");

        proyectos.sort((a, b) => {

            return new Date(b.fechaModificacion) -
                   new Date(a.fechaModificacion);

        });

        mostrarBiblioteca();

    } catch (error) {

        console.error(error);

        mostrarNotificacion(
            "No se pudo cargar la biblioteca."
        );

    }

}


// PROTEGER TEXTOS MOSTRADOS EN HTML

function escaparTexto(texto) {

    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}


// FORMATEAR FECHAS

function formatearFecha(fecha) {

    return new Date(fecha).toLocaleDateString("es-MX", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


// MOSTRAR BIBLIOTECA

function mostrarBiblioteca() {

    const cuadricula =
        document.getElementById("cuadricula-proyectos");

    const vacia =
        document.getElementById("biblioteca-vacia");

    const busqueda = document
        .getElementById("buscar-proyecto")
        .value
        .toLowerCase()
        .trim();

    const filtro =
        document.getElementById("filtro-proyectos").value;

    const filtrados = proyectos.filter(proyecto => {

        const coincideNombre = proyecto.nombre
            .toLowerCase()
            .includes(busqueda);

        const coincideTipo =
            !filtro || proyecto.tipo === filtro;

        return coincideNombre && coincideTipo;

    });

    document.getElementById(
        "contador-proyectos"
    ).textContent = proyectos.length === 1
        ? "1 proyecto"
        : proyectos.length + " proyectos";

    cuadricula.innerHTML = "";

    vacia.hidden = filtrados.length !== 0;

    if (filtrados.length === 0) {

        const sinProyectos = proyectos.length === 0;

        document.getElementById(
            "titulo-biblioteca-vacia"
        ).textContent = sinProyectos
            ? "Un universo por escribir."
            : "No encontramos proyectos.";

        document.getElementById(
            "descripcion-biblioteca-vacia"
        ).textContent = sinProyectos
            ? "Aquí vivirán tus historias, personajes e ideas."
            : "Prueba con otra búsqueda o categoría.";

        document.getElementById(
            "primer-proyecto"
        ).hidden = !sinProyectos;

        actualizarIconos();

        return;

    }

    filtrados.forEach(proyecto => {

        cuadricula.appendChild(
            crearTarjetaProyecto(proyecto)
        );

    });


    // TARJETA DE NUEVO PROYECTO

    const tarjetaNueva = document.createElement("button");

    tarjetaNueva.className = "tarjeta-nueva";

    tarjetaNueva.innerHTML = `
        <i data-lucide="plus"></i>
        <span>Nuevo proyecto</span>
    `;

    tarjetaNueva.addEventListener("click", () => {

        abrirModalProyecto();

    });

    cuadricula.appendChild(tarjetaNueva);

    actualizarIconos();

}


// CREAR TARJETA DE LIBRO

function crearTarjetaProyecto(proyecto) {

    const tarjeta = document.createElement("article");

    tarjeta.className = "tarjeta-proyecto";

    tarjeta.innerHTML = `

        <button class="abrir-proyecto">

            <div class="portada-libro">

                <div class="portada-sin-imagen">

                    <small>Lumaria</small>

                    <i data-lucide="book-open"></i>

                    <strong>
                        ${escaparTexto(proyecto.nombre)}
                    </strong>

                </div>

            </div>

            <div class="informacion-libro">

                <h3>${escaparTexto(proyecto.nombre)}</h3>

                <span class="tipo-libro">
                    ${escaparTexto(proyecto.tipo)}
                </span>

                <small class="fecha-libro">
                    Editado: ${formatearFecha(
                        proyecto.fechaModificacion
                    )}
                </small>

            </div>

        </button>

        <details class="menu-libro">

            <summary aria-label="Opciones del proyecto">
                <i data-lucide="ellipsis"></i>
            </summary>

            <div class="opciones-libro">

                <button class="editar-libro">
                    <i data-lucide="pencil"></i>
                    Editar
                </button>

                <button class="duplicar-libro">
                    <i data-lucide="copy"></i>
                    Duplicar
                </button>

                <button class="eliminar-libro">
                    <i data-lucide="trash-2"></i>
                    Eliminar
                </button>

            </div>

        </details>

    `;


    // COLOCAR PORTADA PERSONALIZADA

    if (proyecto.portada) {

        const imagen = document.createElement("img");

        imagen.src = proyecto.portada;
        imagen.alt = "Portada de " + proyecto.nombre;
        imagen.loading = "lazy";

        tarjeta.querySelector(
            ".portada-libro"
        ).replaceChildren(imagen);

    }


    // ABRIR LIBRO

    tarjeta.querySelector(
        ".abrir-proyecto"
    ).addEventListener("click", () => {

        if (typeof abrirProyecto === "function") {

            abrirProyecto(proyecto.id);

        } else {

            mostrarNotificacion(
                "Proyecto seleccionado: " + proyecto.nombre +
                ". Su espacio creativo estará disponible en la siguiente etapa."
            );

        }

    });


    // EDITAR LIBRO

    tarjeta.querySelector(
        ".editar-libro"
    ).addEventListener("click", () => {

        tarjeta.querySelector("details").open = false;

        abrirModalProyecto(proyecto);

    });


    // DUPLICAR LIBRO

    tarjeta.querySelector(
        ".duplicar-libro"
    ).addEventListener("click", () => {

        tarjeta.querySelector("details").open = false;

        duplicarProyecto(proyecto);

    });


    // ELIMINAR LIBRO

    tarjeta.querySelector(
        ".eliminar-libro"
    ).addEventListener("click", () => {

        eliminarProyecto(proyecto);

    });

    return tarjeta;

}


// ABRIR VENTANA DE PROYECTO

function abrirModalProyecto(proyecto = null) {

    if (procesandoPortada) return;

    proyectoEditando = proyecto;

    portadaSeleccionada = proyecto?.portada || "";

    document.getElementById(
        "titulo-modal-proyecto"
    ).textContent = proyecto
        ? "Editar proyecto"
        : "Nuevo proyecto";

    document.getElementById(
        "texto-guardar-proyecto"
    ).textContent = proyecto
        ? "Guardar cambios"
        : "Crear proyecto";

    document.getElementById(
        "nombre-proyecto"
    ).value = proyecto?.nombre || "";

    document.getElementById(
        "tipo-proyecto"
    ).value = proyecto?.tipo || "Novela";

    document.getElementById(
        "descripcion-proyecto"
    ).value = proyecto?.descripcion || "";

    document.getElementById(
        "archivo-portada"
    ).value = "";

    mostrarPortada();

    document.getElementById(
        "modal-proyecto"
    ).showModal();

    actualizarIconos();

}


// MOSTRAR PORTADA

function mostrarPortada() {

    const imagen =
        document.getElementById("vista-portada");

    const predeterminada =
        document.getElementById("portada-predeterminada");

    imagen.hidden = !portadaSeleccionada;
    predeterminada.hidden = Boolean(portadaSeleccionada);

    if (portadaSeleccionada) {

        imagen.src = portadaSeleccionada;

    } else {

        imagen.removeAttribute("src");

    }

}


// PROCESAR PORTADA

function procesarPortada(archivo) {

    return new Promise((resolver, rechazar) => {

        const lector = new FileReader();

        lector.onerror = rechazar;

        lector.onload = () => {

            const imagen = new Image();

            imagen.onerror = rechazar;

            imagen.onload = () => {

                const escala = Math.min(
                    1,
                    1200 / Math.max(imagen.width, imagen.height)
                );

                const lienzo = document.createElement("canvas");

                lienzo.width = Math.max(
                    1,
                    Math.round(imagen.width * escala)
                );

                lienzo.height = Math.max(
                    1,
                    Math.round(imagen.height * escala)
                );

                const contexto = lienzo.getContext("2d");

                contexto.fillStyle = "#393047";

                contexto.fillRect(
                    0, 0, lienzo.width, lienzo.height
                );

                contexto.drawImage(
                    imagen,
                    0,
                    0,
                    lienzo.width,
                    lienzo.height
                );

                resolver(
                    lienzo.toDataURL("image/jpeg", 0.88)
                );

            };

            imagen.src = lector.result;

        };

        lector.readAsDataURL(archivo);

    });

}


// GUARDAR PROYECTO

async function guardarProyecto(evento) {

    evento.preventDefault();

    if (procesandoPortada) return;

    const nombre = document
        .getElementById("nombre-proyecto")
        .value
        .trim();

    if (!nombre) {

        mostrarNotificacion("Escribe un nombre.");

        return;

    }

    const fecha = new Date().toISOString();

    const proyecto = {

        ...proyectoEditando,

        id: proyectoEditando?.id || generarId(),

        nombre: nombre,

        tipo: document.getElementById(
            "tipo-proyecto"
        ).value,

        descripcion: document.getElementById(
            "descripcion-proyecto"
        ).value.trim(),

        portada: portadaSeleccionada,

        fechaCreacion:
            proyectoEditando?.fechaCreacion || fecha,

        fechaModificacion: fecha

    };

    const boton = document.getElementById("guardar-proyecto");

    boton.disabled = true;

    try {

        await guardarElemento("proyectos", proyecto);

        document.getElementById(
            "modal-proyecto"
        ).close();

        mostrarNotificacion(
            proyectoEditando
                ? "Proyecto actualizado."
                : "¡Tu nuevo universo está listo!"
        );

        await cargarBiblioteca();

        if (typeof actualizarProyectoAbierto === "function") {
    await actualizarProyectoAbierto();
}

    } catch (error) {

        console.error(error);

        mostrarNotificacion(
            "No se pudo guardar el proyecto."
        );

    } finally {

        boton.disabled = false;

    }

}


// DUPLICAR PROYECTO

async function duplicarProyecto(proyecto) {

    const fecha = new Date().toISOString();

    const copia = {

        ...proyecto,

        id: generarId(),

        nombre: proyecto.nombre + " (copia)",

        fechaCreacion: fecha,

        fechaModificacion: fecha

    };

    try {

        await guardarElemento("proyectos", copia);

        await cargarBiblioteca();

        mostrarNotificacion("Proyecto duplicado.");

    } catch (error) {

        mostrarNotificacion(
            "No se pudo duplicar el proyecto."
        );

    }

}


// ELIMINAR PROYECTO

async function eliminarProyecto(proyecto) {

    const confirmar = window.confirm(
        '¿Quieres eliminar "' + proyecto.nombre +
        '"? Esta acción no se puede deshacer.'
    );

    if (!confirmar) return;

    try {

        await eliminarElemento(
            "proyectos",
            proyecto.id
        );

        await cargarBiblioteca();

        mostrarNotificacion("Proyecto eliminado.");

    } catch (error) {

        mostrarNotificacion(
            "No se pudo eliminar el proyecto."
        );

    }

}


// INICIAR BIBLIOTECA

function iniciarBiblioteca() {

    const modal =
        document.getElementById("modal-proyecto");

    document.getElementById(
        "nuevo-proyecto"
    ).addEventListener("click", () => {

        abrirModalProyecto();

    });

    document.getElementById(
    "importar-proyecto-biblioteca"
).addEventListener("click", async () => {

    await importarProyectoLumaria();

    await cargarBiblioteca();

});

    document.getElementById(
        "primer-proyecto"
    ).addEventListener("click", () => {

        abrirModalProyecto();

    });

    document.getElementById(
        "cerrar-modal-proyecto"
    ).addEventListener("click", () => {

        if (!procesandoPortada) modal.close();

    });

    document.getElementById(
        "cancelar-proyecto"
    ).addEventListener("click", () => {

        if (!procesandoPortada) modal.close();

    });

    modal.addEventListener("cancel", evento => {

        if (procesandoPortada) evento.preventDefault();

    });

    document.getElementById(
        "buscar-proyecto"
    ).addEventListener("input", mostrarBiblioteca);

    document.getElementById(
        "filtro-proyectos"
    ).addEventListener("change", mostrarBiblioteca);

    document.getElementById(
        "formulario-proyecto"
    ).addEventListener("submit", guardarProyecto);

    document.getElementById(
        "quitar-portada"
    ).addEventListener("click", () => {

        if (procesandoPortada) return;

        portadaSeleccionada = "";

        document.getElementById(
            "archivo-portada"
        ).value = "";

        mostrarPortada();

    });


    // SELECCIONAR IMAGEN

    const archivoPortada =
        document.getElementById("archivo-portada");

    archivoPortada.addEventListener("change", async () => {

        const archivo = archivoPortada.files[0];

        if (!archivo) return;

        const formatos = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!formatos.includes(archivo.type)) {

            mostrarNotificacion(
                "Selecciona una imagen PNG, JPG o WebP."
            );

            return;

        }

        if (archivo.size > 15 * 1024 * 1024) {

            mostrarNotificacion(
                "La portada no debe superar los 15 MB."
            );

            return;

        }

        procesandoPortada = true;

        archivoPortada.disabled = true;

        const botonGuardar =
            document.getElementById("guardar-proyecto");

        botonGuardar.disabled = true;

        try {

            portadaSeleccionada =
                await procesarPortada(archivo);

            mostrarPortada();

        } catch (error) {

            mostrarNotificacion(
                "No se pudo cargar la portada."
            );

        } finally {

            procesandoPortada = false;

            botonGuardar.disabled = false;

            archivoPortada.disabled = false;

        }

    });


    // CERRAR MENUS AL PULSAR FUERA

    document.addEventListener("click", evento => {

        document.querySelectorAll(
            ".menu-libro[open]"
        ).forEach(menu => {

            if (!menu.contains(evento.target)) {

                menu.open = false;

            }

        });

    });

    cargarBiblioteca();

}


// ARRANCAR BIBLIOTECA

document.addEventListener(
    "DOMContentLoaded",
    iniciarBiblioteca
);

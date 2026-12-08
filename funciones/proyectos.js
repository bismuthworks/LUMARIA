
// VARIABLES DEL PROYECTO

let proyectoActual = null;
let seccionActual = "resumen";
let versionVistaProyecto = 0;


// HERRAMIENTAS DISPONIBLES

const herramientasProyecto = [

    {
        id: "resumen",
        nombre: "Resumen",
        icono: "layout-dashboard"
    },

    {
        id: "escritura",
        nombre: "Escritura",
        icono: "file-text",
        descripcion: "Historias, capitulos y escenas."
    },

    {
        id: "personajes",
        nombre: "Personajes",
        icono: "users",
        descripcion: "Dale vida a tus protagonistas."
    },

    {
        id: "muro-creativo",
        nombre: "Muro creativo",
        icono: "sticky-note",
        descripcion: "Ideas, notas y bocetos."
    },

    {
        id: "disenos",
        nombre: "Diseños",
        icono: "palette",
        descripcion: "Tu futuro espacio artistico."
    },

    {
        id: "exportar",
        nombre: "Exportar",
        icono: "download"
    },

    {
        id: "ajustes",
        nombre: "Ajustes",
        icono: "settings"
    }

];


// ABRIR UN LIBRO

async function abrirProyecto(id) {

    try {

        const proyecto = await obtenerElemento(
            "proyectos",
            id
        );

        if (!proyecto) {

            mostrarNotificacion(
                "No encontramos este proyecto."
            );

            return;
        }

        proyectoActual = proyecto;

        document.querySelector(
            ".cabecera-biblioteca"
        ).hidden = true;

        document.getElementById(
            "biblioteca"
        ).hidden = true;

        crearEspacioProyecto();

        await navegarProyecto("resumen");

        window.scrollTo(0, 0);

    } catch (error) {

        console.error(error);

        mostrarNotificacion(
            "No se pudo abrir el proyecto."
        );

    }

}


// CREAR LA INTERFAZ PRINCIPAL

function crearEspacioProyecto() {

    let espacio = document.getElementById(
        "espacio-proyecto"
    );

    if (!espacio) {

        espacio = document.createElement("section");

        espacio.id = "espacio-proyecto";
        espacio.className = "espacio-proyecto";

        document.getElementById(
            "contenido-principal"
        ).appendChild(espacio);

    }

    espacio.hidden = false;

    espacio.innerHTML = `

        <aside class="menu-proyecto">

            <button class="volver-biblioteca"
                    id="volver-biblioteca">

                <i data-lucide="arrow-left"></i>

                Mi biblioteca

            </button>

            <div class="nombre-menu-proyecto">

                ${escaparTexto(proyectoActual.nombre)}

            </div>

            ${herramientasProyecto.map(herramienta => `

                <button data-seccion="${herramienta.id}">

                    <i data-lucide="${herramienta.icono}"></i>

                    ${herramienta.nombre}

                </button>

            `).join("")}

            <div class="firma-proyecto">
                BISMUTH WORKS
            </div>

        </aside>

        <div id="area-proyecto"
             class="area-proyecto">

        </div>

    `;

    document.getElementById(
        "volver-biblioteca"
    ).addEventListener("click", volverBiblioteca);

    espacio.querySelectorAll(
        "[data-seccion]"
    ).forEach(boton => {

        boton.addEventListener("click", () => {

            navegarProyecto(boton.dataset.seccion);

        });

    });

    actualizarIconos();

}


// REGRESAR A LA BIBLIOTECA

async function volverBiblioteca() {

    if (typeof cerrarEditorDocumento === "function") {

    if (!await cerrarEditorDocumento()) return;

}

    versionVistaProyecto++;

    proyectoActual = null;
    seccionActual = "resumen";

    const espacio = document.getElementById(
        "espacio-proyecto"
    );

    if (espacio) {

        espacio.hidden = true;

    }

    document.querySelector(
        ".cabecera-biblioteca"
    ).hidden = false;

    document.getElementById(
        "biblioteca"
    ).hidden = false;

    await cargarBiblioteca();

    window.scrollTo(0, 0);

}


// NAVEGACION ENTRE HERRAMIENTAS

async function navegarProyecto(seccion) {

    if (typeof cerrarEditorDocumento === "function") {

    if (!await cerrarEditorDocumento()) return;

}

    if (!proyectoActual) return;

    const herramienta = herramientasProyecto.find(
        elemento => elemento.id === seccion
    );

    if (!herramienta) return;

    seccionActual = seccion;

    const version = ++versionVistaProyecto;

    document.querySelectorAll(
        ".menu-proyecto [data-seccion]"
    ).forEach(boton => {

        boton.classList.toggle(
            "activo",
            boton.dataset.seccion === seccion
        );

    });

    try {

        switch (seccion) {

            case "resumen":

                await mostrarResumenProyecto(version);

                break;

            case "escritura":

                if (typeof mostrarEscritura === "function") {

                    await mostrarEscritura();

                } else {

                    mostrarModuloPendiente(herramienta);

                }

                break;

            case "personajes":

                if (typeof mostrarPersonajes === "function") {

                    await mostrarPersonajes();

                } else {

                    mostrarModuloPendiente(herramienta);

                }

                break;

            case "muro-creativo":

                if (typeof mostrarMuroCreativo === "function") {

                    await mostrarMuroCreativo();

                } else {

                    mostrarModuloPendiente(herramienta);

                }

                break;

            case "exportar":

                if (typeof mostrarExportacion === "function") {

                    await mostrarExportacion();

                } else {

                    mostrarModuloPendiente(herramienta);

                }

                break;

            case "ajustes":

                abrirModalProyecto(proyectoActual);

                break;

            default:

                mostrarModuloPendiente(herramienta);

        }

    } catch (error) {

        console.error(error);

        mostrarNotificacion(
            "No se pudo cargar esta herramienta."
        );

    }

    actualizarIconos();

}


// OBTENER DATOS DE UN SOLO PROYECTO

async function obtenerDatosProyecto(almacen, id) {

    const elementos = await obtenerElementos(almacen);

    return elementos.filter(elemento => {

        return elemento.proyectoId === id;

    });

}


// MOSTRAR EL RESUMEN DEL LIBRO

async function mostrarResumenProyecto(version) {

    const proyecto = proyectoActual;

    const [documentos, personajes, notas] =
        await Promise.all([

            obtenerDatosProyecto(
                "documentos", proyecto.id
            ),

            obtenerDatosProyecto(
                "personajes", proyecto.id
            ),

            obtenerDatosProyecto(
                "notas", proyecto.id
            )

        ]);

    if (
        version !== versionVistaProyecto ||
        proyectoActual?.id !== proyecto.id
    ) return;

    const area = document.getElementById(
        "area-proyecto"
    );

    const cantidades = {

        escritura: documentos.length + " documentos",

        personajes: personajes.length + " personajes",

        "muro-creativo": notas.length + " notas",

        disenos: "Proximamente"

    };

    const tarjetas = herramientasProyecto.filter(
        herramienta => [

            "escritura",
            "personajes",
            "muro-creativo",
            "disenos"

        ].includes(herramienta.id)
    );

    area.innerHTML = `

        <section class="portada-proyecto"
                 id="portada-proyecto">

            <button class="boton-icono editar-portada-proyecto"
                    id="editar-proyecto-interior"
                    title="Editar proyecto"
                    aria-label="Editar proyecto">

                <i data-lucide="pencil"></i>

            </button>

            <span class="etiqueta">

                ${escaparTexto(proyecto.tipo)}

            </span>

            <h1>

                ${escaparTexto(proyecto.nombre)}

            </h1>

            <p>

                ${escaparTexto(
                    proyecto.descripcion ||
                    "Un universo lleno de posibilidades."
                )}

            </p>

        </section>


        <div class="titulo-area-proyecto">

            <h2>Tu espacio de trabajo</h2>

        </div>


        <div class="herramientas-proyecto">

            ${tarjetas.map(herramienta => `

                <button class="tarjeta-herramienta"
                        data-herramienta="${herramienta.id}">

                    <i class="flecha-herramienta"
                       data-lucide="arrow-up-right"></i>

                    <div class="icono-herramienta">

                        <i data-lucide="${herramienta.icono}"></i>

                    </div>

                    <h3>${herramienta.nombre}</h3>

                    <p>${herramienta.descripcion}</p>

                    <small>
                        ${cantidades[herramienta.id]}
                    </small>

                </button>

            `).join("")}

        </div>


        <div class="titulo-area-proyecto">

            <h2>Documentos recientes</h2>

            <button id="ver-documentos"
                    class="boton boton-secundario">

                Ver todos

            </button>

        </div>


        <div id="documentos-recientes"
             class="documentos-recientes">

        </div>

    `;


    // COLOCAR PORTADA PERSONALIZADA

    if (proyecto.portada) {

        document.getElementById(
            "portada-proyecto"
        ).style.backgroundImage = `

            linear-gradient(
                to top,
                rgba(20, 20, 30, 0.95),
                rgba(20, 20, 30, 0.15)
            ),

            url("${proyecto.portada}")

        `;

    }


    // ACTIVAR TARJETAS

    area.querySelectorAll(
        "[data-herramienta]"
    ).forEach(tarjeta => {

        tarjeta.addEventListener("click", () => {

            navegarProyecto(
                tarjeta.dataset.herramienta
            );

        });

    });


    // EDITAR PROYECTO

    document.getElementById(
        "editar-proyecto-interior"
    ).addEventListener("click", () => {

        abrirModalProyecto(proyectoActual);

    });


    // VER DOCUMENTOS

    document.getElementById(
        "ver-documentos"
    ).addEventListener("click", () => {

        navegarProyecto("escritura");

    });

    mostrarDocumentosRecientes(documentos);

    actualizarIconos();

}


// MOSTRAR DOCUMENTOS RECIENTES

function mostrarDocumentosRecientes(documentos) {

    const contenedor = document.getElementById(
        "documentos-recientes"
    );

    if (!documentos.length) {

        contenedor.innerHTML = `

            <div class="recientes-vacio">

                <i data-lucide="file-plus"></i>

                <p>Todavia no tienes documentos.</p>

                <button id="crear-primer-documento"
                        class="boton boton-secundario">

                    Comenzar a escribir

                </button>

            </div>

        `;

        document.getElementById(
            "crear-primer-documento"
        ).addEventListener("click", () => {

            navegarProyecto("escritura");

        });

        return;

    }

    const recientes = [...documentos]

        .sort((a, b) => {

            return new Date(b.fechaModificacion) -
                   new Date(a.fechaModificacion);

        })

        .slice(0, 5);

    contenedor.innerHTML = "";

    recientes.forEach(documento => {

        const boton = document.createElement("button");

        boton.className = "documento-reciente";

        boton.innerHTML = `

            <i data-lucide="file-text"></i>

            <span>
                ${escaparTexto(documento.nombre)}
            </span>

            <small>
                ${formatearFecha(
                    documento.fechaModificacion
                )}
            </small>

        `;

        boton.addEventListener("click", () => {

            if (typeof abrirDocumento === "function") {

                abrirDocumento(documento.id);

            } else {

                navegarProyecto("escritura");

            }

        });

        contenedor.appendChild(boton);

    });

}


// MOSTRAR HERRAMIENTAS EN DESARROLLO

function mostrarModuloPendiente(herramienta) {

    const area = document.getElementById(
        "area-proyecto"
    );

    area.innerHTML = `

        <section class="modulo-pendiente">

            <div class="icono-herramienta">

                <i data-lucide="${herramienta.icono}"></i>

            </div>

            <span class="etiqueta">

                PROXIMAMENTE

            </span>

            <h1>${herramienta.nombre}</h1>

            <p>

                Estamos preparando este espacio
                para que puedas llevar tu creatividad
                mucho mas lejos.

            </p>

            <button id="regresar-resumen"
                    class="boton boton-secundario">

                <i data-lucide="arrow-left"></i>

                Volver al resumen

            </button>

        </section>

    `;

    document.getElementById(
        "regresar-resumen"
    ).addEventListener("click", () => {

        navegarProyecto("resumen");

    });

    actualizarIconos();

}


// ACTUALIZAR EL PROYECTO TRAS EDITARLO

async function actualizarProyectoAbierto() {

    if (!proyectoActual) return;

    const id = proyectoActual.id;

    const actualizado = await obtenerElemento(
        "proyectos",
        id
    );

    if (!actualizado || proyectoActual?.id !== id) return;

    proyectoActual = actualizado;

    crearEspacioProyecto();

    await navegarProyecto("resumen");

}

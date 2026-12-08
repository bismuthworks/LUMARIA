
// VARIABLES DEL ARCHIVADOR

let carpetaActual = null;
let proyectoArchivador = null;
let carpetasEscritura = [];
let documentosEscritura = [];
let versionArchivador = 0;


// ABRIR HERRAMIENTA DE ESCRITURA

async function mostrarEscritura() {

    if (!proyectoActual) return;

    const idProyecto = proyectoActual.id;
    const version = ++versionArchivador;

    if (proyectoArchivador !== idProyecto) {

        carpetaActual = null;
        proyectoArchivador = idProyecto;

    }

    const [carpetas, documentos] = await Promise.all([

        obtenerDatosProyecto("carpetas", idProyecto),

        obtenerDatosProyecto("documentos", idProyecto)

    ]);

    if (
        proyectoActual?.id !== idProyecto ||
        seccionActual !== "escritura" ||
        version !== versionArchivador
    ) return;

    carpetasEscritura = carpetas;
    documentosEscritura = documentos;

    const area = document.getElementById("area-proyecto");

    area.innerHTML = `

        <div class="encabezado-escritura">

            <span class="etiqueta">
                TU UNIVERSO EN PALABRAS
            </span>

            <h1>Escritura</h1>

            <p>
                Organiza tus historias, capitulos y escenas.
            </p>

        </div>

        <div class="acciones-escritura">

            <button id="nuevo-documento"
                    class="boton boton-principal">

                <i data-lucide="file-plus"></i>
                Nuevo documento

            </button>

            <button id="nueva-carpeta"
                    class="boton boton-secundario">

                <i data-lucide="folder-plus"></i>
                Nueva carpeta

            </button>

            <button id="importar-documento"
                    class="boton boton-secundario">

                <i data-lucide="upload"></i>
                Importar Word

            </button>

        </div>

        <div class="buscador-escritura">

            <i data-lucide="search"></i>

            <input type="search"
                   id="buscar-archivo"
                   placeholder="Buscar documentos y carpetas...">

        </div>

        <div id="ruta-escritura"
             class="ruta-escritura"></div>

        <div id="archivos-escritura"
             class="archivos-escritura"></div>

    `;

    document.getElementById(
        "nuevo-documento"
    ).onclick = () => crearArchivo("documentos");

    document.getElementById(
        "nueva-carpeta"
    ).onclick = () => crearArchivo("carpetas");

    document.getElementById(
        "buscar-archivo"
    ).oninput = mostrarArchivos;

    document.getElementById(
        "importar-documento"
    ).onclick = () => {

        if (typeof importarDocumentoWord === "function") {

            importarDocumentoWord();

        } else {

            mostrarNotificacion(
                "La importacion de Word estara disponible pronto."
            );

        }

    };

    mostrarRutaEscritura();
    mostrarArchivos();
    actualizarIconos();

}


// MOSTRAR RUTA DE CARPETAS

function mostrarRutaEscritura() {

    const ruta = document.getElementById("ruta-escritura");

    ruta.innerHTML = "";

    const niveles = [];

    let id = carpetaActual;

    while (id) {

        const carpeta = carpetasEscritura.find(
            elemento => elemento.id === id
        );

        if (!carpeta) break;

        niveles.unshift(carpeta);

        id = carpeta.carpetaId;

    }

    const raiz = document.createElement("button");

    raiz.innerHTML = `
        <i data-lucide="folder-open"></i>
        Mis documentos
    `;

    raiz.onclick = () => entrarCarpeta(null);

    ruta.appendChild(raiz);

    niveles.forEach(carpeta => {

        const separador = document.createElement("span");

        separador.textContent = "/";

        ruta.appendChild(separador);

        const boton = document.createElement("button");

        boton.textContent = carpeta.nombre;

        boton.onclick = () => entrarCarpeta(carpeta.id);

        ruta.appendChild(boton);

    });

    actualizarIconos();

}


// ENTRAR A UNA CARPETA

function entrarCarpeta(id) {

    carpetaActual = id;

    document.getElementById("buscar-archivo").value = "";

    mostrarRutaEscritura();
    mostrarArchivos();

}


// MOSTRAR ARCHIVOS

function mostrarArchivos() {

    const contenedor = document.getElementById(
        "archivos-escritura"
    );

    const busqueda = document.getElementById(
        "buscar-archivo"
    ).value.toLowerCase().trim();

    contenedor.innerHTML = "";

    const coincide = elemento => {

        const nombreCoincide = elemento.nombre
            .toLowerCase()
            .includes(busqueda);

        return nombreCoincide && (
            busqueda ||
            elemento.carpetaId === carpetaActual
        );

    };

    const carpetas = carpetasEscritura.filter(coincide);

    const documentos = documentosEscritura.filter(coincide);

    carpetas.sort((a, b) =>
        a.nombre.localeCompare(b.nombre)
    );

    documentos.sort((a, b) =>
        a.nombre.localeCompare(b.nombre)
    );

    carpetas.forEach(carpeta => {

        contenedor.appendChild(
            crearTarjetaArchivo(carpeta, "carpetas")
        );

    });

    documentos.forEach(documento => {

        contenedor.appendChild(
            crearTarjetaArchivo(documento, "documentos")
        );

    });

    if (!carpetas.length && !documentos.length) {

        contenedor.innerHTML = `

            <div class="archivador-vacio">

                <i data-lucide="folder-open"></i>

                <h3>
                    ${busqueda
                        ? "No encontramos archivos"
                        : "Una historia por comenzar"}
                </h3>

                <p>
                    ${busqueda
                        ? "Prueba con otro nombre."
                        : "Crea documentos o carpetas para organizar tus ideas."}
                </p>

            </div>

        `;

    }

    actualizarIconos();

}


// CREAR TARJETAS

function crearTarjetaArchivo(archivo, almacen) {

    const esCarpeta = almacen === "carpetas";

    const tarjeta = document.createElement("article");

    tarjeta.className = "tarjeta-archivo";

    tarjeta.innerHTML = `

        <button class="abrir-archivo">

            ${esCarpeta ? `

                <div class="vista-carpeta">

                    <i data-lucide="folder"></i>

                </div>

            ` : `

                <div class="vista-documento">

                    <strong>
                        ${escaparTexto(archivo.nombre)}
                    </strong>

                    <p>
                        ${escaparTexto(
                            archivo.textoPlano ||
                            "Documento sin contenido."
                        )}
                    </p>

                </div>

            `}

            <div class="informacion-archivo">

                <h3>${escaparTexto(archivo.nombre)}</h3>

                <small>
                    ${esCarpeta ? "Carpeta" : "Documento"}
                </small>

            </div>

        </button>

        <details class="menu-libro">

            <summary aria-label="Opciones del archivo">
                <i data-lucide="ellipsis"></i>
            </summary>

            <div class="opciones-libro">

                <button data-accion="renombrar">
                    <i data-lucide="pencil"></i>
                    Renombrar
                </button>

                <button data-accion="mover">
                    <i data-lucide="folder-input"></i>
                    Mover
                </button>

                ${esCarpeta ? "" : `

                    <button data-accion="duplicar">
                        <i data-lucide="copy"></i>
                        Duplicar
                    </button>

                `}

                <button data-accion="eliminar"
                        class="eliminar-libro">

                    <i data-lucide="trash-2"></i>
                    Eliminar

                </button>

            </div>

        </details>

    `;

    tarjeta.querySelector(".abrir-archivo").onclick = () => {

        if (esCarpeta) {

            entrarCarpeta(archivo.id);

        } else {

            abrirDocumento(archivo.id);

        }

    };

    tarjeta.querySelectorAll("[data-accion]").forEach(boton => {

        boton.onclick = () => {

            tarjeta.querySelector("details").open = false;

            ejecutarAccionArchivo(
                boton.dataset.accion,
                archivo,
                almacen
            ).catch(error => {

                console.error(error);

                mostrarNotificacion(
                    "No se pudo completar la operacion."
                );

            });

        };

    });

    return tarjeta;

}


// VENTANA PARA SOLICITAR NOMBRES

function solicitarNombreArchivo(titulo, valor = "") {

    return new Promise(resolver => {

        const modal = document.createElement("dialog");

        modal.className = "modal-archivo";

        modal.innerHTML = `

            <form>

                <h2>${escaparTexto(titulo)}</h2>

                <label for="nombre-archivo-modal">
                    Nombre
                </label>

                <input id="nombre-archivo-modal"
                       maxlength="100"
                       required
                       autocomplete="off">

                <div class="acciones-modal">

                    <button type="button"
                            class="boton boton-secundario">

                        Cancelar

                    </button>

                    <button type="submit"
                            class="boton boton-principal">

                        Guardar

                    </button>

                </div>

            </form>

        `;

        document.body.appendChild(modal);

        const entrada = modal.querySelector("input");

        entrada.value = valor;

        let resultado = null;

        modal.querySelector("form").onsubmit = evento => {

            evento.preventDefault();

            if (!entrada.value.trim()) return;

            resultado = entrada.value.trim();

            modal.close();

        };

        modal.querySelector(
            'button[type="button"]'
        ).onclick = () => modal.close();

        modal.addEventListener("close", () => {

            modal.remove();

            resolver(resultado);

        }, { once: true });

        modal.showModal();

        entrada.focus();
        entrada.select();

    });

}


// CREAR DOCUMENTOS Y CARPETAS

async function crearArchivo(almacen) {

    const proyectoId = proyectoActual.id;
    const destino = carpetaActual;

    const esCarpeta = almacen === "carpetas";

    const nombre = await solicitarNombreArchivo(

        esCarpeta
            ? "Nueva carpeta"
            : "Nuevo documento"

    );

    if (!nombre || proyectoActual?.id !== proyectoId) return;

    const fecha = new Date().toISOString();

    const archivo = {

        id: generarId(),

        proyectoId: proyectoId,

        carpetaId: destino,

        nombre: nombre,

        fechaCreacion: fecha,

        fechaModificacion: fecha

    };

    if (!esCarpeta) {

        archivo.contenido = "";
        archivo.textoPlano = "";

    }

    try {

        await guardarElemento(almacen, archivo);

        await mostrarEscritura();

        mostrarNotificacion(
            esCarpeta
                ? "Carpeta creada."
                : "Documento creado."
        );

    } catch (error) {

        console.error(error);

        mostrarNotificacion(
            "No se pudo crear el archivo."
        );

    }

}


// ACCIONES DE LOS ARCHIVOS

async function ejecutarAccionArchivo(accion, archivo, almacen) {

    const fecha = new Date().toISOString();

    switch (accion) {

        case "renombrar": {

            const nombre = await solicitarNombreArchivo(
                "Renombrar archivo",
                archivo.nombre
            );

            if (!nombre) return;

            await guardarElemento(almacen, {

                ...archivo,

                nombre: nombre,

                fechaModificacion: fecha

            });

            break;

        }

        case "duplicar": {

            await guardarElemento(almacen, {

                ...archivo,

                id: generarId(),

                nombre: archivo.nombre + " (copia)",

                fechaCreacion: fecha,

                fechaModificacion: fecha

            });

            break;

        }

        case "mover": {

            await moverArchivo(archivo, almacen);

            break;

        }

        case "eliminar": {

            if (almacen === "carpetas") {

                const contieneArchivos = [

                    ...carpetasEscritura,
                    ...documentosEscritura

                ].some(elemento =>

                    elemento.carpetaId === archivo.id

                );

                if (contieneArchivos) {

                    mostrarNotificacion(
                        "Vacia la carpeta antes de eliminarla."
                    );

                    return;

                }

            }

            if (!confirm(
                '¿Eliminar "' + archivo.nombre + '"?'
            )) return;

            await eliminarElemento(almacen, archivo.id);

            break;

        }

    }

    await mostrarEscritura();

}


// OBTENER SUBCARPETAS

function obtenerSubcarpetas(id) {

    const resultado = new Set();

    function recorrer(padre) {

        carpetasEscritura.forEach(carpeta => {

            if (
                carpeta.carpetaId === padre &&
                !resultado.has(carpeta.id)
            ) {

                resultado.add(carpeta.id);

                recorrer(carpeta.id);

            }

        });

    }

    recorrer(id);

    return resultado;

}


// MOVER ARCHIVOS

async function moverArchivo(archivo, almacen) {

    const excluidas = almacen === "carpetas"
        ? obtenerSubcarpetas(archivo.id)
        : new Set();

    if (almacen === "carpetas") {

        excluidas.add(archivo.id);

    }

    const modal = document.createElement("dialog");

    modal.className = "modal-archivo";

    modal.innerHTML = `

        <form>

            <h2>Mover archivo</h2>

            <label for="destino-archivo">
                Selecciona una carpeta
            </label>

            <select id="destino-archivo">

                <option value="">
                    Mis documentos
                </option>

            </select>

            <div class="acciones-modal">

                <button type="button"
                        class="boton boton-secundario">

                    Cancelar

                </button>

                <button type="submit"
                        class="boton boton-principal">

                    Mover aqui

                </button>

            </div>

        </form>

    `;

    const selector = modal.querySelector("select");

    carpetasEscritura.forEach(carpeta => {

        if (excluidas.has(carpeta.id)) return;

        const opcion = document.createElement("option");

        opcion.value = carpeta.id;

        opcion.textContent = carpeta.nombre;

        selector.appendChild(opcion);

    });

    selector.value = archivo.carpetaId || "";

    document.body.appendChild(modal);

    const destino = await new Promise(resolver => {

        let resultado;

        modal.querySelector("form").onsubmit = evento => {

            evento.preventDefault();

            resultado = selector.value || null;

            modal.close();

        };

        modal.querySelector(
            'button[type="button"]'
        ).onclick = () => modal.close();

        modal.addEventListener("close", () => {

            modal.remove();

            resolver(resultado);

        }, { once: true });

        modal.showModal();

    });

    if (destino === undefined) return;

    await guardarElemento(almacen, {

        ...archivo,

        carpetaId: destino,

        fechaModificacion: new Date().toISOString()

    });

    mostrarNotificacion("Archivo movido.");

}


// ABRIR DOCUMENTO EN EL EDITOR

async function abrirDocumento(id) {

    await mostrarEditorDocumento(id);

}
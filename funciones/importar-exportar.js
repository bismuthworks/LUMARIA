// IMPORTACIÓN DE DOCUMENTOS WORD

async function convertirWordAHTML(archivo) {

    if (!archivo) {
        throw new Error("No se seleccionó ningún archivo.");
    }

    if (!archivo.name.toLowerCase().endsWith(".docx")) {
        throw new Error("Selecciona un documento .docx");
    }

    const contenido = await archivo.arrayBuffer();

    const resultado = await mammoth.convertToHtml({
        arrayBuffer: contenido
    });

    return resultado.value;
}


// SELECCIONAR ARCHIVO WORD

function seleccionarArchivoWord() {

    return new Promise((resolve) => {

        const input = document.createElement("input");

        input.type = "file";
        input.accept = ".docx";

        input.onchange = () => {
            resolve(input.files[0] || null);
        };

        input.oncancel = () => {
            resolve(null);
        };

        input.click();

    });

}

// IMPORTAR DOCUMENTO A LUMARIA

async function importarDocumentoWord() {

    if (!proyectoActual) return;

    const proyectoId = proyectoActual.id;
    const destino = carpetaActual;

    try {

        const archivo = await seleccionarArchivoWord();

        if (!archivo) return;

        mostrarNotificacion("Importando documento Word...");

        const contenido = await convertirWordAHTML(archivo);

        // Limpiar contenido HTML importado

        const temporal = document.createElement("template");

        temporal.innerHTML = contenido;

        temporal.content.querySelectorAll(
            "script, iframe, object, embed, style, link, meta, form, svg, math"
        ).forEach(elemento => elemento.remove());

        temporal.content.querySelectorAll("*").forEach(elemento => {

            for (const atributo of [...elemento.attributes]) {

                const nombre = atributo.name.toLowerCase();
                const valor = atributo.value.trim();

                if (
                    nombre.startsWith("on") ||
                    nombre === "srcdoc" ||
                    (
                        ["href", "src", "xlink:href"].includes(nombre) &&
                        /^(javascript|vbscript|file):/i.test(valor)
                    )
                ) {
                    elemento.removeAttribute(atributo.name);
                }

            }

        });

        if (proyectoActual?.id !== proyectoId) return;

        const fecha = new Date().toISOString();

        const documento = {

            id: generarId(),

            proyectoId: proyectoId,

            carpetaId: destino,

            nombre: archivo.name.replace(/\.docx$/i, ""),

            fechaCreacion: fecha,

            fechaModificacion: fecha,

            contenido: temporal.innerHTML,

            textoPlano: temporal.content.textContent || ""

        };

        await guardarElemento("documentos", documento);

        await mostrarEscritura();

        mostrarNotificacion(
            "Documento Word importado correctamente."
        );

    } catch (error) {

        console.error("Error al importar Word:", error);

        mostrarNotificacion(
            "No se pudo importar el documento Word."
        );

    }

}

// EXPORTAR DOCUMENTO A WORD

async function exportarDocumentoWord(nombre, contenido) {

    try {

        const {
            Document,
            Packer,
            Paragraph,
            TextRun
        } = window.docx;

        const contenedor = document.createElement("div");

        contenedor.innerHTML = contenido;

        const parrafos = [];

        function convertirTexto(nodo, formato = {}) {

            if (nodo.nodeType === Node.TEXT_NODE) {

                return [
                    new TextRun({
                        text: nodo.textContent,
                        ...formato
                    })
                ];

            }

            if (nodo.nodeType !== Node.ELEMENT_NODE) {
                return [];
            }

            const etiqueta = nodo.tagName.toLowerCase();

            const estilo = { ...formato };

            if (etiqueta === "strong" || etiqueta === "b") {
                estilo.bold = true;
            }

            if (etiqueta === "em" || etiqueta === "i") {
                estilo.italics = true;
            }

            if (etiqueta === "u") {
                estilo.underline = {};
            }

            if (["s", "strike", "del"].includes(etiqueta)) {
                estilo.strike = true;
            }

            if (nodo.style.fontSize) {

                const valor = parseFloat(nodo.style.fontSize);

                estilo.size = Math.round(
                    nodo.style.fontSize.endsWith("px")
                        ? valor * 1.5
                        : valor * 2
                );

            }

            if (nodo.style.fontFamily) {
                estilo.font = nodo.style.fontFamily
                    .split(",")[0]
                    .replace(/['"]/g, "");
            }

            if (nodo.style.fontWeight === "bold") {
                estilo.bold = true;
            }

            if (nodo.style.fontStyle === "italic") {
                estilo.italics = true;
            }

            if (etiqueta === "br") {
                return [new TextRun({ break: 1 })];
            }

            return Array.from(nodo.childNodes)
                .flatMap(hijo => convertirTexto(hijo, estilo));

        }

        function agregarParrafos(nodo) {

            if (nodo.nodeType === Node.TEXT_NODE) {

                if (nodo.textContent.trim()) {

                    parrafos.push(
                        new Paragraph({
                            children: convertirTexto(nodo)
                        })
                    );

                }

                return;

            }

            if (nodo.nodeType !== Node.ELEMENT_NODE) return;

            const etiqueta = nodo.tagName.toLowerCase();

            if (["div", "ul", "ol", "section"].includes(etiqueta)) {

                Array.from(nodo.childNodes)
                    .forEach(agregarParrafos);

                return;

            }

            const opciones = {
                children: convertirTexto(nodo)
            };

            if (nodo.style.textAlign) {
                opciones.alignment = nodo.style.textAlign;
            }

            if (/^h[1-6]$/.test(etiqueta)) {
                opciones.heading = "Heading" + etiqueta[1];
            }

            if (etiqueta === "li") {
                opciones.bullet = { level: 0 };
            }

            parrafos.push(new Paragraph(opciones));

        }

        Array.from(contenedor.childNodes)
            .forEach(agregarParrafos);

        if (parrafos.length === 0) {
            parrafos.push(new Paragraph(""));
        }

        const archivo = new Document({

            creator: "Lumaria - Bismuth Works",

            title: nombre,

            sections: [{
                children: parrafos
            }]

        });

        const blob = await Packer.toBlob(archivo);

        const url = URL.createObjectURL(blob);

        const enlace = document.createElement("a");

        enlace.href = url;

        enlace.download = nombre.replace(
            /[<>:"/\\|?*]/g, "_"
        ) + ".docx";

        document.body.appendChild(enlace);

        enlace.click();

        enlace.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);

        mostrarNotificacion("Documento Word descargado.");

    } catch (error) {

        console.error(error);

        mostrarNotificacion(
            "No se pudo exportar el documento."
        );

    }

}

// EXPORTAR PROYECTO COMPLETO DE LUMARIA

async function exportarProyectoLumaria() {

    if (!proyectoActual) return;

    const proyecto = { ...proyectoActual };
    const idProyecto = proyecto.id;

    try {

        mostrarNotificacion("Preparando proyecto...");

        const [
            carpetas,
            documentos,
            personajes,
            notas,
            listasMusicales
        ] = await Promise.all([

            obtenerDatosProyecto("carpetas", idProyecto),

            obtenerDatosProyecto("documentos", idProyecto),

            obtenerDatosProyecto("personajes", idProyecto),

            obtenerDatosProyecto("notas", idProyecto),

            obtenerDatosProyecto("listas-musicales", idProyecto)

        ]);

        const respaldo = {

            formato: "Lumaria",

            empresa: "Bismuth Works",

            version: 1,

            fechaExportacion: new Date().toISOString(),

            proyecto: proyecto,

            datos: {

                carpetas,

                documentos,

                personajes,

                notas,

                listasMusicales

            }

        };

        const contenido = JSON.stringify(respaldo);

        const archivo = new Blob(
            [contenido],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(archivo);

        const enlace = document.createElement("a");

        enlace.href = url;

        enlace.download = (
            proyecto.nombre || "Proyecto"
        ).replace(/[<>:"/\\|?*]/g, "_") + ".lumaria";

        document.body.appendChild(enlace);

        enlace.click();

        enlace.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        mostrarNotificacion(
            "Proyecto exportado correctamente."
        );

    } catch (error) {

        console.error("Error al exportar proyecto:", error);

        mostrarNotificacion(
            "No se pudo exportar el proyecto."
        );

    }

}

// MOSTRAR IMPORTACIÓN Y EXPORTACIÓN

async function mostrarExportacion() {

    if (!proyectoActual) return;

    const area = document.getElementById("area-proyecto");

    area.innerHTML = `

        <section class="modulo-exportacion">

            <div class="encabezado-exportacion">

                <span>PROTEGE TUS UNIVERSOS</span>

                <h1>Importar y exportar</h1>

                <p>
                    Respalda, recupera y comparte
                    tus proyectos creativos.
                </p>

            </div>

            <div class="tarjetas-exportacion">

                <article class="tarjeta-exportacion">

                    <div class="icono-exportacion">
                        <i data-lucide="download"></i>
                    </div>

                    <h2>Exportar proyecto</h2>

                    <p>
                        Descarga una copia completa de tu
                        proyecto con sus documentos,
                        personajes, notas y dibujos.
                    </p>

                    <div class="formato-exportacion">

                        <i data-lucide="file-archive"></i>

                        Archivo .lumaria

                    </div>

                    <button
                        id="exportar-proyecto-completo"
                        class="boton boton-principal">

                        <i data-lucide="download"></i>

                        Descargar proyecto

                    </button>

                </article>

                <article class="tarjeta-exportacion">

                    <div class="icono-exportacion">
                        <i data-lucide="upload"></i>
                    </div>

                    <h2>Importar proyecto</h2>

                    <p>
                        Recupera un respaldo o incorpora
                        un proyecto compartido sin
                        reemplazar tus historias actuales.
                    </p>

                    <div class="formato-exportacion">

                        <i data-lucide="file-archive"></i>

                        Archivo .lumaria

                    </div>

                        <button
                          id="importar-proyecto-completo"
                          class="boton boton-principal">

                        <i data-lucide="upload"></i>

                        Seleccionar archivo

                    </button>

                </article>

            </div>

            <div class="aviso-exportacion">

                <i data-lucide="shield-check"></i>

                <p>
                    Tus archivos se procesan localmente.
                    Lumaria no envía tus proyectos
                    a servidores externos.
                </p>

            </div>

        </section>

    `;

    document.getElementById(
        "exportar-proyecto-completo"
    ).onclick = exportarProyectoLumaria;

    document.getElementById(
    "importar-proyecto-completo"
).onclick = importarProyectoLumaria;

    lucide.createIcons();

}

// SELECCIONAR ARCHIVO LUMARIA

function seleccionarArchivoLumaria() {

    return new Promise(resolve => {

        const input = document.createElement("input");

        input.type = "file";

        input.accept = ".lumaria";

        input.onchange = () => {

            resolve(input.files[0] || null);

        };

        input.oncancel = () => {

            resolve(null);

        };

        input.click();

    });

}

// PREPARAR PROYECTO IMPORTADO

function prepararProyectoImportado(respaldo) {

    if (
        respaldo?.formato !== "Lumaria" ||
        respaldo.version !== 1 ||
        !respaldo.proyecto?.id ||
        !respaldo.datos
    ) {
        throw new Error("Archivo Lumaria no válido.");
    }

    const almacenes = {

        carpetas: "carpetas",

        documentos: "documentos",

        personajes: "personajes",

        notas: "notas",

        listasMusicales: "listas-musicales"

    };

    const idOriginal = respaldo.proyecto.id;

    const nuevoId = crypto.randomUUID();

    const fecha = new Date().toISOString();

    const identificadores = new Map();

    identificadores.set(idOriginal, nuevoId);

    // VALIDAR Y GENERAR IDENTIFICADORES

    for (const clave of Object.keys(almacenes)) {

        const elementos = respaldo.datos[clave];

        if (!Array.isArray(elementos)) {

            throw new Error("Datos incompletos.");

        }

        for (const elemento of elementos) {

            if (
                !elemento?.id ||
                elemento.proyectoId !== idOriginal ||
                identificadores.has(elemento.id)
            ) {

                throw new Error("Datos de proyecto incorrectos.");

            }

            identificadores.set(
                elemento.id,
                crypto.randomUUID()
            );

        }

    }

    // CREAR COPIA DEL PROYECTO

    const proyecto = {

        ...respaldo.proyecto,

        id: nuevoId,

        nombre: respaldo.proyecto.nombre + " (importado)",

        fechaCreacion: fecha,

        fechaModificacion: fecha

    };

    const registros = {

        proyectos: [proyecto]

    };

    const idsCarpetas = new Set(
        respaldo.datos.carpetas.map(carpeta => carpeta.id)
    );

    // RECONSTRUIR RELACIONES INTERNAS

    for (const [clave, almacen] of Object.entries(almacenes)) {

        registros[almacen] = respaldo.datos[clave].map(elemento => {

            const copia = {

                ...elemento,

                id: identificadores.get(elemento.id),

                proyectoId: nuevoId

            };

            if ("carpetaId" in copia) {

                if (copia.carpetaId == null) {

                    copia.carpetaId = null;

                } else {

                    if (!idsCarpetas.has(copia.carpetaId)) {

                        throw new Error("Carpeta relacionada no válida.");

                    }

                    copia.carpetaId =
                        identificadores.get(copia.carpetaId);

                }

            }

            return copia;

        });

    }

    return registros;

}

// IMPORTAR PROYECTO COMPLETO

let importacionEnProceso = false;

async function importarProyectoLumaria() {

    if (importacionEnProceso) return;

    importacionEnProceso = true;

    try {

        const archivo = await seleccionarArchivoLumaria();

        if (!archivo) return;

        if (!archivo.name.toLowerCase().endsWith(".lumaria")) {

            throw new Error("Formato de archivo incorrecto.");

        }

        if (archivo.size > 100 * 1024 * 1024) {
    throw new Error("El archivo supera los 100 MB permitidos.");
}

        const contenido = await archivo.text();
        

        const respaldo = JSON.parse(contenido);

        const registros = prepararProyectoImportado(respaldo);

        if (typeof DOMPurify === "undefined") {

    throw new Error(
        "No se pudo cargar el sistema de seguridad."
    );

}

// PROTEGER DOCUMENTOS Y BIOGRAFÍAS

const contenidosImportados = [
    ...registros.documentos,
    ...registros.personajes
];

for (const elemento of contenidosImportados) {

    if (typeof elemento.contenido === "string") {

        elemento.contenido = DOMPurify.sanitize(
            elemento.contenido,
            {
                USE_PROFILES: { html: true }
            }
        );

    }

}

        const confirmar = await confirmarAccion({

    titulo: "¿Importar proyecto?",

    mensaje: "Importa únicamente archivos de confianza. Se creará una copia independiente en tu biblioteca sin modificar tus proyectos actuales.",

    textoBoton: "Importar proyecto"

});

        if (!confirmar) return;

        mostrarNotificacion("Importando proyecto...");

        await guardarProyectoImportado(registros);

        mostrarNotificacion(
    "Proyecto importado correctamente."
);

    } catch (error) {

        console.error("Error al importar proyecto:", error);

        mostrarNotificacion(
            "No se pudo importar el proyecto."
        );

    } finally {

        importacionEnProceso = false;

    }

}

// VARIABLES DEL EDITOR

let documentoEnEdicion = null;
let instanciaEditor = null;
let temporizadorEditor = null;
let colaGuardadoEditor = Promise.resolve();
let zoomEditor = 100;
let editorModificado = false;
let versionEditor = 0;


// ABRIR EDITOR

async function mostrarEditorDocumento(id, almacen = "documentos") {


    if (typeof tinymce === "undefined") {

        mostrarNotificacion(
            "No se encontro la libreria TinyMCE."
        );

        return;

    }

    if (!await cerrarEditorDocumento()) return;

    const version = ++versionEditor;
    const idProyecto = proyectoActual?.id;

    const documento = await obtenerElemento(
    almacen,
    id
);

    if (
        !documento ||
        documento.proyectoId !== idProyecto ||
        proyectoActual?.id !== idProyecto ||
        version !== versionEditor
    ) return;

    documentoEnEdicion = {
    ...documento,
    almacenEditor: almacen
};

    carpetaActual = documento.carpetaId || null;

    seccionActual = almacen === "personajes"
    ? "personajes"
    : "escritura";

    zoomEditor = 100;
    editorModificado = false;

    document.querySelectorAll(
        ".menu-proyecto [data-seccion]"
    ).forEach(boton => {

        boton.classList.toggle(
            "activo",
            boton.dataset.seccion === seccionActual
        );

    });

    const area = document.getElementById(
        "area-proyecto"
    );

    area.innerHTML = `

        <section class="editor-lumaria">

            <div class="cabecera-editor">

                <div class="titulo-editor">

                    <button id="volver-archivador"
                            class="boton-icono"
                            title="Volver a mis documentos">

                        <i data-lucide="arrow-left"></i>

                    </button>

                    <div>

                        <h1>
                            ${escaparTexto(documento.nombre)}
                        </h1>

                        <p>Editor de escritura de Lumaria</p>

                    </div>

                </div>

                <div class="acciones-editor">

                    <span id="estado-guardado"
                          class="estado-editor">

                        Guardado local

                    </span>

                    <button id="concentracion-editor"
                            class="boton boton-secundario">

                        <i data-lucide="maximize"></i>

                        Concentracion

                    </button>

                    <button id="guardar-editor"
                            class="boton boton-principal">

                        <i data-lucide="save"></i>

                        Guardar

                    </button>

                    <button id="descargar-word"
    class="boton boton-secundario">

    <i data-lucide="download"></i>

    Descargar Word

</button>

                </div>

            </div>

            <div class="superficie-editor">

                <textarea id="editor-documento"></textarea>

            </div>

            <div class="pie-editor">

                <span id="contador-editor">

                    0 palabras

                </span>

                <span>Lumaria Writer</span>

                <div class="controles-zoom">

                    <button id="reducir-editor"
                            title="Reducir zoom">

                        <i data-lucide="minus"></i>

                    </button>

                    <span id="porcentaje-editor">

                        100%

                    </span>

                    <button id="aumentar-editor"
                            title="Aumentar zoom">

                        <i data-lucide="plus"></i>

                    </button>

                </div>

            </div>

        </section>

    `;

    // BOTONES DEL EDITOR

    document.getElementById(
    "volver-archivador"
).onclick = async () => {

    const almacen = documentoEnEdicion?.almacenEditor;
    const id = documentoEnEdicion?.id;

    if (await cerrarEditorDocumento()) {

        if (almacen === "personajes") {

            await navegarProyecto("personajes");

            const personaje = await obtenerElemento(
                "personajes",
                id
            );

            if (personaje) {
                await editarPersonaje(personaje);
            }

        } else {

            await mostrarEscritura();

        }

    }

};

    document.getElementById(
        "guardar-editor"
    ).onclick = async () => {

        await guardarDocumentoEditor();

    };

    document.getElementById(
    "descargar-word"
).onclick = async () => {

    const editor = tinymce.get("editor-documento");

    if (!editor) return;

    await guardarDocumentoEditor();

    await exportarDocumentoWord(
        documento.nombre,
        editor.getContent()
    );

};

    document.getElementById(
        "concentracion-editor"
    ).onclick = () => {

        document.body.classList.toggle(
            "modo-concentracion"
        );

    };

    document.getElementById(
        "reducir-editor"
    ).onclick = () => cambiarZoomEditor(-10);

    document.getElementById(
        "aumentar-editor"
    ).onclick = () => cambiarZoomEditor(10);

    actualizarIconos();

    // INICIAR TINYMCE

    try {

        await tinymce.init({

            selector: "#editor-documento",

            license_key: "gpl",

            language: "es-MX",

            skin: "oxide-dark",

            content_css: "dark",

            height: 720,

            min_height: 400,

            resize: true,

            promotion: false,

            branding: false,

            statusbar: false,

            menubar: "file edit view insert format tools table",

            plugins: `
                lists
                advlist
                link
                image
                table
                wordcount
                searchreplace
                fullscreen
                charmap
                visualblocks
                code
                pagebreak
            `,

            toolbar: `
                undo redo |
                blocks fontfamily fontsize |
                bold italic underline strikethrough |
                forecolor backcolor |
                alignleft aligncenter alignright alignjustify |
                bullist numlist outdent indent |
                link image table |
                searchreplace removeformat fullscreen
            `,

            toolbar_mode: "sliding",

            font_family_formats: `
                Georgia=Georgia,serif;
                Arial=Arial,sans-serif;
                Times New Roman=Times New Roman,serif;
                Verdana=Verdana,sans-serif;
                Courier New=Courier New,monospace;
                Trebuchet MS=Trebuchet MS,sans-serif
            `,

            font_size_formats:
                "8pt 10pt 11pt 12pt 14pt 16pt 18pt 20pt 24pt 28pt 36pt 48pt 72pt",

            // ESTILO DEL PAPEL

            content_style: `

                html {
                    background: #17171f;
                    padding: 35px 20px;
                }

                body {
                    box-sizing: border-box;
                    background: #f6f0e4;
                    color: #403a34;

                    width: 100%;
                    max-width: 794px;
                    min-height: 1123px;

                    margin: 0 auto;
                    padding: clamp(24px, 7vw, 85px);

                    font-family: Georgia, serif;
                    font-size: 12pt;
                    line-height: 1.7;

                    overflow-wrap: anywhere;

                    box-shadow:
                        0 8px 35px rgba(0,0,0,0.25);
                }

                p {
                    margin: 0 0 12px;
                }

                img {
                    max-width: 100%;
                    height: auto;
                }

                table {
                    border-collapse: collapse;
                    max-width: 100%;
                }

                td, th {
                    border: 1px solid #b5aa98;
                    padding: 8px;
                }

                a {
                    color: #685091;
                }

                ::selection {
                    background: #d9c8f4;
                    color: #403a34;
                }

            `,

            // INSERTAR IMAGENES LOCALES

            file_picker_types: "image",

            automatic_uploads: false,

            file_picker_callback: (callback) => {

                const entrada = document.createElement(
                    "input"
                );

                entrada.type = "file";

                entrada.accept =
                    "image/png,image/jpeg,image/webp,image/gif";

                entrada.onchange = () => {

                    const archivo = entrada.files[0];

                    if (!archivo) return;

                    if (archivo.size > 5 * 1024 * 1024) {

                        mostrarNotificacion(
                            "La imagen debe pesar menos de 5 MB."
                        );

                        return;

                    }

                    const lector = new FileReader();

                    lector.onload = () => {

                        callback(lector.result, {

                            alt: archivo.name

                        });

                    };

                    lector.readAsDataURL(archivo);

                };

                entrada.click();

            },

            // EVENTOS DEL EDITOR

            setup: editor => {

                instanciaEditor = editor;

                editor.on("init", () => {

                    if (
                        version !== versionEditor ||
                        proyectoActual?.id !== idProyecto
                    ) {

                        editor.remove();

                        return;

                    }

                    editor.setContent(
                        documento.contenido || ""
                    );

                    editorModificado = false;

                    actualizarContadorEditor();

                    cambiarEstadoEditor(
                        "Guardado local"
                    );

                });

                editor.on(
                    "input change undo redo SetContent",
                    () => {

                        if (!editor.initialized) return;

                        editorModificado = true;

                        actualizarContadorEditor();

                        cambiarEstadoEditor(
                            "Cambios sin guardar..."
                        );

                        clearTimeout(temporizadorEditor);

                        temporizadorEditor = setTimeout(

                            guardarDocumentoEditor,

                            800

                        );

                    }
                );

                editor.addShortcut(
                    "meta+s",
                    "Guardar documento",
                    guardarDocumentoEditor
                );

            }

        });

    } catch (error) {

        console.error(error);

        mostrarNotificacion(
            "No se pudo iniciar el editor."
        );

    }

}


// CONTADOR DE PALABRAS

function actualizarContadorEditor() {

    if (!instanciaEditor?.initialized) return;

    const texto = instanciaEditor.getContent({

        format: "text"

    }).trim();

    const palabras = texto
        ? texto.split(/\s+/).length
        : 0;

    const contador = document.getElementById(
        "contador-editor"
    );

    if (contador) {

        contador.textContent =
            palabras + " palabras | " +
            texto.length + " caracteres";

    }

}


// ESTADO DEL GUARDADO

function cambiarEstadoEditor(mensaje) {

    const estado = document.getElementById(
        "estado-guardado"
    );

    if (estado) {

        estado.textContent = mensaje;

    }

}


// GUARDAR DOCUMENTO

async function guardarDocumentoEditor() {

    clearTimeout(temporizadorEditor);

    if (
        !instanciaEditor?.initialized ||
        !documentoEnEdicion
    ) return true;

    const editor = instanciaEditor;

    const datos = {

        ...documentoEnEdicion,

        contenido: editor.getContent(),

        textoPlano: editor.getContent({

            format: "text"

        }),

        fechaModificacion: new Date().toISOString()

    };

    cambiarEstadoEditor("Guardando...");

    // EVITAR GUARDADOS SIMULTANEOS

    const tarea = colaGuardadoEditor.then(async () => {

        try {

            const { almacenEditor, ...datosGuardar } = datos;

await guardarElemento(
    almacenEditor || "documentos",
    datosGuardar
);

            if (instanciaEditor === editor) {

                documentoEnEdicion = datos;

                if (editor.getContent() === datos.contenido) {

                    editorModificado = false;

                    cambiarEstadoEditor(
                        "Guardado local"
                    );

                }

            }

            return true;

        } catch (error) {

            console.error(error);

            cambiarEstadoEditor(
                "Error al guardar"
            );

            mostrarNotificacion(
                "No se pudieron guardar los cambios."
            );

            return false;

        }

    });

    colaGuardadoEditor = tarea;

    return await tarea;

}


// CONTROL DE ZOOM

function cambiarZoomEditor(cantidad) {

    if (!instanciaEditor?.initialized) return;

    zoomEditor = Math.min(

        150,

        Math.max(50, zoomEditor + cantidad)

    );

    instanciaEditor.getBody().style.zoom =
        zoomEditor / 100;

    document.getElementById(
        "porcentaje-editor"
    ).textContent = zoomEditor + "%";

}


// CERRAR EL EDITOR SIN PERDER CAMBIOS

async function cerrarEditorDocumento() {

    clearTimeout(temporizadorEditor);

    if (instanciaEditor) {

        if (instanciaEditor.initialized) {

            const guardado =
                await guardarDocumentoEditor();

            if (!guardado) return false;

        }

        instanciaEditor.remove();

        instanciaEditor = null;

    }

    versionEditor++;

    documentoEnEdicion = null;
    editorModificado = false;

    document.body.classList.remove(
        "modo-concentracion"
    );

    return true;

}


// ADVERTIR SI HAY CAMBIOS SIN GUARDAR

window.addEventListener("beforeunload", evento => {

    if (editorModificado) {

        evento.preventDefault();

        evento.returnValue = "";

    }

});

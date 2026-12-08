
// BASE DE DATOS DE LUMARIA

const nombreBaseDatos = "Lumaria";
const versionBaseDatos = 1;

let conexionBaseDatos;


// ABRIR BASE DE DATOS

function abrirBaseDatos() {

    if (conexionBaseDatos) {
        return conexionBaseDatos;
    }

    conexionBaseDatos = new Promise((resolver, rechazar) => {

        const solicitud = indexedDB.open(
            nombreBaseDatos,
            versionBaseDatos
        );

        solicitud.onupgradeneeded = () => {

            const base = solicitud.result;

            const almacenes = [
                "proyectos",
                "carpetas",
                "documentos",
                "personajes",
                "notas",
                "listas-musicales"
            ];

            almacenes.forEach(nombre => {

                if (!base.objectStoreNames.contains(nombre)) {

                    base.createObjectStore(nombre, {
                        keyPath: "id"
                    });

                }

            });

        };

        solicitud.onsuccess = () => {
            resolver(solicitud.result);
        };

        solicitud.onerror = () => {
            conexionBaseDatos = null;
            rechazar(solicitud.error);
        };

    });

    return conexionBaseDatos;

}


// OPERACIONES GENERALES

async function operarAlmacen(nombre, modo, operacion) {

    const base = await abrirBaseDatos();

    return new Promise((resolver, rechazar) => {

        const transaccion = base.transaction(nombre, modo);
        const almacen = transaccion.objectStore(nombre);

        const solicitud = operacion(almacen);

        transaccion.oncomplete = () => {
            resolver(solicitud.result);
        };

        transaccion.onerror = () => {
            rechazar(transaccion.error);
        };

        transaccion.onabort = () => {
            rechazar(transaccion.error);
        };

    });

}


// GUARDAR ELEMENTO

function guardarElemento(almacen, elemento) {

    return operarAlmacen(
        almacen,
        "readwrite",
        tabla => tabla.put(elemento)
    );

}


// OBTENER TODOS LOS ELEMENTOS

function obtenerElementos(almacen) {

    return operarAlmacen(
        almacen,
        "readonly",
        tabla => tabla.getAll()
    );

}


// OBTENER UN ELEMENTO

function obtenerElemento(almacen, id) {

    return operarAlmacen(
        almacen,
        "readonly",
        tabla => tabla.get(id)
    );

}


// ELIMINAR ELEMENTO

function eliminarElemento(almacen, id) {

    return operarAlmacen(
        almacen,
        "readwrite",
        tabla => tabla.delete(id)
    );

}


// GENERAR IDENTIFICADORES

function generarId() {

    return crypto.randomUUID();

}

// GUARDAR PROYECTO IMPORTADO COMPLETO

async function guardarProyectoImportado(registros) {

    const base = await abrirBaseDatos();

    return new Promise((resolver, rechazar) => {

        const almacenes = Object.keys(registros);

        const transaccion = base.transaction(
            almacenes,
            "readwrite"
        );

        transaccion.oncomplete = () => {
            resolver();
        };

        transaccion.onabort = () => {
            rechazar(
                transaccion.error ||
                new Error("Importación cancelada.")
            );
        };

        try {

            for (const nombre of almacenes) {

                const almacen =
                    transaccion.objectStore(nombre);

                for (const elemento of registros[nombre]) {

                    almacen.add(elemento);

                }

            }

        } catch (error) {

            transaccion.abort();

            rechazar(error);

        }

    });

}

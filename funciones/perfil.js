
// CONFIGURACION DEL PERFIL

const clavePerfil = "lumaria-perfil";

let fotoSeleccionada = "";
let editandoPerfil = false;
let procesandoFoto = false;


// RECUPERAR PERFIL

function obtenerPerfil() {

    try {

        const datos = localStorage.getItem(clavePerfil);
        const perfil = datos ? JSON.parse(datos) : null;

        if (!perfil || typeof perfil.nombre !== "string") {
            return null;
        }

        return perfil.nombre.trim() ? perfil : null;

    } catch (error) {

        console.error("Error al recuperar el perfil:", error);

        return null;
    }
}


// GUARDAR PERFIL

function guardarPerfil(perfil) {

    localStorage.setItem(
        clavePerfil,
        JSON.stringify(perfil)
    );
}


// MOSTRAR FOTOGRAFIA

function mostrarFotoPerfil(foto) {

    const imagen = document.getElementById("vista-foto");
    const icono = document.getElementById("icono-avatar");

    if (foto) {

        imagen.src = foto;
        imagen.hidden = false;
        icono.hidden = true;

    } else {

        imagen.removeAttribute("src");
        imagen.hidden = true;
        icono.hidden = false;

    }
}


// PROCESAR IMAGEN

function procesarImagen(archivo) {

    return new Promise((resolver, rechazar) => {

        const lector = new FileReader();

        lector.onerror = rechazar;

        lector.onload = () => {

            const imagen = new Image();

            imagen.onerror = rechazar;

            imagen.onload = () => {

                const lienzo = document.createElement("canvas");

                lienzo.width = 256;
                lienzo.height = 256;

                const contexto = lienzo.getContext("2d");

                const lado = Math.min(
                    imagen.width,
                    imagen.height
                );

                const x = (imagen.width - lado) / 2;
                const y = (imagen.height - lado) / 2;

                contexto.fillStyle = "#393047";
                contexto.fillRect(0, 0, 256, 256);

                contexto.drawImage(
                    imagen,
                    x,
                    y,
                    lado,
                    lado,
                    0,
                    0,
                    256,
                    256
                );

                resolver(
                    lienzo.toDataURL("image/jpeg", 0.85)
                );

            };

            imagen.src = lector.result;

        };

        lector.readAsDataURL(archivo);

    });
}


// ABRIR FORMULARIO DE PERFIL

function abrirFormularioPerfil(perfil = null) {

    editandoPerfil = Boolean(perfil);

    fotoSeleccionada = perfil?.foto || "";

    document.getElementById("nombre-perfil").value =
        perfil?.nombre || "";

    document.getElementById("archivo-foto").value = "";

    mostrarFotoPerfil(fotoSeleccionada);

    document.getElementById("texto-boton-perfil").textContent =
        editandoPerfil ? "Guardar cambios" : "Crear mi espacio";

    document.getElementById("cancelar-perfil").hidden =
        !editandoPerfil;

    document.getElementById("plataforma").hidden = true;
    document.getElementById("bienvenida").hidden = false;

}


// INICIAR FUNCIONES DEL PERFIL

function iniciarPerfil() {

    const archivoFoto = document.getElementById("archivo-foto");
    const formulario = document.getElementById("formulario-perfil");

    const botonGuardar = formulario.querySelector(
        'button[type="submit"]'
    );


    // SELECCIONAR FOTOGRAFIA

    archivoFoto.addEventListener("change", async () => {

        const archivo = archivoFoto.files[0];

        if (!archivo) return;

        const formatos = [
            "image/png",
            "image/jpeg",
            "image/webp"
        ];

        if (!formatos.includes(archivo.type)) {

            mostrarNotificacion(
                "Selecciona una imagen PNG, JPG o WebP."
            );

            return;
        }

        if (archivo.size > 10 * 1024 * 1024) {

            mostrarNotificacion(
                "La imagen no debe superar los 10 MB."
            );

            return;
        }

        procesandoFoto = true;
        botonGuardar.disabled = true;
        archivoFoto.disabled = true;

        try {

            fotoSeleccionada = await procesarImagen(archivo);

            mostrarFotoPerfil(fotoSeleccionada);

        } catch (error) {

            mostrarNotificacion(
                "No se pudo cargar la fotografía."
            );

        } finally {

            procesandoFoto = false;
            botonGuardar.disabled = false;
            archivoFoto.disabled = false;

        }

    });


    // CREAR O ACTUALIZAR PERFIL

    formulario.addEventListener("submit", (evento) => {

        evento.preventDefault();

        if (procesandoFoto) return;

        const nombre = document
            .getElementById("nombre-perfil")
            .value
            .trim();

        if (!nombre) {

            mostrarNotificacion("Escribe tu nombre o apodo.");

            return;
        }

        const perfilAnterior = obtenerPerfil();

        const perfil = {

            nombre: nombre,

            foto: fotoSeleccionada,

            fechaCreacion:
                perfilAnterior?.fechaCreacion ||
                new Date().toISOString()

        };

        try {

            guardarPerfil(perfil);

            mostrarPlataforma(perfil);

            mostrarNotificacion(
                editandoPerfil
                    ? "Perfil actualizado correctamente."
                    : "¡Bienvenido a Lumaria, " + nombre + "!"
            );

        } catch (error) {

            mostrarNotificacion(
                "No se pudo guardar tu perfil. Revisa el almacenamiento del navegador."
            );

        }

    });


    // CANCELAR EDICION

    document
        .getElementById("cancelar-perfil")
        .addEventListener("click", () => {

            const perfil = obtenerPerfil();

            if (perfil) {

                mostrarPlataforma(perfil);

            }

        });

}


// VARIABLES GENERALES

let tiempoNotificacion;


// ACTUALIZAR ICONOS

function actualizarIconos() {

    if (window.lucide) {

        window.lucide.createIcons();

    }

}


// MOSTRAR NOTIFICACIONES

function mostrarNotificacion(mensaje) {

    const notificacion =
        document.getElementById("notificacion");

    document.getElementById(
        "mensaje-notificacion"
    ).textContent = mensaje;

    notificacion.hidden = false;

    clearTimeout(tiempoNotificacion);

    tiempoNotificacion = setTimeout(() => {

        notificacion.hidden = true;

    }, 4000);

}


// MOSTRAR PLATAFORMA

function mostrarPlataforma(perfil) {

    document.getElementById("bienvenida").hidden = true;

    document.getElementById("plataforma").hidden = false;

    document.getElementById(
        "nombre-usuario"
    ).textContent = perfil.nombre;

    document.getElementById(
        "saludo-usuario"
    ).textContent = perfil.nombre;

    const fotoUsuario =
        document.getElementById("foto-usuario");

    const iconoUsuario =
        document.getElementById("icono-usuario");

    if (perfil.foto) {

        fotoUsuario.src = perfil.foto;

        fotoUsuario.hidden = false;

        iconoUsuario.hidden = true;

    } else {

        fotoUsuario.removeAttribute("src");

        fotoUsuario.hidden = true;

        iconoUsuario.hidden = false;

    }

    actualizarIconos();

    window.scrollTo(0, 0);

}


// MENU DEL USUARIO

function iniciarMenuPerfil() {

    const boton = document.getElementById("boton-perfil");

    const menu = document.getElementById("menu-perfil");

    function cerrarMenu() {

        menu.hidden = true;

        boton.setAttribute("aria-expanded", "false");

    }

    boton.addEventListener("click", () => {

        menu.hidden = !menu.hidden;

        boton.setAttribute(
            "aria-expanded",
            String(!menu.hidden)
        );

    });


    // CERRAR AL PULSAR FUERA

    document.addEventListener("click", (evento) => {

        if (!evento.target.closest(".contenedor-menu-perfil")) {

            cerrarMenu();

        }

    });


    // CERRAR CON ESCAPE

    document.addEventListener("keydown", (evento) => {

        if (evento.key === "Escape") {

            cerrarMenu();

        }

    });


    // EDITAR PERFIL

    document.getElementById(
        "editar-perfil"
    ).addEventListener("click", () => {

        cerrarMenu();

        abrirFormularioPerfil(obtenerPerfil());

    });

}


// INICIAR LUMARIA

document.addEventListener("DOMContentLoaded", () => {

    actualizarIconos();

    iniciarPerfil();

    iniciarMenuPerfil();

    const perfil = obtenerPerfil();

    if (perfil) {

        mostrarPlataforma(perfil);

    } else {

        abrirFormularioPerfil();

    }

});

// VENTANA UNIVERSAL DE CONFIRMACION

function confirmarAccion({
    titulo = "¿Confirmar acción?",
    mensaje = "¿Deseas continuar?",
    textoBoton = "Confirmar"
} = {}) {

    return new Promise(resolve => {

        const modal = document.createElement("dialog");

        modal.className = "modal-confirmacion";

        modal.innerHTML = `
            <div class="confirmacion-icono">
                <i data-lucide="trash-2"></i>
            </div>

            <h2></h2>

            <p></p>

            <div class="confirmacion-botones">

                <button type="button"
                    class="boton boton-secundario cancelar-confirmacion">
                    Cancelar
                </button>

                <button type="button"
                    class="boton boton-principal aceptar-confirmacion">
                </button>

            </div>
        `;

        modal.querySelector("h2").textContent = titulo;
        modal.querySelector("p").textContent = mensaje;

        modal.querySelector(
            ".aceptar-confirmacion"
        ).textContent = textoBoton;

        modal.querySelector(
            ".cancelar-confirmacion"
        ).onclick = () => modal.close("cancelar");

        modal.querySelector(
            ".aceptar-confirmacion"
        ).onclick = () => modal.close("aceptar");

        modal.addEventListener("close", () => {

            const resultado = modal.returnValue === "aceptar";

            modal.remove();

            resolve(resultado);

        }, { once: true });

        document.body.appendChild(modal);

        if (window.lucide) {
            lucide.createIcons();
        }

        modal.showModal();

    });

}

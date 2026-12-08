// MODULO DE PERSONAJES DE LUMARIA

let versionPersonajes = 0;

async function mostrarPersonajes() {

    if (!proyectoActual) return;

    const idProyecto = proyectoActual.id;
    const version = ++versionPersonajes;

    const personajes = await obtenerDatosProyecto(
        "personajes",
        idProyecto
    );

    if (
        proyectoActual?.id !== idProyecto ||
        seccionActual !== "personajes" ||
        version !== versionPersonajes
    ) return;

    const area = document.getElementById("area-proyecto");

    area.innerHTML = `
        <section class="modulo-personajes">

            <span class="etiqueta">
                DA VIDA A TU UNIVERSO
            </span>

            <div class="cabecera-personajes">

                <div>
                    <h1>Personajes</h1>
                    <p>Crea, desarrolla y conoce a tus personajes.</p>
                </div>

                <button id="nuevo-personaje"
                    class="boton boton-principal">

                    <i data-lucide="user-plus"></i>
                    Nuevo personaje

                </button>

            </div>

            <div class="buscador-personajes">

                <i data-lucide="search"></i>

                <input type="search"
                    id="buscar-personaje"
                    placeholder="Buscar personajes...">

            </div>

            <div id="galeria-personajes"
                class="galeria-personajes">
            </div>

        </section>
    `;

    function renderizarPersonajes(busqueda = "") {

        const galeria = document.getElementById(
            "galeria-personajes"
        );

        galeria.replaceChildren();

        const filtrados = personajes.filter(personaje =>
            personaje.nombre.toLowerCase()
                .includes(busqueda.toLowerCase())
        );

        filtrados.forEach(personaje => {

            const tarjeta = document.createElement("button");

            tarjeta.className = "tarjeta-personaje";
            tarjeta.type = "button";

            tarjeta.innerHTML = `
                <div class="imagen-personaje"></div>

                <div class="informacion-personaje">
                    <h3></h3>
                    <p></p>
                </div>
            `;

            const imagen = tarjeta.querySelector(
                ".imagen-personaje"
            );

            if (personaje.imagen) {

                const img = document.createElement("img");

                img.src = personaje.imagen;
                img.alt = personaje.nombre;

                imagen.appendChild(img);

            } else {

                imagen.innerHTML =
                    '<i data-lucide="user-round"></i>';

            }

            tarjeta.querySelector("h3").textContent =
                personaje.nombre;

            tarjeta.querySelector("p").textContent =
                personaje.rol || "Sin rol definido";

            tarjeta.onclick = () =>
                editarPersonaje(personaje);

            galeria.appendChild(tarjeta);

        });

        if (!busqueda.trim()) {

            const nueva = document.createElement("button");

            nueva.className = "tarjeta-nuevo-personaje";

            nueva.innerHTML = `
                <i data-lucide="plus"></i>
                <span>Nuevo personaje</span>
            `;

            nueva.onclick = () => editarPersonaje();

            galeria.appendChild(nueva);

        }

        actualizarIconos();

    }

    document.getElementById("nuevo-personaje").onclick =
        () => editarPersonaje();

    document.getElementById("buscar-personaje").oninput =
        evento => renderizarPersonajes(evento.target.value);

    renderizarPersonajes();

}


// CREAR Y EDITAR PERSONAJES

// CREAR Y EDITAR FICHAS DE PERSONAJES

async function editarPersonaje(personaje = null) {

    if (!proyectoActual) return;

    const idProyecto = proyectoActual.id;
    const fecha = new Date().toISOString();

    const ficha = {
        id: generarId(),
        proyectoId: idProyecto,
        nombre: "",
        rol: "",
        edad: "",
        especie: "",
        imagen: "",
        descripcion: "",
        caracteristicas: [],
        historia: "",
        fechaCreacion: fecha,
        ...personaje
    };

    const modal = document.createElement("dialog");

    modal.className = "modal-personaje";

    modal.innerHTML = `
        <form class="formulario-personaje">

            <div class="cabecera-ficha">
                <div>
                    <span class="etiqueta">
                        LUMARIA CHARACTERS
                    </span>

                    <h2>Ficha de personaje</h2>
                </div>

                <button type="button"
                    id="cerrar-ficha"
                    class="boton boton-secundario">

                    <i data-lucide="x"></i>

                </button>
            </div>

            <div class="cuerpo-ficha">

                <div class="columna-imagen">

                    <div id="vista-personaje"
                        class="vista-personaje">
                    </div>

                    <input type="file"
                        id="archivo-personaje"
                        accept="image/png,image/jpeg,image/webp"
                        hidden>

                    <button type="button"
                        id="subir-imagen-personaje"
                        class="boton boton-secundario">

                        <i data-lucide="image-plus"></i>
                        Subir imagen

                    </button>

                    <button type="button"
                        id="quitar-imagen-personaje"
                        class="boton boton-secundario">

                        Quitar imagen

                    </button>

                    <small>
                        PNG, JPG o WEBP.
                        Compatible con fondos transparentes.
                    </small>

                </div>

                <div class="datos-personaje">

                    <label>Nombre</label>
                    <input id="ficha-nombre"
                        required
                        placeholder="Nombre del personaje">

                    <label>Rol en la historia</label>
                    <input id="ficha-rol"
                        placeholder="Protagonista, antagonista...">

                    <div class="fila-datos-personaje">

                        <div>
                            <label>Edad</label>
                            <input id="ficha-edad"
                                placeholder="Edad">
                        </div>

                        <div>
                            <label>Especie</label>
                            <input id="ficha-especie"
                                placeholder="Humano, criatura...">
                        </div>

                    </div>

                    <label>Descripción breve</label>

                    <textarea id="ficha-descripcion"
                        rows="4"
                        placeholder="¿Quién es este personaje?">
                    </textarea>

                    <label>Características</label>

                    <textarea id="ficha-caracteristicas"
                        rows="5"
                        placeholder="Escribe una característica por línea">
                    </textarea>

                    <label>Historia breve del personaje</label>

<textarea id="ficha-historia"
    rows="4"
    placeholder="Resume su pasado y motivaciones...">
</textarea>

<div class="historia-avanzada-personaje">

    <div>
        <h3>Historia avanzada</h3>

        <p>Desarrolla su pasado, personalidad,
        relaciones y evolución narrativa.</p>
    </div>

    <button type="button"
        id="abrir-historia-avanzada"
        class="boton boton-secundario">

        <i data-lucide="book-open"></i>
        Abrir documento

    </button>

</div>

                </div>

            </div>

            <div class="pie-ficha">

                <button type="button"
                    id="cancelar-ficha"
                    class="boton boton-secundario">

                    Cancelar

                </button>

                <button type="submit"
                    class="boton boton-principal">

                    <i data-lucide="save"></i>
                    Guardar personaje

                </button>

            </div>

        </form>
    `;

    document.body.appendChild(modal);

    const campo = id => modal.querySelector("#" + id);

    campo("ficha-nombre").value = ficha.nombre;
    campo("ficha-rol").value = ficha.rol;
    campo("ficha-edad").value = ficha.edad;
    campo("ficha-especie").value = ficha.especie;
    campo("ficha-descripcion").value = ficha.descripcion;

    campo("ficha-caracteristicas").value =
        ficha.caracteristicas.join("\n");

    campo("ficha-historia").value = ficha.historia;

    function actualizarImagen() {

        const vista = campo("vista-personaje");

        vista.replaceChildren();

        if (ficha.imagen) {

            const imagen = document.createElement("img");

            imagen.src = ficha.imagen;
            imagen.alt = ficha.nombre || "Personaje";

            vista.appendChild(imagen);

        } else {

            vista.innerHTML =
                '<i data-lucide="user-round"></i>';

        }

        actualizarIconos();

    }

    campo("subir-imagen-personaje").onclick = () => {

        campo("archivo-personaje").click();

    };

    campo("archivo-personaje").onchange = evento => {

        const archivo = evento.target.files[0];

        if (!archivo) return;

        if (archivo.size > 10 * 1024 * 1024) {

            mostrarNotificacion(
                "La imagen debe pesar menos de 10 MB."
            );

            return;

        }

        const lector = new FileReader();

        lector.onload = () => {

            ficha.imagen = lector.result;

            actualizarImagen();

        };

        lector.readAsDataURL(archivo);

    };

    campo("quitar-imagen-personaje").onclick = () => {

        ficha.imagen = "";

        campo("archivo-personaje").value = "";

        actualizarImagen();

    };

    campo("cerrar-ficha").onclick =
        () => modal.close();

    campo("cancelar-ficha").onclick =
        () => modal.close();

        let abrirHistoriaAlGuardar = false;

campo("abrir-historia-avanzada").onclick = () => {

    const formulario = modal.querySelector("form");

    if (!formulario.reportValidity()) return;

    abrirHistoriaAlGuardar = true;

    formulario.requestSubmit();

};

    modal.addEventListener("close", () => {

        modal.remove();

    }, { once: true });

    modal.querySelector("form").onsubmit = async evento => {

        evento.preventDefault();

        if (
            proyectoActual?.id !== idProyecto ||
            seccionActual !== "personajes"
        ) {

            modal.close();
            return;

        }

        ficha.nombre =
            campo("ficha-nombre").value.trim();

        if (!ficha.nombre) return;

        ficha.rol = campo("ficha-rol").value.trim();
        ficha.edad = campo("ficha-edad").value.trim();
        ficha.especie = campo("ficha-especie").value.trim();

        ficha.descripcion =
            campo("ficha-descripcion").value.trim();

        ficha.caracteristicas =
            campo("ficha-caracteristicas").value
                .split("\n")
                .map(texto => texto.trim())
                .filter(Boolean);

        ficha.historia =
            campo("ficha-historia").value.trim();

        ficha.fechaModificacion =
            new Date().toISOString();

        const boton = modal.querySelector(
            'button[type="submit"]'
        );

        boton.disabled = true;

        try {

            await guardarElemento("personajes", ficha);

            if (abrirHistoriaAlGuardar) {

    abrirHistoriaAlGuardar = false;

    modal.close();

    await mostrarEditorDocumento(
        ficha.id,
        "personajes"
    );

    return;

}

            modal.close();

            await mostrarPersonajes();

            mostrarNotificacion(
                "Personaje guardado correctamente."
            );

        } catch (error) {

            console.error(error);

            mostrarNotificacion(
                "No se pudo guardar el personaje."
            );

        } finally {

            boton.disabled = false;

        }

    };

    actualizarImagen();

    modal.showModal();

}
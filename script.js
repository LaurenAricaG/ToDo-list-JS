// Importar datos
import { data } from './data.js';

// Referencias
let lista = document.getElementById("miLista");
let tareaEnEdicion = null; // null = nueva, objeto = en edición
const select = document.getElementById("opciones");
const buscador = document.getElementById("buscador");
const limpiarBuscador = document.getElementById("limpiarBuscador");


// Funcion para mostra alerta personalizada
function alertaModal(icono, texto) {
    const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
        }
    });
    Toast.fire({
        icon: icono,
        title: texto
    });
}

// Función para renderizar la lista según filtro y búsqueda
function renderizarLista() {
    const filtro = select.value;
    const texto = buscador.value.toLowerCase();

    lista.innerHTML = "";

    const filtrado = data.filter(item => {
        if (filtro === "pendiente" && item.estado !== 0) return false;
        if (filtro === "completado" && item.estado !== 1) return false;
        if (!item.titulo.toLowerCase().includes(texto)) return false;
        return true;
    });

    if (filtrado.length === 0) {
        let mensaje = "";

        if (filtro === "pendiente") {
            mensaje = "No tienes tareas pendientes";
        } else if (filtro === "completado") {
            mensaje = "No tienes tareas completadas";
        } else {
            mensaje = "No tienes tareas aún";
        }

        lista.innerHTML = `
            <div class="lista-vacia">
                <img src="./img/checklist.svg" alt="Lista vacía" />
                <p>${mensaje}</p>
            </div>
        `;
        return;
    }

    filtrado.forEach(item => {
        const li = document.createElement("li");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = item.estado === 1;

        checkbox.addEventListener("change", () => {
            item.estado = checkbox.checked ? 1 : 0;
            setTimeout(() => {
                renderizarLista();
            }, 500);
            item.estado == 1 ? alertaModal("success", "Tarea completada") : alertaModal("success", "Se agregó como pendiente");
        });

        const label = document.createElement("label");
        label.textContent = item.titulo;

        const span = document.createElement("span");
        const editar = document.createElement("span");
        editar.className = "editar";
        editar.innerHTML = '<i class="fa-solid fa-eye"></i>';
        const eliminar = document.createElement("span");
        eliminar.className = "eliminar";
        eliminar.innerHTML = '<i class="fa-solid fa-trash"></i>';

        span.appendChild(editar);
        span.appendChild(eliminar);

        li.appendChild(checkbox);
        li.appendChild(label);
        li.appendChild(span);

        lista.appendChild(li);

        editar.addEventListener("click", () => {
            tareaEnEdicion = item;
            document.getElementById("exampleModalLabel").textContent = "Editar tarea";
            document.getElementById("btnGuardar").textContent = "Actualizar";
            document.getElementById("titulo").value = item.titulo;
            document.getElementById("mensaje").value = item.mensaje || "";
            const modal = new bootstrap.Modal(document.getElementById("exampleModal"));
            modal.show();
        });

        eliminar.addEventListener("click", () => {
            const index = data.findIndex(t => t.id === item.id);
            if (index !== -1) {
                data.splice(index, 1);
                renderizarLista();
                alertaModal("success", "Se eliminó correctamente")
            }
        });
    });
}

// Render inicial
renderizarLista();

// Filtrar cuando cambie el select
select.addEventListener("change", renderizarLista);

// Filtrar mientras se escribe en el buscador
buscador.addEventListener("input", renderizarLista);

// Limpiar el input del buscador
limpiarBuscador.addEventListener("click", () => {
    buscador.value = "";
    renderizarLista();
})

// Mostrar el modal para guardar o actualizar tarea
document.getElementById("btnMostrarModal").addEventListener("click", () => {
    tareaEnEdicion = null; // estamos creando
    document.getElementById("exampleModalLabel").textContent = "Nueva tarea";
    document.getElementById("btnGuardar").textContent = "Agregar";
    document.getElementById("titulo").value = "";
    document.getElementById("mensaje").value = "";
});

// Función para guardar o actualizar la tarea
document.getElementById("btnGuardar").addEventListener("click", () => {
    const titulo = document.getElementById("titulo").value.trim();
    const mensaje = document.getElementById("mensaje").value.trim();

    const nuevoId = data.length > 0
        ? Math.max(...data.map(item => item.id)) + 1
        : 1;

    if (titulo === ""){
        alertaModal("warning", "Llenar los campos")
        return
    };

    if (tareaEnEdicion) {
        // Modo edición → actualizar valores
        tareaEnEdicion.titulo = titulo;
        tareaEnEdicion.mensaje = mensaje;
        alertaModal("success", "Se actualizó correctamente")
    } else {
        // Modo nueva tarea → agregar a la lista
        data.push({
            id: nuevoId,
            titulo,
            mensaje,
            estado: 0
        });
        alertaModal("success", "Se guardó correctamente")
    }

    // Limpiar inputs
    document.getElementById("titulo").value = "";
    document.getElementById("mensaje").value = "";

    // Cerrar modal
    const modal = bootstrap.Modal.getInstance(document.getElementById("exampleModal"));
    modal.hide();

    // Renderizar lista de nuevo
    renderizarLista();
});

// Funcion para no ejecutar el enter del teclado
const inputModal = document.getElementById("titulo");
inputModal.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
    }
});


// Función para el dark-mode
const btnCambiarColor = document.getElementById("btnCambiarColor");
const icon = btnCambiarColor.querySelector("i");

btnCambiarColor.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {
        // Si está en modo claro → mostrar luna
        icon.classList.remove("fa-sun");
        icon.classList.add("fa-moon");
    } else {
        // Si está en modo oscuro → mostrar sol
        icon.classList.remove("fa-moon");
        icon.classList.add("fa-sun");
    }
});


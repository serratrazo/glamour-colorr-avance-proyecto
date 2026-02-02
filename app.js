// =======================
// Clase Producto
// =======================
class Producto {
  constructor(nombre, categoria = "General", destacado = false) {
    this.nombre = nombre;
    this.categoria = categoria;
    this.destacado = destacado;
  }

  alternarDestacado() {
    this.destacado = !this.destacado;
  }

  editarNombre(nuevoNombre) {
    if (nuevoNombre && nuevoNombre.trim() !== "") {
      this.nombre = nuevoNombre.trim();
    }
  }
}

// =======================
// Colección
// =======================
class ColeccionMaquillaje {
  constructor() {
    const data = JSON.parse(localStorage.getItem("coleccion")) || [];
    this.productos = data.map(
      p => new Producto(p.nombre, p.categoria, p.destacado)
    );
  }

  guardar() {
    localStorage.setItem("coleccion", JSON.stringify(this.productos));
  }

  agregar(nombre, categoria) {
    this.productos.push(new Producto(nombre, categoria));
    this.guardar();
    this.render();
    mostrarToast("Producto agregado ➕");
  }

  editar(index, nuevoNombre) {
    this.productos[index].editarNombre(nuevoNombre);
    this.guardar();
    this.render();
    mostrarToast("Producto renombrado ✏️");
  }

  alternarDestacado(index) {
    this.productos[index].alternarDestacado();
    this.guardar();
    this.render();
    mostrarToast("Favorito actualizado 💖");
  }

  eliminar(index) {
    this.productos.splice(index, 1);
    this.guardar();
    this.render();
    mostrarToast("Producto eliminado 🗑️");
  }

  render(favoritos = false) {
    listaProductos.innerHTML = "";

    const mostrar = favoritos
      ? this.productos.filter(p => p.destacado)
      : this.productos;

    mostrar.forEach((producto, index) => {
      const li = document.createElement("li");

      li.innerHTML = `
        <span>${producto.nombre} (${producto.categoria}) ${producto.destacado ? "🌟" : ""}</span>
        <div>
          <button class="editar">✏️</button>
          <button class="destacar">${producto.destacado ? "💔" : "💖"}</button>
          <button class="eliminar">🗑️</button>
        </div>
      `;

      li.querySelector(".editar").onclick = () => {
        const nuevo = prompt("Renombrar producto:", producto.nombre);
        if (nuevo) this.editar(index, nuevo);
      };

      li.querySelector(".destacar").onclick = () => {
        this.alternarDestacado(index);
      };

      li.querySelector(".eliminar").onclick = () => {
        li.classList.add("fade-out");
        setTimeout(() => this.eliminar(index), 400);
      };

      listaProductos.appendChild(li);
    });

    actualizarContador();
  }
}

// =======================
// DOM
// =======================
const inputProducto = document.getElementById("inputProducto");
const inputCategoria = document.getElementById("inputCategoria");
const btnAgregar = document.getElementById("btnAgregar");
const btnFavoritos = document.getElementById("btnFavoritos");
const btnTema = document.getElementById("btnTema");
const listaProductos = document.getElementById("listaProductos");
const mensajeError = document.getElementById("mensajeError");
const contador = document.getElementById("contador");

// =======================
const coleccion = new ColeccionMaquillaje();
coleccion.render();

// =======================
// Eventos
// =======================
btnAgregar.onclick = () => {
  const nombre = inputProducto.value.trim();
  const categoria = inputCategoria.value;

  if (nombre === "") {
    mensajeError.textContent = "⚠️ Escribe un producto";
    return;
  }

  mensajeError.textContent = "";
  coleccion.agregar(nombre, categoria);
  inputProducto.value = "";
};

btnFavoritos.onclick = () => coleccion.render(true);

btnTema.onclick = () => {
  document.body.classList.toggle("dark");
};

// =======================
// Contador
// =======================
function actualizarContador() {
  const total = coleccion.productos.length;
  const fav = coleccion.productos.filter(p => p.destacado).length;
  contador.textContent = `Tienes ${total} productos, ${fav} favoritos 💖`;
}

// =======================
// Toast
// =======================
function mostrarToast(mensaje) {
  const toast = document.getElementById("toast");
  toast.textContent = mensaje;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

// =======================
// VALIDACIÓN CONTACTO
// =======================
const formulario = document.querySelector("#contacto form");

formulario.addEventListener("submit", e => {
  e.preventDefault(); // ⛔ quita el cuadrito naranja pequeño

  let valido = true;
  formulario.querySelectorAll("input, textarea").forEach(campo => {
    if (!campo.checkValidity()) {
      campo.classList.add("campo-error");
      valido = false;
    } else {
      campo.classList.remove("campo-error");
    }
  });

  if (valido) {
    alert("Mensaje enviado correctamente 💌");
    formulario.reset();
  }
});

// =======================
// Animación redes
// =======================
document.querySelectorAll("footer img").forEach(img => {
  img.addEventListener("mouseenter", () => {
    img.style.transform = "translateY(-8px) scale(1.1)";
  });
  img.addEventListener("mouseleave", () => {
    img.style.transform = "translateY(0) scale(1)";
  });
});


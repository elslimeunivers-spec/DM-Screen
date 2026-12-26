const contenedor = document.getElementById("enemigos");
const plantillaEnemigo = document.getElementById("plantilla-enemigo");
const plantillaAtaque = document.getElementById("plantilla-ataque");

function crearAtaque(ataque) {
  const copia = plantillaAtaque.content.cloneNode(true);
  copia.querySelector(".ataque-nombre").textContent = ataque.nombre;
  copia.querySelector(".ataque-detalle").textContent = ataque.detalle;

  const limite = copia.querySelector(".limite");

  // Sin "usos" en el JSON = ataque ilimitado
  if (ataque.usos === undefined) {
    limite.remove();
    return copia;
  }

  let quedan = ataque.usos;
  const texto = limite.querySelector(".quedan");
  const usar = limite.querySelector(".usar");

  function actualizar() {
    texto.textContent = quedan;
    usar.disabled = quedan === 0;
  }

  limite.querySelector(".total").textContent = ataque.usos;
  usar.addEventListener("click", () => {
    quedan--;
    actualizar();
  });
  limite.querySelector(".recargar").addEventListener("click", () => {
    quedan = ataque.usos;
    actualizar();
  });

  actualizar();
  return copia;
}

function crearEnemigo(enemigo) {
  const copia = plantillaEnemigo.content.cloneNode(true);
  const tarjeta = copia.querySelector(".enemy");
  const salud = copia.querySelector(".salud");
  const saludMax = copia.querySelector(".salud-max");
  const cantidad = copia.querySelector(".cantidad");

  copia.querySelector(".nombre").textContent = enemigo.nombre;
  copia.querySelector(".descripcion").textContent = enemigo.descripcion;
  salud.textContent = enemigo.salud;
  saludMax.textContent = enemigo.salud;

  const cajaAtaques = copia.querySelector(".ataques");
  (enemigo.ataques || []).forEach(ataque => {
    cajaAtaques.appendChild(crearAtaque(ataque));
  });

  // signo: -1 para daño, 1 para curar
  function cambiarSalud(signo) {
    const puntos = Math.abs(Number(cantidad.value));
    if (!puntos) return;

    let nueva = Number(salud.textContent) + signo * puntos;
    nueva = Math.max(0, Math.min(nueva, Number(saludMax.textContent)));

    salud.textContent = nueva;
    tarjeta.classList.toggle("muerto", nueva === 0);
    cantidad.value = "";
  }

  copia.querySelector(".danar").addEventListener("click", () => cambiarSalud(-1));
  copia.querySelector(".curar").addEventListener("click", () => cambiarSalud(1));
  cantidad.addEventListener("keydown", evento => {
    if (evento.key === "Enter") cambiarSalud(-1);
  });

  return copia;
}

function crearEnemigos(lista) {
  contenedor.innerHTML = "";
  lista.forEach(enemigo => contenedor.appendChild(crearEnemigo(enemigo)));
}

document.getElementById("cargar").addEventListener("change", async evento => {
  const archivo = evento.target.files[0];
  if (!archivo) return;

  try {
    crearEnemigos(JSON.parse(await archivo.text()));
  } catch (error) {
    alert("No pude leer el JSON: " + error.message);
  }
  evento.target.value = ""; // permite volver a cargar el mismo archivo
});
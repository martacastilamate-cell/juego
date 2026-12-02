/*
 * MECÁNICA · Referente (letra R)
 *
 * Una estrella que se recoge al tocarla. Al hacerlo aparece el nombre de una
 * mujer real y lo que consiguió (y se anuncia también al lector de pantalla).
 * En cada nivel, las R se reparten por orden de izquierda a derecha entre las
 * mujeres de la lista de abajo. Para añadir más, añadid líneas a la lista.
 */
const REFERENTES = [
  { nombre: "Clara Campoamor", logro: "defendió en 1931 el voto de las mujeres en España." },
  { nombre: "Ada Lovelace", logro: "escribió en 1843 el primer programa pensado para una máquina." },
  { nombre: "Margarita Salas", logro: "bioquímica española: sus descubrimientos sobre el ADN se usan en todo el mundo." },
  { nombre: "Marie Curie", logro: "ganó dos premios Nobel, de Física (1903) y de Química (1911)." },
  { nombre: "Rosa Parks", logro: "en 1955 se negó a ceder su asiento en un autobús segregado." },
];

(function () {
  // Cartel con el texto: se crea una vez y se reutiliza
  let cartel = null;
  let temporizador = null;
  function mostrarCartel(texto) {
    if (!cartel) {
      const estilo = document.createElement("style");
      estilo.textContent = `
        .cartel-referente {
          position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%);
          width: min(88%, 640px); padding: 12px 20px; border-radius: 12px;
          background: #1b1030; color: #ffffff; border: 3px solid #ffd23f;
          font-size: 20px; line-height: 1.3; text-align: center; pointer-events: none;
        }
        .cartel-referente[hidden] { display: none; }
        .texto-grande .cartel-referente { font-size: 28px; }`;
      document.head.appendChild(estilo);
      cartel = document.createElement("div");
      cartel.className = "cartel-referente";
      cartel.setAttribute("aria-hidden", "true"); // el lector lo oye con Juego.anunciar
      cartel.hidden = true;
      document.querySelector(".marco").appendChild(cartel);
    }
    cartel.textContent = texto;
    cartel.hidden = false;
    clearTimeout(temporizador);
    temporizador = setTimeout(() => (cartel.hidden = true), 6000);
  }

  Juego.al("nivel", () => cartel && (cartel.hidden = true));

  Juego.registrarElemento("R", {
    crear: (x, y) => ({ x: x + 4, y: y + 2, w: 24, h: 28, persona: null }),

    actualizar(r, dt, J) {
      if (r.persona) return;
      // Reparto por orden de izquierda a derecha dentro del nivel
      const todas = J.cosas.filter((c) => c.tipo === "R").sort((a, b) => a.x - b.x);
      todas.forEach((c, i) => (c.persona = REFERENTES[i % REFERENTES.length]));
    },

    tocar(r, jugadora, J) {
      r.viva = false;
      J.sonido("moneda");
      J.particulas(r.x + 12, r.y + 14, "#E2599F", 14);
      const texto = `${r.persona.nombre} ${r.persona.logro}`;
      mostrarCartel("⭐ " + texto);
      J.anunciar("Referente: " + texto);
    },

    dibujar(ctx, r, t) {
      const flota = Math.sin(t * 3 + r.x) * 2;
      ctx.translate(r.x + 12, r.y + 14 + flota);
      // Estrella de cinco puntas con contorno oscuro
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const radio = i % 2 ? 6 : 14;
        const ang = -Math.PI / 2 + (i * Math.PI) / 5;
        ctx.lineTo(Math.cos(ang) * radio, Math.sin(ang) * radio);
      }
      ctx.closePath();
      ctx.fillStyle = "#FFD23F";
      ctx.fill();
      ctx.strokeStyle = "#1B1030";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    },
  });
})();

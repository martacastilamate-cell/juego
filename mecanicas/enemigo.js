/*
 * MECÁNICA · Enemigo que patrulla (letra E)
 *
 * Camina por el suelo de un lado a otro. Da la vuelta cuando se acaba el
 * suelo o cuando se topa con una pared.
 *  - Si lo tocas de lado o desde abajo: pierdes una vida.
 *  - Si le saltas encima: desaparece y rebotas un poquito.
 *
 * Se reconoce por la forma (cuerpo con pinchitos y cejas enfadadas),
 * no solo por el color.
 */
// Al perder, los enemigos vuelven a su sitio y la jugadora tiene un segundo de
// margen. Sin esto, un enemigo que esperase en el punto de inicio la mataría
// una y otra vez.
let graciaHasta = 0;
Juego.al("muerte", () => {
  graciaHasta = Juego.tiempo + 1;
  Juego.cosas.forEach((c) => {
    if (c.tipo === "E" && c.viva) {
      c.x = c.origen;
      c.dir = -1;
    }
  });
});
Juego.al("nivel", () => (graciaHasta = 0));

Juego.registrarElemento("E", {
  crear: (x, y) => ({ x: x + 3, y: y + 8, w: 26, h: 24, dir: -1, vel: 55, paso: 0, origen: x + 3 }),

  actualizar(e, dt, J) {
    const T = J.T;
    const siguiente = e.x + e.dir * e.vel * dt;
    const borde = e.dir > 0 ? siguiente + e.w : siguiente;
    const col = Math.floor(borde / T);
    const fila = Math.floor((e.y + e.h - 1) / T);
    const hayPared = J.casilla(col, fila) === "#";
    const haySuelo = "#=".includes(J.casilla(col, fila + 1)); // ¿hay suelo delante?
    if (hayPared || !haySuelo) {
      e.dir = -e.dir; // da la vuelta
    } else {
      e.x = siguiente;
      if (!J.opciones.reducirMovimiento) e.paso += dt * 8; // con poco movimiento no hay patitas ni botes
    }
  },

  tocar(e, jugadora, J) {
    const pies = jugadora.y + jugadora.h;
    const caeEncima = jugadora.vy > 0 && pies <= e.y + 14;
    if (!caeEncima && J.tiempo < graciaHasta) return; // acaba de reaparecer: un segundo de margen
    if (caeEncima) {
      e.viva = false;
      J.saltar(J.ajustes.salto * 0.7); // rebote
      J.sonido("golpe");
      J.particulas(e.x + e.w / 2, e.y + 8, "#6A1F80", 14);
    } else {
      J.morir();
    }
  },

  dibujar(ctx, e) {
    const cx = e.x + e.w / 2;
    const base = e.y + e.h;
    const bote = Math.abs(Math.sin(e.paso)) * 2;

    // Pinchitos en la espalda
    ctx.fillStyle = "#4A1D56";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(e.x + 3 + i * 8, e.y + 8 - bote);
      ctx.lineTo(e.x + 7 + i * 8, e.y - 1 - bote);
      ctx.lineTo(e.x + 11 + i * 8, e.y + 8 - bote);
      ctx.fill();
    }

    // Cuerpo
    ctx.fillStyle = "#6A1F80";
    ctx.beginPath();
    ctx.roundRect(e.x, e.y + 6 - bote, e.w, e.h - 6 + bote, 8);
    ctx.fill();
    ctx.strokeStyle = "#1B1030"; // contorno oscuro: se ve sobre cualquier fondo
    ctx.lineWidth = 2;
    ctx.stroke();

    // Patitas
    ctx.fillStyle = "#4A1D56";
    const alt = Math.sin(e.paso) > 0;
    ctx.fillRect(e.x + 4, base - (alt ? 3 : 0), 7, 3);
    ctx.fillRect(e.x + e.w - 11, base - (alt ? 0 : 3), 7, 3);

    // Ojos y cejas enfadadas, mirando hacia donde camina
    const ojoY = e.y + 14 - bote;
    [-5, 5].forEach((dx) => {
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(cx + dx, ojoY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(cx + dx + e.dir * 1.5, ojoY, 2, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 10, ojoY - 8);
    ctx.lineTo(cx - 2, ojoY - 4);
    ctx.moveTo(cx + 10, ojoY - 8);
    ctx.lineTo(cx + 2, ojoY - 4);
    ctx.stroke();
  },
});

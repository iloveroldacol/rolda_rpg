function fillRoundHead(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Dibuja ojos pixel-art naturales y expresivos (sin aspecto saltón).
 */
function drawNaturalFrontEyes(ctx, yBase, eyeGap = 3.5) {
  // Cejas suaves
  ctx.fillStyle = '#2b1b17';
  ctx.fillRect(-eyeGap - 1.5, yBase - 2.5, 3, 1);
  ctx.fillRect(eyeGap - 1.5, yBase - 2.5, 3, 1);

  // Iris oscuro proporcional (2.2 x 3)
  ctx.fillStyle = '#1b1b28';
  ctx.fillRect(-eyeGap - 1, yBase - 1, 2.3, 3);
  ctx.fillRect(eyeGap - 1.3, yBase - 1, 2.3, 3);

  // Pequeño brillo natural en la esquina superior (1x1)
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(-eyeGap - 0.8, yBase - 0.7, 1, 1);
  ctx.fillRect(eyeGap - 1.1, yBase - 0.7, 1, 1);
}

function drawNaturalSideEye(ctx, ex, ey) {
  // Ceja perfil
  ctx.fillStyle = '#2b1b17';
  ctx.fillRect(ex - 0.5, ey - 2.4, 2.8, 1);
  // Ojo perfil proporcional
  ctx.fillStyle = '#1b1b28';
  ctx.fillRect(ex, ey - 1, 2.2, 2.8);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillRect(ex + 0.9, ey - 0.7, 0.9, 0.9);
}

/**
 * Dibuja la cola de caballo natural de Luci de perfil (anclada a la nuca, curvada hacia atrás y abajo)
 * con su moña púrpura nítida en la base.
 */
function drawSidePonytail(ctx, anchorX, anchorY, bounce = 0) {
  // Mechón principal de cabello negro cayendo naturalmente hacia atrás y abajo
  ctx.fillStyle = '#141414';
  ctx.beginPath();
  ctx.moveTo(anchorX, anchorY - 1);
  ctx.quadraticCurveTo(anchorX - 7, anchorY - 2 + bounce * 0.4, anchorX - 9.5, anchorY + 5 + bounce);
  ctx.quadraticCurveTo(anchorX - 10.5, anchorY + 10 + bounce, anchorX - 7, anchorY + 11.5 + bounce);
  ctx.quadraticCurveTo(anchorX - 4.5, anchorY + 7 + bounce * 0.5, anchorX - 1.5, anchorY + 2.5);
  ctx.closePath();
  ctx.fill();

  // Brillo sutil del cabello
  ctx.fillStyle = '#2d2d34';
  ctx.beginPath();
  ctx.moveTo(anchorX - 2, anchorY + 0.5);
  ctx.quadraticCurveTo(anchorX - 6.5, anchorY + 1.5 + bounce * 0.4, anchorX - 7.5, anchorY + 7 + bounce * 0.8);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = '#333642';
  ctx.stroke();

  // Moña / coletero púrpura anclado en la unión con la cabeza
  ctx.fillStyle = '#7b2cbf';
  ctx.beginPath();
  ctx.ellipse(anchorX - 0.5, anchorY + 0.5, 2.4, 3.0, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c77dff';
  ctx.fillRect(anchorX - 1.5, anchorY - 1, 1.5, 1.5);
}

export function drawLuciCharacter(
  ctx,
  sx,
  sy,
  {
    walkPhase = 0,
    facing = 'down',
    moving = false,
    crouching = false,
    carrying = false,
    onLadder = false,
    inAir = false,
    vy = 0,
    turbo = false,
    scale = 1.36
  } = {}
) {
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.scale(scale, scale);

  // Sombra en el suelo
  if (!onLadder) {
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 17, crouching ? 15 : 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const stride = moving ? Math.sin(walkPhase * (turbo ? 1.25 : 1.0)) : 0;
  const bob = moving && !crouching && !inAir ? Math.abs(Math.sin(walkPhase)) * -1.8 : 0;

  // --- MODO AGACHADA (Pose real en cuclillas, baja y proporcionada) ---
  if (crouching) {
    if (facing === 'left') ctx.scale(-1, 1);

    // Piernas dobladas + tenis púrpura
    ctx.fillStyle = '#2b4c7e';
    ctx.fillRect(-8, 6, 11, 5);
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(2, 7, 5, 6);
    ctx.fillStyle = '#6a1b9a';
    ctx.fillRect(-7, 12, 8, 4);
    ctx.fillRect(2, 12, 8, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-7, 15, 8, 1.5);
    ctx.fillRect(2, 15, 8, 1.5);

    // Morral escolar inclinado atrás
    ctx.fillStyle = '#5a189a';
    ctx.fillRect(-15, -7, 8, 13);
    ctx.fillStyle = '#9d4edd';
    ctx.fillRect(-14, -5, 6, 6);

    // Torso agachado
    ctx.fillStyle = '#0d2b45';
    ctx.fillRect(-8, -5, 14, 11);
    ctx.fillStyle = '#ff758f';
    ctx.fillRect(1, -4, 5, 9);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(2, -1, 3, 2);

    // Brazo apoyado abajo
    ctx.fillStyle = '#1b4965';
    ctx.fillRect(0, 1, 4.5, 7);
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(0.5, 8, 3.8, 3);

    // Cola de caballo natural en cuclillas
    drawSidePonytail(ctx, -4.5, -13, 0.5);

    // Cabeza redondeada bien baja
    fillRoundHead(ctx, 4, -12, 8.8, 8.8, '#d4955a');
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.ellipse(2.5, -17, 9.2, 4.8, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-5, -17, 4.5, 8);

    // Ojo perfil natural y sonrisa
    drawNaturalSideEye(ctx, 8.2, -12.5);
    ctx.fillStyle = '#e07a5f';
    ctx.fillRect(6.5, -10, 2.2, 1.4);
    ctx.fillStyle = '#b54434';
    ctx.fillRect(7.5, -7.8, 3.5, 1.5);

    ctx.restore();
    return;
  }

  // --- MODO ESCALERA O EXPLORADOR ARRIBA (Espalda) ---
  if (onLadder || facing === 'up') {
    const legL = onLadder ? Math.sin(walkPhase) * 4 : stride * 4.5;
    const legR = onLadder ? -Math.sin(walkPhase) * 4 : -stride * 4.5;
    const armL = onLadder ? -Math.sin(walkPhase) * 5.2 : -stride * 2.5;
    const armR = onLadder ? Math.sin(walkPhase) * 5.2 : stride * 2.5;

    // Piernas + tenis púrpura
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(-5.5, 4 + legL * 0.45, 3.8, 9);
    ctx.fillRect(1.7, 4 + legR * 0.45, 3.8, 9);
    ctx.fillStyle = '#6a1b9a';
    ctx.fillRect(-6.5, 11 + legL * 0.45, 5.5, 4.5);
    ctx.fillRect(1, 11 + legR * 0.45, 5.5, 4.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6.5, 14 + legL * 0.45, 5.5, 1.8);
    ctx.fillRect(1, 14 + legR * 0.45, 5.5, 1.8);

    // Shorts mezclilla
    ctx.fillStyle = '#2b4c7e';
    ctx.fillRect(-7, -1 + bob, 14, 7);

    // Brazos a los lados
    ctx.fillStyle = '#0d2b45';
    ctx.fillRect(-10.5, -13 + bob + armL * 0.5, 3.8, 10.5);
    ctx.fillRect(6.7, -13 + bob + armR * 0.5, 3.8, 10.5);
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(-10.5, -2.5 + bob + armL * 0.5, 3.8, 3);
    ctx.fillRect(6.7, -2.5 + bob + armR * 0.5, 3.8, 3);

    // Chaqueta azul turquí
    ctx.fillStyle = '#0d2b45';
    ctx.fillRect(-7.5, -14 + bob, 15, 14);

    // Morral escolar púrpura
    ctx.fillStyle = '#5a189a';
    ctx.fillRect(-6.5, -13 + bob, 13, 13.5);
    ctx.fillStyle = '#9d4edd';
    ctx.fillRect(-4.8, -9 + bob, 9.6, 6.5);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-1, -10 + bob, 2, 2);

    // Cabeza de espalda con cabello negro y cola natural cayendo por la espalda
    fillRoundHead(ctx, 0, -24 + bob, 9.2, 9.2, '#141414');
    // Cola cayendo suavemente hacia la espalda (no flotando arriba)
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.moveTo(-2.5, -24 + bob);
    ctx.quadraticCurveTo(0, -17 + bob, -2 + stride * 1.4, -12 + bob);
    ctx.lineTo(2 + stride * 1.4, -12 + bob);
    ctx.quadraticCurveTo(3.5, -17 + bob, 2.5, -24 + bob);
    ctx.closePath();
    ctx.fill();
    // Moña púrpura nítida en la nuca
    ctx.fillStyle = '#7b2cbf';
    ctx.beginPath();
    ctx.ellipse(0, -24.5 + bob, 3.2, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c77dff';
    ctx.fillRect(-1.2, -25.5 + bob, 2.4, 1.4);

    ctx.restore();
    return;
  }

  // --- MODO EXPLORADOR FRENTE (Abajo) ---
  if (facing === 'down') {
    const legL = stride * 4.2;
    const legR = -stride * 4.2;
    const armAngle = moving ? stride * 0.14 : 0;

    // Piernas + tenis púrpura
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(-5.5, 4 + legL * 0.4, 3.8, 9);
    ctx.fillRect(1.7, 4 + legR * 0.4, 3.8, 9);
    ctx.fillStyle = '#6a1b9a';
    ctx.fillRect(-6.5, 11 + legL * 0.4, 5.5, 4.5);
    ctx.fillRect(1, 11 + legR * 0.4, 5.5, 4.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6.5, 14 + legL * 0.4, 5.5, 1.8);
    ctx.fillRect(1, 14 + legR * 0.4, 5.5, 1.8);

    // Shorts mezclilla
    ctx.fillStyle = '#2b4c7e';
    ctx.fillRect(-7, -1 + bob, 14, 7);

    // Correas morral
    ctx.fillStyle = '#5a189a';
    ctx.fillRect(-8.5, -13 + bob, 2, 12);
    ctx.fillRect(6.5, -13 + bob, 2, 12);

    // Camiseta rosa con franja blanca + chaqueta azul turquí abierta
    ctx.fillStyle = '#ff758f';
    ctx.fillRect(-6, -14 + bob, 12, 13);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -10 + bob, 12, 2.8);
    ctx.fillRect(-6, -5 + bob, 12, 1.8);
    ctx.fillStyle = '#0d2b45';
    ctx.fillRect(-7.8, -14 + bob, 3.8, 13);
    ctx.fillRect(4, -14 + bob, 3.8, 13);

    // Brazos pivoteados suavemente desde los hombros
    ctx.save();
    ctx.translate(-8.5, -12.5 + bob);
    ctx.rotate(armAngle);
    ctx.fillStyle = '#1b4965';
    ctx.fillRect(-2, 0, 3.6, 9.5);
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(-2, 9.5, 3.6, 2.8);
    ctx.restore();

    ctx.save();
    ctx.translate(8.5, -12.5 + bob);
    ctx.rotate(-armAngle);
    ctx.fillStyle = '#1b4965';
    ctx.fillRect(-1.6, 0, 3.6, 9.5);
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(-1.6, 9.5, 3.6, 2.8);
    ctx.restore();

    // Sutil asomo lateral de la cola cayendo detrás de la oreja derecha + moña discreta (sin bulto alto)
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.ellipse(9.5, -20 + bob, 2.6, 5.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9d4edd';
    ctx.fillRect(7.2, -25.5 + bob, 3, 2.6);

    // Cabeza redondeada
    fillRoundHead(ctx, 0, -24 + bob, 9.2, 9.2, '#d4955a');
    // Cabello y flequillo suave pegado a la cabeza
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.ellipse(0, -29 + bob, 9.6, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-9.5, -29 + bob, 2.8, 8.5);
    ctx.fillRect(6.7, -29 + bob, 2.8, 8.5);

    // Ojos naturales (no saltones) + mejillas + sonrisa amable
    drawNaturalFrontEyes(ctx, -23.5 + bob, 3.6);
    ctx.fillStyle = '#e07a5f';
    ctx.fillRect(-6.5, -20 + bob, 2.4, 1.5);
    ctx.fillRect(4.1, -20 + bob, 2.4, 1.5);
    ctx.fillStyle = '#b54434';
    ctx.fillRect(-2.5, -18.2 + bob, 5, 1.6);

    ctx.restore();
    return;
  }

  // --- PERFIL IZQUIERDA / DERECHA (Explorador y Arcade 2D) ---
  // Pivote anatómico real en cadera (0, 1+bob) y hombro (0, -12+bob)
  if (facing === 'left') ctx.scale(-1, 1);

  const lean = turbo && moving ? 0.09 : moving ? 0.03 : 0;
  ctx.rotate(lean);

  const gaitAngle = inAir
    ? vy < 0
      ? 0.44
      : -0.26
    : moving
    ? Math.sin(walkPhase * (turbo ? 1.25 : 1.0)) * (turbo ? 0.56 : 0.42)
    : 0;

  // 1. Pierna trasera (pivota desde la cadera: y = 1 + bob)
  ctx.save();
  ctx.translate(0, 1 + bob);
  ctx.rotate(-gaitAngle);
  ctx.fillStyle = '#24416b';
  ctx.fillRect(-2.8, 0, 5.6, 5);
  ctx.fillStyle = '#c48349';
  ctx.fillRect(-2.0, 4.5, 4.0, 6.8);
  ctx.fillStyle = '#5a189a';
  ctx.fillRect(-2.2, 10.5, 7.2, 3.8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-2.2, 13.3, 7.2, 1.5);
  ctx.restore();

  // 2. Brazo trasero (pivota desde el hombro: y = -12 + bob, en fase opuesta a la pierna trasera)
  if (!carrying) {
    ctx.save();
    ctx.translate(0, -12 + bob);
    ctx.rotate(gaitAngle * 0.85);
    ctx.fillStyle = '#0b2239';
    ctx.fillRect(-1.8, 0, 3.6, 9);
    ctx.fillStyle = '#c48349';
    ctx.fillRect(-1.7, 8.8, 3.4, 2.8);
    ctx.restore();
  }

  // 3. Morral escolar atrás
  ctx.fillStyle = '#5a189a';
  ctx.fillRect(-11, -13.5 + bob, 6.5, 13.5);
  ctx.fillStyle = '#9d4edd';
  ctx.fillRect(-10, -10.5 + bob, 4.5, 6.8);

  // 4. Torso perfil: chaqueta azul turquí + camiseta rosa/blanco
  ctx.fillStyle = '#0d2b45';
  ctx.fillRect(-5.5, -14 + bob, 10.5, 14.5);
  ctx.fillStyle = '#ff758f';
  ctx.fillRect(1, -13 + bob, 3.8, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1.8, -9 + bob, 3, 2.6);

  // 5. Pierna delantera (pivota exactamente desde la cadera: y = 1 + bob)
  ctx.save();
  ctx.translate(0, 1 + bob);
  ctx.rotate(gaitAngle);
  ctx.fillStyle = '#2b4c7e';
  ctx.fillRect(-2.8, 0, 5.6, 5);
  ctx.fillStyle = '#d4955a';
  ctx.fillRect(-2.0, 4.5, 4.0, 6.8);
  ctx.fillStyle = '#6a1b9a';
  ctx.fillRect(-2.2, 10.5, 7.8, 3.8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-2.2, 13.3, 7.8, 1.5);
  ctx.restore();

  // 6. Brazo delantero (pivota exactamente desde el hombro: y = -12 + bob)
  if (carrying) {
    ctx.fillStyle = '#1b4965';
    ctx.fillRect(0.5, -12.5 + bob, 12.5, 3.8);
    ctx.fillRect(1.5, -8.5 + bob, 11.5, 3.6);
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(12.5, -12.5 + bob, 3.5, 3.8);
    ctx.fillRect(12.5, -8.5 + bob, 3.5, 3.6);
  } else {
    ctx.save();
    ctx.translate(0, -12 + bob);
    ctx.rotate(-gaitAngle * 0.85);
    ctx.fillStyle = '#1b4965';
    ctx.fillRect(-1.8, 0, 3.8, 9.2);
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(-1.7, 9.0, 3.5, 2.8);
    ctx.restore();
  }

  // 7. Cola de caballo natural anclada en la nuca + moña púrpura visible
  const hairBounce = inAir ? (vy < 0 ? 1.8 : -1.4) : moving ? Math.sin(walkPhase * 1.4) * 1.3 : 0;
  drawSidePonytail(ctx, -6.5, -24 + bob, hairBounce);

  // 8. Cabeza perfil redondeada
  fillRoundHead(ctx, 1, -24 + bob, 8.8, 9.2, '#d4955a');
  ctx.fillStyle = '#141414';
  ctx.beginPath();
  ctx.ellipse(0, -29 + bob, 9.2, 4.6, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-7.5, -29 + bob, 4.8, 8.5);

  // 9. Ojo perfil natural + mejilla + sonrisa
  drawNaturalSideEye(ctx, 5.2, -24.2 + bob);
  ctx.fillStyle = '#e07a5f';
  ctx.fillRect(3.2, -21 + bob, 2.4, 1.5);
  ctx.fillStyle = '#b54434';
  ctx.fillRect(5.2, -18.5 + bob, 3.6, 1.5);

  ctx.restore();
}

/**
 * Renderiza el grupo completo de la BRIGADA JUVENIL DE VOLUNTARIOS (Mateo, Sofía y Camilo)
 * caminando juntos en formación compacta como un solo NPC colectivo.
 */
export function drawBrigadeGroup(ctx, npc, sx, sy, walkPhase = 0) {
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.scale(1.18, 1.18);

  const bobA = Math.abs(Math.sin(walkPhase)) * -1.4;
  const bobB = Math.abs(Math.sin(walkPhase + 1.2)) * -1.4;
  const stepA = Math.sin(walkPhase) * 3.0;
  const stepB = Math.sin(walkPhase + 1.2) * 3.0;

  // Sombra colectiva suave
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Miembro 1 (Izquierda atrás): Sofía con pala/escoba y coleta
  drawYouthVolunteer(ctx, -18, -4 + bobB, stepB, {
    hair: '#3d2616',
    isFemale: true,
    hatColor: '#fb8500',
    tool: 'broom'
  });

  // Miembro 2 (Derecha atrás): Camilo con gorra azul y botiquín
  drawYouthVolunteer(ctx, 18, -4 + bobB, -stepB, {
    hair: '#1b1b1b',
    isFemale: false,
    hatColor: '#0077b6',
    tool: 'kit'
  });

  // Miembro 3 (Centro frente): Mateo empujando carretilla de escombros
  drawYouthVolunteer(ctx, -2, 3 + bobA, stepA, {
    hair: '#2b1b17',
    isFemale: false,
    hatColor: '#facc15',
    tool: 'wheelbarrow'
  });

  ctx.restore();
}

function drawYouthVolunteer(ctx, ox, oy, step, { hair, isFemale, hatColor, tool }) {
  ctx.save();
  ctx.translate(ox, oy);

  // Piernas y botas
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(-4.5, 2 + step * 0.35, 3.5, 9);
  ctx.fillRect(1, 2 - step * 0.35, 3.5, 9);
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(-5, 10 + step * 0.35, 4.5, 3);
  ctx.fillRect(0.5, 10 - step * 0.35, 4.5, 3);

  // Chaleco reflectivo naranja de voluntariado juvenil
  ctx.fillStyle = '#f97316';
  ctx.fillRect(-6.5, -11, 13, 13.5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(-6.5, -5, 13, 2);
  ctx.fillRect(-4.5, -11, 2, 13);
  ctx.fillRect(2.5, -11, 2, 13);

  // Brazos
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(-9, -10, 2.8, 8.5);
  ctx.fillRect(6.2, -10, 2.8, 8.5);
  ctx.fillStyle = '#d4955a';
  ctx.fillRect(-9, -1.5, 2.8, 2.4);
  ctx.fillRect(6.2, -1.5, 2.8, 2.4);

  // Cabeza
  fillRoundHead(ctx, 0, -18.5, 7.2, 7.4, '#d4955a');

  // Cabello y gorra/casco
  ctx.fillStyle = hair;
  if (isFemale) {
    ctx.fillRect(-7.5, -22, 2.4, 9);
    ctx.fillRect(5.1, -22, 2.4, 9);
  }
  ctx.fillStyle = hatColor;
  ctx.beginPath();
  ctx.ellipse(0, -23.5, 7.6, 3.6, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-8.5, -23.5, 17, 2);

  // Ojos naturales + sonrisa
  ctx.fillStyle = '#1b1b28';
  ctx.fillRect(-3.2, -19.2, 1.8, 2.2);
  ctx.fillRect(1.4, -19.2, 1.8, 2.2);
  ctx.fillStyle = '#b54434';
  ctx.fillRect(-1.8, -15, 3.6, 1.3);

  // Herramientas características
  if (tool === 'broom') {
    ctx.fillStyle = '#8d5b4c';
    ctx.fillRect(-11.5, -18, 2, 26);
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(-14.5, 6, 8, 4.5);
  } else if (tool === 'kit') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(7.5, -3, 9, 7.5);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(11, -1.5, 2, 4.5);
    ctx.fillRect(9.8, -0.3, 4.5, 2);
  } else if (tool === 'wheelbarrow') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(7, 0, 15, 8);
    ctx.fillStyle = '#9c6644';
    ctx.fillRect(9, -2, 10, 3);
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(22, 9, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawNpcCharacter(ctx, npc, sx, sy, walkPhase = 0) {
  if (npc.isBrigade) {
    drawBrigadeGroup(ctx, npc, sx, sy, walkPhase);
    return;
  }

  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.scale(1.36, 1.36);

  const bob = npc.roaming ? Math.abs(Math.sin(walkPhase)) * -1.3 : 0;
  const step = npc.roaming ? Math.sin(walkPhase) * 3.2 : 0;
  const isAlcalde = npc.id === 'alcalde';
  const isCuadrilla = npc.isCuadrilla || npc.role === 'cuadrilla';
  const isFemale = npc.gender === 'F' || npc.id === 'maria' || npc.id === 'barrendera' || npc.id === 'granjera';
  const torsoW = isAlcalde ? 22 : npc.isParaglider && !isFemale ? 17 : 15;

  // Escoltas del Alcalde
  if (isAlcalde) {
    for (const ex of [-26, 26]) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath();
      ctx.ellipse(ex, 15, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.fillRect(ex - 5, 3, 4, 11);
      ctx.fillRect(ex + 1, 3, 4, 11);
      ctx.fillStyle = '#1b263b';
      ctx.fillRect(ex - 7, -11, 14, 15);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ex - 2, -11, 4, 6);
      fillRoundHead(ctx, ex, -20, 7.5, 8, '#d4955a');
      ctx.fillStyle = '#111';
      ctx.fillRect(ex - 6, -23, 12, 2.8);
      ctx.fillRect(ex - 7, -27, 14, 4);
    }
  }

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 16, isAlcalde ? 16 : 13, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mochila / arnés de parapente detrás de los pilotos
  if (npc.isParaglider) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-torsoW / 2 - 2, -14 + bob, torsoW + 4, 15);
    ctx.fillStyle = npc.shirt || '#00b4d8';
    ctx.fillRect(-torsoW / 2 - 1, -13 + bob, 3, 12);
    ctx.fillRect(torsoW / 2 - 2, -13 + bob, 3, 12);
  }

  // Piernas + calzado
  ctx.fillStyle = npc.id === 'doctor' ? '#e9ecef' : isCuadrilla ? '#1e3a8a' : '#2b2d42';
  ctx.fillRect(-5.5, 3 + step * 0.4, 4.2, 10);
  ctx.fillRect(1.3, 3 - step * 0.4, 4.2, 10);
  ctx.fillStyle = '#141414';
  ctx.fillRect(-6, 12 + step * 0.4, 5, 3.5);
  ctx.fillRect(1, 12 - step * 0.4, 5, 3.5);

  // Torso / Vestimenta
  ctx.fillStyle = isCuadrilla ? '#f97316' : (npc.shirt || '#3a86ff');
  ctx.fillRect(-torsoW / 2, -13 + bob, torsoW, 16);

  // Detalles de vestimenta según rol
  if (npc.isParaglider) {
    // Correas de arnés de vuelo y franja deportiva
    ctx.fillStyle = '#111827';
    ctx.fillRect(-torsoW / 2 + 2, -13 + bob, 2.2, 15);
    ctx.fillRect(torsoW / 2 - 4.2, -13 + bob, 2.2, 15);
    ctx.fillRect(-torsoW / 2 + 2, -4 + bob, torsoW - 4, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2.5, -10 + bob, 5, 2.2); // emblema ala
  } else if (isCuadrilla) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-torsoW / 2, -6 + bob, torsoW, 2.5);
    ctx.fillRect(-torsoW / 2 + 2, -13 + bob, 2.5, 15);
    ctx.fillRect(torsoW / 2 - 4.5, -13 + bob, 2.5, 15);
  } else if (isAlcalde) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -13 + bob, 8, 12);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-1.5, -12 + bob, 3, 11);
  } else if (npc.id === 'doctor') {
    ctx.fillStyle = '#48cae4';
    ctx.fillRect(-3, -13 + bob, 6, 15);
    ctx.strokeStyle = '#343a40';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -10 + bob, 5, 0, Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#e63946';
    ctx.fillRect(3, -7 + bob, 3, 3);
  } else if (npc.id === 'maria') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-3, -13 + bob, 6, 14);
    ctx.fillStyle = '#ddb892';
    ctx.fillRect(8, -6 + bob, 6, 8);
  } else if (npc.id === 'granjera') {
    ctx.fillStyle = '#3a5a40';
    ctx.fillRect(-6, -8 + bob, 12, 12);
    ctx.fillStyle = '#ddb892';
    ctx.fillRect(-14, -4 + bob, 7, 6);
  } else if (npc.id === 'barrendera') {
    ctx.fillStyle = '#52b788';
    ctx.fillRect(-torsoW / 2, -13 + bob, torsoW, 16);
    ctx.fillStyle = '#8d5b4c';
    ctx.fillRect(10, -14 + bob, 2.5, 29);
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(7, 13, 9, 4);
  } else if (npc.id === 'don_alvaro') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-7, -14 + bob, 14, 4);
    ctx.fillStyle = '#7f4f24';
    ctx.fillRect(-7, -10 + bob, 14, 10);
  } else if (npc.id === 'anciano') {
    ctx.fillStyle = '#7f4f24';
    ctx.fillRect(9, -6 + bob, 2.5, 21);
    ctx.fillRect(8, -6 + bob, 5, 2.5);
  }

  // Brazos
  ctx.fillStyle = isCuadrilla ? '#ea580c' : (npc.shirt || '#3a86ff');
  ctx.fillRect(-torsoW / 2 - 3, -12 + bob - step * 0.25, 3, 10);
  ctx.fillRect(torsoW / 2, -12 + bob + step * 0.25, 3, 10);
  ctx.fillStyle = '#d4955a';
  ctx.fillRect(-torsoW / 2 - 3, -2 + bob - step * 0.25, 3, 2.8);
  ctx.fillRect(torsoW / 2, -2 + bob + step * 0.25, 3, 2.8);

  // Cabeza redondeada
  fillRoundHead(ctx, 0, -23 + bob, isAlcalde ? 10.2 : 8.8, 9.2, '#d4955a');

  // Cabello / Sombrero / Casco / Diferenciación clara M vs F en Parapentistas
  if (isCuadrilla) {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-9, -34 + bob, 18, 7);
    ctx.fillRect(-11, -28 + bob, 22, 2.5);
  } else if (npc.id === 'don_alvaro') {
    ctx.fillStyle = '#e9ecef';
    ctx.fillRect(-9.5, -27 + bob, 2.8, 7);
    ctx.fillRect(6.7, -27 + bob, 2.8, 7);
    ctx.fillRect(-3, -19 + bob, 6, 1.8);
  } else if (npc.id === 'barrendera') {
    ctx.fillStyle = '#52b788';
    ctx.fillRect(-12, -28 + bob, 24, 3);
    ctx.fillRect(-7, -33 + bob, 14, 6);
  } else if (npc.id === 'granjera') {
    ctx.fillStyle = '#ddb892';
    ctx.fillRect(-13, -28 + bob, 26, 3);
    ctx.fillStyle = '#b08968';
    ctx.fillRect(-8, -33 + bob, 16, 6);
  } else if (npc.isParaglider) {
    const hairCol = npc.hair || '#2b1b17';
    if (isFemale) {
      // Piloto Mujer: cabello largo ondulado + banda deportiva / visor arriba
      ctx.fillStyle = hairCol;
      ctx.beginPath();
      ctx.ellipse(0, -28.5 + bob, 9.4, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-10, -28 + bob, 3.2, 13.5);
      ctx.fillRect(6.8, -28 + bob, 3.2, 13.5);
      // Banda / gafas deportivas sobre la frente
      ctx.fillStyle = '#f8f9fa';
      ctx.fillRect(-8.5, -29.5 + bob, 17, 2.4);
      ctx.fillStyle = '#00f5d4';
      ctx.fillRect(-5.5, -30 + bob, 4.5, 3);
      ctx.fillRect(1, -30 + bob, 4.5, 3);
    } else {
      // Piloto Hombre: corte corto atlético + casco/visera deportiva + barba corta sutil
      ctx.fillStyle = hairCol;
      ctx.beginPath();
      ctx.ellipse(0, -28.5 + bob, 9.2, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-8.8, -28 + bob, 2.4, 5);
      ctx.fillRect(6.4, -28 + bob, 2.4, 5);
      // Casco/gorra de vuelo con visera frontal
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-8.5, -31.5 + bob, 17, 3.2);
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(-5.5, -30.5 + bob, 11, 2.2);
      // Barba sutil masculina
      ctx.fillStyle = 'rgba(40,30,25,0.45)';
      ctx.fillRect(-4.5, -16.5 + bob, 9, 2.6);
    }
  } else {
    ctx.fillStyle = npc.hair || '#2b1b17';
    ctx.beginPath();
    ctx.ellipse(0, -28.5 + bob, 9.4, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();
    if (isFemale) {
      ctx.fillRect(-9.8, -28 + bob, 3, 12);
      ctx.fillRect(6.8, -28 + bob, 3, 12);
    } else {
      ctx.fillRect(-8.8, -28 + bob, 2.6, 5.5);
      ctx.fillRect(6.2, -28 + bob, 2.6, 5.5);
    }
  }

  // Ojos naturales (no saltones) + sonrisa
  drawNaturalFrontEyes(ctx, -23.5 + bob, 3.2);

  // Gafas modernas finas y translúcidas de Felipe (sin parecer antifaz)
  if (npc.id === 'felipe' || npc.glasses) {
    // Cristales muy sutiles con leve reflejo
    ctx.fillStyle = 'rgba(186, 230, 253, 0.28)';
    ctx.fillRect(-5.6, -24.8 + bob, 4.2, 2.8);
    ctx.fillRect(1.4, -24.8 + bob, 4.2, 2.8);
    // Montura fina metálica gris pizarra (delgada y elegante)
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 0.7;
    ctx.strokeRect(-5.6, -24.8 + bob, 4.2, 2.8);
    ctx.strokeRect(1.4, -24.8 + bob, 4.2, 2.8);
    // Puente nasal y patillas finas laterales
    ctx.beginPath();
    ctx.moveTo(-1.4, -23.6 + bob);
    ctx.lineTo(1.4, -23.6 + bob);
    ctx.moveTo(-5.6, -23.8 + bob);
    ctx.lineTo(-8.2, -24.2 + bob);
    ctx.moveTo(5.6, -23.8 + bob);
    ctx.lineTo(8.2, -24.2 + bob);
    ctx.stroke();
  }

  ctx.fillStyle = '#b54434';
  ctx.fillRect(-2, -18.2 + bob, 4, 1.5);

  ctx.restore();
}

// --- RENDERIZADORES DE ANIMALES PIXEL-ART (NÍTIDOS, SIN SUPERPOSICIÓN) ---

export function drawDogPixel(ctx, sx, sy, walkPhase = 0, facing = 'right') {
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  if (facing === 'left') ctx.scale(-1, 1);

  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.beginPath();
  ctx.ellipse(0, 9, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = Math.round(Math.sin(walkPhase * 2.2) * 2.5);
  // Patas traseras (más oscuras en plano de fondo)
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(-8 - stride, 2, 3, 7);
  ctx.fillRect(4 + stride, 2, 3, 7);
  // Patas delanteras (plano frontal)
  ctx.fillStyle = '#9c6644';
  ctx.fillRect(-5 + stride, 2, 3, 7);
  ctx.fillRect(7 - stride, 2, 3, 7);

  // Cola alegre y lomo
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(-13, -7 + Math.round(Math.sin(walkPhase * 4) * 1.5), 4, 4);
  ctx.fillStyle = '#b08968';
  ctx.fillRect(-10, -5, 20, 8);
  ctx.fillStyle = '#c89f7c';
  ctx.fillRect(-8, -4, 15, 3);
  // Collar rojo
  ctx.fillStyle = '#e63946';
  ctx.fillRect(7, -5, 3, 7);

  // Cabeza, oreja y hocico
  ctx.fillStyle = '#b08968';
  ctx.fillRect(8, -11, 8, 8);
  ctx.fillRect(14, -7, 4, 4);
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(8, -13, 3, 4);
  ctx.fillStyle = '#111';
  ctx.fillRect(17, -7, 2, 2);
  ctx.fillRect(12, -9, 2, 2);

  ctx.restore();
}

export function drawCatPixel(ctx, sx, sy, walkPhase = 0, facing = 'right') {
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  if (facing === 'left') ctx.scale(-1, 1);

  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 7, 9, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = Math.round(Math.sin(walkPhase * 2.4) * 2);
  ctx.fillStyle = '#495057';
  ctx.fillRect(-6 - stride, 2, 2.5, 5);
  ctx.fillRect(4 + stride, 2, 2.5, 5);
  ctx.fillStyle = '#6c757d';
  ctx.fillRect(-3 + stride, 2, 2.5, 5);
  ctx.fillRect(6 - stride, 2, 2.5, 5);

  // Cola curvada y cuerpo atigrado
  ctx.fillStyle = '#343a40';
  ctx.fillRect(-10, -8 + Math.round(Math.sin(walkPhase * 3) * 1), 2.5, 7);
  ctx.fillStyle = '#6c757d';
  ctx.fillRect(-7, -3, 15, 6);
  ctx.fillStyle = '#495057';
  ctx.fillRect(-3, -3, 2, 4);
  ctx.fillRect(2, -3, 2, 4);

  // Cabeza y orejas puntiagudas
  ctx.fillStyle = '#6c757d';
  ctx.fillRect(6, -8, 7, 6);
  ctx.fillStyle = '#495057';
  ctx.fillRect(6, -11, 2, 3);
  ctx.fillRect(11, -11, 2, 3);
  ctx.fillStyle = '#70e000';
  ctx.fillRect(10, -6, 1.8, 1.8);

  ctx.restore();
}

export function drawHorsePixel(ctx, sx, sy, walkPhase = 0, facing = 'right') {
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  if (facing === 'left') ctx.scale(-1, 1);

  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 17, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = Math.round(Math.sin(walkPhase * 1.6) * 4);
  // Patas de fondo (sombra más oscura)
  ctx.fillStyle = '#4a2800';
  ctx.fillRect(-14 - stride, 2, 4, 14);
  ctx.fillRect(10 + stride, 2, 4, 14);
  ctx.fillStyle = '#111';
  ctx.fillRect(-14 - stride, 15, 4, 2);
  ctx.fillRect(10 + stride, 15, 4, 2);

  // Patas frontales
  ctx.fillStyle = '#6b3e14';
  ctx.fillRect(-10 + stride, 2, 4, 14);
  ctx.fillRect(14 - stride, 2, 4, 14);
  ctx.fillStyle = '#111';
  ctx.fillRect(-10 + stride, 15, 4, 2);
  ctx.fillRect(14 - stride, 15, 4, 2);

  // Cola y tronco
  ctx.fillStyle = '#2b1e16';
  ctx.fillRect(-21, -8, 4, 14);
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(-17, -11, 34, 15);
  ctx.fillStyle = '#9c6644';
  ctx.fillRect(-14, -9, 27, 4);

  // Cuello y crin
  ctx.fillStyle = '#7f4f24';
  ctx.beginPath();
  ctx.moveTo(11, -8);
  ctx.lineTo(18, -24);
  ctx.lineTo(25, -21);
  ctx.lineTo(18, -2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b1e16';
  ctx.fillRect(14, -23, 3, 13);

  // Cabeza y oreja
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(18, -26, 12, 7);
  ctx.fillStyle = '#2b1e16';
  ctx.fillRect(19, -29, 2.5, 3);
  ctx.fillStyle = '#111';
  ctx.fillRect(24, -24, 2, 2);

  ctx.restore();
}

export function drawCowPixel(ctx, sx, sy, walkPhase = 0, facing = 'right') {
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  if (facing === 'left') ctx.scale(-1, 1);

  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 15, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = Math.round(Math.sin(walkPhase * 1.2) * 2.5);
  // Patas fondo
  ctx.fillStyle = '#dee2e6';
  ctx.fillRect(-13 - stride, 2, 4.5, 12);
  ctx.fillRect(8 + stride, 2, 4.5, 12);
  // Patas frente
  ctx.fillStyle = '#f8f9fa';
  ctx.fillRect(-8 + stride, 2, 4.5, 12);
  ctx.fillRect(12 - stride, 2, 4.5, 12);
  ctx.fillStyle = '#212529';
  ctx.fillRect(-8 + stride, 12, 4.5, 3);
  ctx.fillRect(12 - stride, 12, 4.5, 3);

  // Cuerpo blanco con manchas negras
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-16, -10, 32, 14);
  ctx.fillStyle = '#212529';
  ctx.fillRect(-11, -8, 8, 7);
  ctx.fillRect(3, -7, 7, 7);
  // Cola fina
  ctx.fillStyle = '#adb5bd';
  ctx.fillRect(-18, -6, 2, 9);

  // Cabeza, hocico rosado y cuernos
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(14, -14, 11, 10);
  ctx.fillStyle = '#ffb4a2';
  ctx.fillRect(22, -10, 4, 6);
  ctx.fillStyle = '#111';
  ctx.fillRect(19, -12, 2, 2);
  ctx.fillStyle = '#d4a373';
  ctx.fillRect(16, -17, 2.5, 4);
  ctx.fillRect(21, -17, 2.5, 4);

  ctx.restore();
}

export function drawBirdPixel(ctx, sx, sy, animTime = 0) {
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));

  const hop = Math.abs(Math.sin(animTime * 4)) * 2.5;
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  const wing = Math.sin(animTime * 9) * 3;
  ctx.fillStyle = '#6c757d';
  ctx.fillRect(-4, -2 - hop, 8, 4);
  ctx.fillStyle = '#495057';
  ctx.fillRect(2, -5 - hop, 4, 4);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(6, -4 - hop, 2.5, 1.5);
  ctx.fillStyle = '#adb5bd';
  ctx.fillRect(-3, -1 - hop + wing * 0.35, 5, 2.5);

  ctx.restore();
}

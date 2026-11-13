function fillRoundHead(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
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
    ctx.ellipse(0, 17, crouching ? 16 : 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Usar 3+ frames discretos suaves o fase continua fluida
  const stride = moving ? Math.sin(walkPhase * (turbo ? 1.35 : 1.0)) : 0;
  const armSwing = moving ? Math.cos(walkPhase * (turbo ? 1.35 : 1.0)) : 0;
  const bob = moving && !crouching ? Math.abs(Math.sin(walkPhase)) * -2.2 : 0;

  // --- MODO AGACHADA (Pose real en cuclillas, más baja y piernas estilizadas) ---
  if (crouching) {
    if (facing === 'left') ctx.scale(-1, 1);

    // Piernas delgadas dobladas (sin engordar) + tenis púrpura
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
    ctx.fillRect(-16, -7, 9, 13);
    ctx.fillStyle = '#9d4edd';
    ctx.fillRect(-15, -5, 6, 6);

    // Torso bien agachado
    ctx.fillStyle = '#0d2b45';
    ctx.fillRect(-8, -5, 15, 11);
    ctx.fillStyle = '#ff758f';
    ctx.fillRect(2, -4, 5, 9);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, -1, 3, 2);

    // Brazo apoyado abajo
    ctx.fillStyle = '#1b4965';
    ctx.fillRect(0, 1, 5, 7);
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(1, 8, 4, 3);

    // Cabeza redondeada bien baja (notoriamente más baja que de pie)
    fillRoundHead(ctx, 4, -12, 9, 9, '#d4955a');
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.ellipse(2, -17, 9.5, 5, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-6, -17, 4, 8);
    ctx.beginPath();
    ctx.ellipse(-9, -15, 4, 7, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9d4edd';
    ctx.fillRect(-7, -20, 4, 3.5);

    // Ojo y sonrisa
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(7, -14, 4, 4);
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(9, -13, 2, 3);
    ctx.fillStyle = '#b54434';
    ctx.fillRect(7, -8, 4, 2);

    ctx.restore();
    return;
  }

  // --- MODO ESCALERA O EXPLORADOR ARRIBA (Espalda) ---
  if (onLadder || facing === 'up') {
    const legL = onLadder ? Math.sin(walkPhase) * 4 : stride * 5;
    const legR = onLadder ? -Math.sin(walkPhase) * 4 : -stride * 5;
    const armL = onLadder ? -Math.sin(walkPhase) * 5.5 : armSwing * 1.4;
    const armR = onLadder ? Math.sin(walkPhase) * 5.5 : -armSwing * 1.4;

    // Piernas + tenis púrpura
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(-6, 4 + legL * 0.5, 4, 9);
    ctx.fillRect(2, 4 + legR * 0.5, 4, 9);
    ctx.fillStyle = '#6a1b9a';
    ctx.fillRect(-7, 11 + legL * 0.5, 6, 5);
    ctx.fillRect(1, 11 + legR * 0.5, 6, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-7, 14 + legL * 0.5, 6, 2);
    ctx.fillRect(1, 14 + legR * 0.5, 6, 2);

    // Shorts
    ctx.fillStyle = '#2b4c7e';
    ctx.fillRect(-7, -1 + bob, 14, 7);

    // Brazos a los lados (suben si está en escalera)
    ctx.fillStyle = '#0d2b45';
    ctx.fillRect(-11, -13 + bob + armL, 4, 11);
    ctx.fillRect(7, -13 + bob + armR, 4, 11);
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(-11, -3 + bob + armL, 4, 3);
    ctx.fillRect(7, -3 + bob + armR, 4, 3);

    // Chaqueta azul turquí espalda
    ctx.fillStyle = '#0d2b45';
    ctx.fillRect(-8, -14 + bob, 16, 14);

    // Morral escolar púrpura (bien visible en la espalda)
    ctx.fillStyle = '#5a189a';
    ctx.fillRect(-7, -13 + bob, 14, 14);
    ctx.fillStyle = '#9d4edd';
    ctx.fillRect(-5, -9 + bob, 10, 7);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-1, -10 + bob, 2, 2);

    // Cabeza redondeada de espalda + cabello negro + cola alta + moña púrpura
    fillRoundHead(ctx, 0, -24 + bob, 9.5, 9.5, '#141414');
    ctx.fillStyle = '#9d4edd';
    ctx.fillRect(-3, -32 + bob, 6, 4);
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.ellipse(0, -22 + bob + stride * 0.8, 4.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // --- MODO EXPLORADOR FRENTE (Abajo) ---
  if (facing === 'down') {
    const legL = stride * 5;
    const legR = -stride * 5;

    // Piernas + tenis púrpura
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(-6, 4 + legL * 0.4, 4, 9);
    ctx.fillRect(2, 4 + legR * 0.4, 4, 9);
    ctx.fillStyle = '#6a1b9a';
    ctx.fillRect(-7, 11 + legL * 0.4, 6, 5);
    ctx.fillRect(1, 11 + legR * 0.4, 6, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-7, 14 + legL * 0.4, 6, 2);
    ctx.fillRect(1, 14 + legR * 0.4, 6, 2);

    // Shorts mezclilla
    ctx.fillStyle = '#2b4c7e';
    ctx.fillRect(-7, -1 + bob, 14, 7);

    // Correas morral
    ctx.fillStyle = '#5a189a';
    ctx.fillRect(-9, -13 + bob, 2, 12);
    ctx.fillRect(7, -13 + bob, 2, 12);

    // Camiseta rosa con franja blanca + chaqueta azul turquí abierta
    ctx.fillStyle = '#ff758f';
    ctx.fillRect(-6, -14 + bob, 12, 13);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -10 + bob, 12, 3);
    ctx.fillRect(-6, -5 + bob, 12, 2);
    ctx.fillStyle = '#0d2b45';
    ctx.fillRect(-8, -14 + bob, 4, 13);
    ctx.fillRect(4, -14 + bob, 4, 13);

    // Brazos con balanceo sutil (sin parecer bailando)
    ctx.fillStyle = '#1b4965';
    ctx.fillRect(-11, -13 + bob + armSwing * 1.4, 4, 10);
    ctx.fillRect(7, -13 + bob - armSwing * 1.4, 4, 10);
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(-11, -3 + bob + armSwing * 1.4, 4, 3);
    ctx.fillRect(7, -3 + bob - armSwing * 1.4, 4, 3);

    // Cola alta asomando arriba + moña púrpura
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.ellipse(0, -35 + bob, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9d4edd';
    ctx.fillRect(-3, -34 + bob, 6, 3);

    // Cabeza redondeada (no cuadrada)
    fillRoundHead(ctx, 0, -24 + bob, 9.5, 9.5, '#d4955a');
    // Cabello y flequillo
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.ellipse(0, -29 + bob, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-10, -29 + bob, 3, 9);
    ctx.fillRect(7, -29 + bob, 3, 9);

    // Ojos expresivos + mejillas + sonrisa
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -25 + bob, 4, 4);
    ctx.fillRect(2, -25 + bob, 4, 4);
    ctx.fillStyle = '#1b1b1b';
    ctx.fillRect(-5, -24 + bob, 3, 3);
    ctx.fillRect(3, -24 + bob, 3, 3);
    ctx.fillStyle = '#e07a5f';
    ctx.fillRect(-7, -20 + bob, 3, 2);
    ctx.fillRect(4, -20 + bob, 3, 2);
    ctx.fillStyle = '#b54434';
    ctx.fillRect(-3, -18 + bob, 6, 2);

    ctx.restore();
    return;
  }

  // --- PERFIL IZQUIERDA / DERECHA (Explorador y Arcade 2D) ---
  if (facing === 'left') ctx.scale(-1, 1);

  const lean = turbo && moving ? 0.1 : 0;
  ctx.rotate(lean);

  const swing = inAir ? (vy < 0 ? 7 : -5) : stride * 8;

  // Pierna trasera
  ctx.save();
  ctx.translate(-1, 2 + bob);
  ctx.rotate((-swing * Math.PI) / 40);
  ctx.fillStyle = '#2b4c7e';
  ctx.fillRect(-3, -1, 6, 5);
  ctx.fillStyle = '#c68642';
  ctx.fillRect(-2, 4, 4, 7);
  ctx.fillStyle = '#5a189a';
  ctx.fillRect(-2, 10, 7, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-2, 13, 7, 2);
  ctx.restore();

  // Brazo trasero (si no está cargando)
  if (!carrying) {
    ctx.save();
    ctx.translate(0, -11 + bob);
    ctx.rotate((swing * Math.PI) / 38);
    ctx.fillStyle = '#0d2b45';
    ctx.fillRect(-2, 0, 4, 9);
    ctx.fillStyle = '#c68642';
    ctx.fillRect(-2, 9, 4, 3);
    ctx.restore();
  }

  // Morral escolar atrás
  ctx.fillStyle = '#5a189a';
  ctx.fillRect(-12, -14 + bob, 7, 14);
  ctx.fillStyle = '#9d4edd';
  ctx.fillRect(-11, -11 + bob, 5, 7);

  // Torso perfil: camiseta rosa/blanco + chaqueta azul turquí
  ctx.fillStyle = '#0d2b45';
  ctx.fillRect(-6, -14 + bob, 11, 14);
  ctx.fillStyle = '#ff758f';
  ctx.fillRect(1, -13 + bob, 4, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(2, -9 + bob, 3, 3);

  // Pierna delantera
  ctx.save();
  ctx.translate(1, 2 + bob);
  ctx.rotate((swing * Math.PI) / 40);
  ctx.fillStyle = '#2b4c7e';
  ctx.fillRect(-3, -1, 6, 5);
  ctx.fillStyle = '#d4955a';
  ctx.fillRect(-2, 4, 4, 7);
  ctx.fillStyle = '#6a1b9a';
  ctx.fillRect(-2, 10, 8, 4);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-2, 13, 8, 2);
  ctx.restore();

  // Brazo delantero (posición de agarre frontal si carrying === true, o balanceo natural)
  if (carrying) {
    // Ambos brazos extendidos adelante sosteniendo la caja sin superposición
    ctx.fillStyle = '#1b4965';
    ctx.fillRect(2, -13 + bob, 11, 4);
    ctx.fillRect(3, -9 + bob, 10, 4);
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(12, -13 + bob, 4, 4);
    ctx.fillRect(12, -9 + bob, 4, 4);
  } else {
    ctx.save();
    ctx.translate(0, -11 + bob);
    ctx.rotate((-swing * Math.PI) / 36);
    ctx.fillStyle = '#1b4965';
    ctx.fillRect(-2, 0, 4, 10);
    ctx.fillStyle = '#d4955a';
    ctx.fillRect(-2, 10, 4, 3);
    ctx.restore();
  }

  // Cola alta atrás + moña púrpura (siempre presente)
  ctx.fillStyle = '#141414';
  ctx.beginPath();
  ctx.ellipse(-10, -24 + bob + stride * 1.2, 4.5, 9, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9d4edd';
  ctx.fillRect(-8, -29 + bob, 4, 4);

  // Cabeza perfil redondeada
  fillRoundHead(ctx, 1, -24 + bob, 9, 9.5, '#d4955a');
  ctx.fillStyle = '#141414';
  ctx.beginPath();
  ctx.ellipse(0, -29 + bob, 9.5, 5, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -29 + bob, 5, 9);

  // Ojo perfil + mejilla + sonrisa
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(4, -26 + bob, 4, 4);
  ctx.fillStyle = '#1b1b1b';
  ctx.fillRect(6, -25 + bob, 2, 3);
  ctx.fillStyle = '#e07a5f';
  ctx.fillRect(3, -21 + bob, 3, 2);
  ctx.fillStyle = '#b54434';
  ctx.fillRect(5, -18 + bob, 4, 2);

  ctx.restore();
}

export function drawNpcCharacter(ctx, npc, sx, sy, walkPhase = 0) {
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.scale(1.36, 1.36);

  const bob = npc.roaming ? Math.abs(Math.sin(walkPhase)) * -1.4 : 0;
  const step = npc.roaming ? Math.sin(walkPhase) * 3.5 : 0;
  const isAlcalde = npc.id === 'alcalde';
  const torsoW = isAlcalde ? 22 : 16;

  // Escoltas del Alcalde (dos guardaespaldas con gafas oscuras a los lados)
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
      ctx.fillRect(ex - 6, -23, 12, 3); // Gafas de escolta
      ctx.fillRect(ex - 7, -27, 14, 4);
    }
  }

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 16, isAlcalde ? 16 : 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Piernas + zapatos con suela
  ctx.fillStyle = '#2b2d42';
  ctx.fillRect(-6, 3 + step * 0.4, 5, 10);
  ctx.fillRect(1, 3 - step * 0.4, 5, 10);
  ctx.fillStyle = '#111';
  ctx.fillRect(-7, 12 + step * 0.4, 6, 4);
  ctx.fillRect(1, 12 - step * 0.4, 6, 4);
  ctx.fillStyle = '#adb5bd';
  ctx.fillRect(-7, 15 + step * 0.4, 6, 1.5);
  ctx.fillRect(1, 15 - step * 0.4, 6, 1.5);

  // Torso con detalles según oficio
  ctx.fillStyle = npc.shirt;
  ctx.fillRect(-torsoW / 2, -13 + bob, torsoW, 17);

  if (isAlcalde) {
    // Camisa blanca y corbata roja en torso corpulento
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, -13 + bob, 8, 12);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-1.5, -12 + bob, 3, 11);
  } else if (npc.id === 'doctor') {
    // Bata médica abierta + estetoscopio + carnet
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
    // Blazer universitario + blusa blanca + portapapeles de ingeniería
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-3, -13 + bob, 6, 14);
    ctx.fillStyle = '#ddb892';
    ctx.fillRect(8, -6 + bob, 6, 8);
  } else if (npc.id === 'granjera') {
    // Overol de granja + canasta con huevos
    ctx.fillStyle = '#3a5a40';
    ctx.fillRect(-6, -8 + bob, 12, 12);
    ctx.fillStyle = '#ddb892';
    ctx.fillRect(-14, -4 + bob, 7, 6);
    ctx.fillStyle = '#fff';
    ctx.fillRect(-12, -6 + bob, 3, 2);
  } else if (npc.id === 'barrendera') {
    // Chaleco reflectivo sobre uniforme verde claro + escoba barriendo
    ctx.fillStyle = '#ffbe0b';
    ctx.fillRect(-7, -10 + bob, 14, 3);
    ctx.fillStyle = '#7f4f24';
    ctx.fillRect(10, -18 + bob, 2, 32);
    ctx.fillStyle = '#e9c46a';
    ctx.fillRect(7, 12 + step * 0.5, 8, 5);
  } else if (npc.id === 'anciano') {
    // Bastón de madera
    ctx.fillStyle = '#582f0e';
    ctx.fillRect(10, -4 + bob, 2.5, 20);
    ctx.fillRect(8, -4 + bob, 5, 2.5);
  } else if (npc.isParaglider) {
    // Arnés cruzado de parapentista
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -12 + bob);
    ctx.lineTo(6, 2 + bob);
    ctx.moveTo(6, -12 + bob);
    ctx.lineTo(-6, 2 + bob);
    ctx.stroke();
  }

  // Brazos
  ctx.fillStyle = npc.shirt;
  ctx.fillRect(-torsoW / 2 - 3, -12 + bob - step * 0.25, 3, 10);
  ctx.fillRect(torsoW / 2, -12 + bob + step * 0.25, 3, 10);
  ctx.fillStyle = '#d4955a';
  ctx.fillRect(-torsoW / 2 - 3, -2 + bob - step * 0.25, 3, 3);
  ctx.fillRect(torsoW / 2, -2 + bob + step * 0.25, 3, 3);

  // Cabeza redondeada
  fillRoundHead(ctx, 0, -23 + bob, isAlcalde ? 10.5 : 9.2, 9.5, '#d4955a');

  // Cabello / Sombrero según personaje
  if (npc.id === 'don_alvaro') {
    // 70 años: poco cabello arriba (coronilla despejada) y canas blancas a los lados + bigote canoso
    ctx.fillStyle = '#e9ecef';
    ctx.fillRect(-10, -27 + bob, 3, 7);
    ctx.fillRect(7, -27 + bob, 3, 7);
    ctx.fillRect(-3, -19 + bob, 6, 2);
  } else if (npc.id === 'barrendera') {
    // Sombrero verde claro de sol
    ctx.fillStyle = '#52b788';
    ctx.fillRect(-12, -28 + bob, 24, 3);
    ctx.fillRect(-7, -33 + bob, 14, 6);
  } else if (npc.id === 'granjera') {
    // Sombrero campesino de ala ancha
    ctx.fillStyle = '#ddb892';
    ctx.fillRect(-13, -28 + bob, 26, 3);
    ctx.fillStyle = '#b08968';
    ctx.fillRect(-8, -33 + bob, 16, 6);
  } else {
    ctx.fillStyle = npc.hair;
    ctx.beginPath();
    ctx.ellipse(0, -28 + bob, 9.8, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    if (npc.id === 'maria' || (npc.isParaglider && npc.gender === 'F')) {
      // Cabello largo / coleta femenina
      ctx.fillRect(-10, -28 + bob, 3, 12);
      ctx.fillRect(7, -28 + bob, 3, 12);
    } else {
      ctx.fillRect(-9, -28 + bob, 3, 6);
      ctx.fillRect(6, -28 + bob, 3, 6);
    }
  }

  // Gafas de Felipe (experto en tecnología) o gafas de vuelo en Parapentistas
  if (npc.id === 'felipe') {
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-6, -26 + bob, 5, 4);
    ctx.strokeRect(1, -26 + bob, 5, 4);
  } else if (npc.isParaglider) {
    ctx.fillStyle = '#00f5d4';
    ctx.fillRect(-6, -30 + bob, 12, 3);
  }

  // Ojos + sonrisa
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-5, -25 + bob, 4, 3.5);
  ctx.fillRect(1, -25 + bob, 4, 3.5);
  ctx.fillStyle = '#1b1b1b';
  ctx.fillRect(-4, -24 + bob, 2.5, 2.5);
  ctx.fillRect(2, -24 + bob, 2.5, 2.5);
  ctx.fillStyle = '#b54434';
  ctx.fillRect(-2, -18 + bob, 4, 2);

  // Indicador de diálogo + etiqueta corta de nombre
  ctx.fillStyle = npc.resolved ? '#52b788' : '#ffd166';
  ctx.beginPath();
  ctx.arc(0, -38 + bob, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

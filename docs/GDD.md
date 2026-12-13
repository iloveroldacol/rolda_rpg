# Rolda RPG2D — Documento de Diseño de Juego (GDD v0.3.1)
**Crónicas de Resiliencia en Roldanillo, Valle del Cauca**

---

## 1. Visión General
- **Género:** RPG de aventura 2D top-down con gestión comunitaria no lineal, exploración de cuadrantes sectoriales y minijuegos arcade de reconstrucción.
- **Plataformas:** Web (HTML5/Canvas/ES Modules), Android e iOS empaquetable (Capacitor/Cordova). Funciona 100% offline.
- **Estética:** Pixel Art minucioso y cálido, con sombras suaves proyectadas, arquitectura colonial fiel a Roldanillo (destacando la Iglesia La Ermita en ladrillo a la vista, Sanchebas y Los Dos Pinos), farolas ornamentales coloniales (SIN cables ni postes eléctricos que afeen el paisaje) y letreros en las partes superiores de las fachadas.
- **Ciclo Estacional Temporal:** Temporadas de avance automático por tiempo (5 minutos base, acelerables a ~3 minutos con actividades comunitarias).
- **Entorno de Autoría:** Aplicación web independiente (`editor.html`) con colocación de vías, edificios, NPCs, escombros, animales, mobiliario colonial, previsualización fantasma, zoom y exportación/importación en JSON.

---

## 2. Proporciones Oficiales en Píxeles (Sprite & Hitbox Guide)

| Categoría | Entidad | Dimensiones Visuales (px) | Hitbox de Colisión (px) | Escala Render |
| :--- | :--- | :--- | :--- | :--- |
| **Protagonista** | Luci (10 años, morral escolar, tenis púrpura) | 28 × 48 | 20 × 24 | 1.36x |
| **Ciudadanos** | Don Álvaro, Alcalde, Doctor, Felipe, etc. | 28 × 48 | 20 × 24 | 1.36x |
| **Cuadrilla** | Mateo, Camilo, Sofía (Chalecos naranjas, carretillas) | 32 × 48 (48 × 48 con carretilla) | 24 × 26 | 1.36x |
| **Animales** | Perro Criollo | 24 × 16 | 18 × 12 | 1.0x |
| **Animales** | Gato de Tejado | 18 × 12 | 14 × 10 | 1.0x |
| **Animales** | Caballo Campesino | 36 × 32 | 30 × 24 | 1.0x |
| **Animales** | Vaca Normanda | 38 × 28 | 32 × 22 | 1.0x |
| **Animales** | Pájaro del Samán | 12 × 8 | N/A (aire) | 1.0x |
| **Vehículos** | Toyota FJ40 Rojo (Don Álvaro, Sirope ↔ Obelisco) | 78 × 48 | 72 × 42 | 1.68x |
| **Vehículos** | Honda Civic Rojo (Mod 92-96 Deportivo) | 66 × 36 | 60 × 32 | 1.38x |
| **Vehículos** | Suzuki Dzire / Swift 2015 (Plata) | 64 × 36 | 58 × 32 | 1.38x |
| **Vehículos** | Camión de Frutas (Cultivos ↔ Supermercados) | 84 × 44 | 78 × 38 | 1.38x |
| **Vehículos** | Camión de Bomberos (Emergencia Sísmica) | 90 × 46 | 84 × 40 | 1.55x |
| **Vehículos** | Ambulancias (1 normal, hasta 3 en crisis) | 72 × 42 | 66 × 36 | 1.38x |
| **Vehículos** | Motos deportivas, scooters y de trabajo | 40 × 28 | 32 × 22 | 1.38x |
| **Vehículos** | Bicicletas y patines | 26..32 × 20..22 | 22 × 18 | 1.38x |
| **Obstáculos** | Escombros (Ladrillos, tejas, cascajo) | 36 × 28 a 48 × 30 | 34 × 24 | 1.0x |

---

## 3. Sistema de Coordenadas Sectoriales (Grid A1..D4)

El mapa principal de **Roldanillo Centro** (`3200 × 3600 px`) se divide en 16 sectores estándar de `800 × 900 px` cada uno:

- **Fila 1 (Norte):**
  - `A1`: Ronda del Río Norte y Salida a la Reserva
  - `B1`: Sector Iglesia La Ermita y Vía al Voladero Sirope
  - `C1`: Sector Montaña Campesina y Reserva Norte
  - `D1`: Sector Nororiental — Salida a la Reserva Natural
- **Fila 2 (Centro-Norte):**
  - `A2`: Sector Supermercados y Hospedaje El Mirador
  - `B2`: Sector Parque Central del Samán y Parroquia San Sebastián ("Sanchebas")
  - `C2`: Sector Alcaldía Municipal, Hospital San Antonio y Bomberos
  - `D2`: Sector Oriente — Río y Vía Oriental
- **Fila 3 (Centro-Sur):**
  - `A3`: Sector Cultural — Museo Rayo, Universidad del Valle y Colegio GN
  - `B3`: Sector Casa de la Cultura, Jardín Infantil y Ancianato San José
  - `C3`: Sector Bancos, Comercio y Gasolinera
  - `D3`: Sector Cementerio Municipal San Sebastián y Cripta Poética
- **Fila 4 (Sur):**
  - `A4`: Sector Suroccidental — Cultivos de Plátano y Cítricos
  - `B4`: Sector Parque de los Poetas, Obelisco y Hostal Colonial Blanco
  - `C4`: Sector Deportivo — Canchas de Tejo "El Mechazo" y Estadio
  - `D4`: Sector Suroriental — Granja Agroecológica La María y Salida al Campo

---

## 4. Los 8 KPIs y Sistema de Resiliencia Municipal

Cada KPI oscila entre `0` y `100` (puntuación combinada máxima: `800` puntos):
1. **Resiliencia:** Capacidad comunitaria y estructural ante réplicas y desastres.
2. **Economía:** Actividad comercial, mercados campesinos y abastecimiento.
3. **Sociedad:** Cohesión vecinal, ánimo comunitario y tejido social.
4. **Educación:** Recuperación de aulas, universidades y talleres de arte/música.
5. **Empleo:** Ocupación laboral formal e informal en talleres y agro.
6. **Medio Ambiente:** Calidad del aire, limpieza de cuencas y reciclaje de escombros.
7. **Turismo:** Afluencia de visitantes al Museo Rayo, templos y parapentismo.
8. **Movilidad:** Fluidez de calzadas, ausencia de atascos viales y respuesta rápida de ambulancias.

### Drenaje por Escombros en Calles
Cada montículo de escombros sin recoger aplica una penalización continua sobre:
- Movilidad: `-2.5 pts` por escombro.
- Medio Ambiente: `-1.5 pts` por escombro.
- Sociedad: `-0.8 pts` por escombro.

---

## 5. Dinámica de Escombros y Cuadrilla de Jóvenes
- **Objeto Interactivo "Escombros":** Bloquean físicamente a vehículos, peatones y a Luci.
- **Limpieza Manual:** Luci puede pararse frente a cualquier escombro y presionar `[E]` para retirarlo manualmente (+Movilidad, +Ambiente, +Resiliencia).
- **Cuadrilla Juvenil (Mateo, Camilo, Sofía):**
  - En estado pasivo, limpian escombros esporádicamente cada 50 segundos.
  - Al hablar con ellos y activar la **limpieza intensiva**, se despliegan rápidamente con carretillas por las calles limpiando escombros cada 9 segundos.

---

## 6. Edificios, Fachadas Superiores y Regla de ⅓ en Minijuegos

### Letreros en Fachada Superior
Los nombres de los edificios van centrados en la **parte superior de la fachada frontal** (entre el alero del techo y la pared), con placas de contraste y bordes de estado.

### 3 Niveles de Afectación
- **Nivel 3 (Destruido):** Grietas severas, tejas caídas, cinta perimetral amarilla/negra.
- **Nivel 2 (Averiado):** Fisuras diagonales y desprendimientos parciales.
- **Nivel 1 (Normalizado / Intacto):** Estructura consolidada, mampostería limpia.

### Regla del Tercio (⅓)
Cada éxito o acierto dentro de un minijuego suma **1 acierto de 3** (`1/3` = 33.3%, `2/3` = 66.6%, `3/3` = 100%).
Alcanzar los 3 aciertos normaliza completamente la edificación.

### Minijuegos Integrados
1. **Arcade de Apuntalamiento:** 3 cajas de suministros llevadas al punto verde.
2. **Torneo de Tejo:** 3 embocinadas o mechas reventadas en la greda.
3. **Banda Sinfónica / Clarinete:** 3 pasajes musicales interpretados por Luci.
4. **Granja Agroecológica (Nutrición N-P-K):**
   - *Fase 1 (Crecimiento Vegetativo):* Nitrógeno (**N**) para clorofila y hojas.
   - *Fase 2 (Floración y Raíces):* Fósforo (**P**) para ATP y flores vigorosas.
   - *Fase 3 (Llenado de Fruto y Peso):* Potasio (**K**) para transporte de azúcares y cosecha.

---

## 7. Misterios Históricos
1. **Misterio de la Cripta de los Poetas (Sector D3):** Losa de mármol en el Cementerio que guarda el archivo lírico fundacional de Rolda.
2. **Misterio del Túnel Colonial de La Ermita (Sector B1):** Pasadizo secreto subterráneo que conecta el atrio de La Ermita con el Obelisco del Parque de los Poetas (Sector B4).

---

## 8. Temporada Decembrina 🎄
Durante la temporada de diciembre:
- Los postes y cables aéreos se visten de luces navideñas multicolores titilantes.
- Guirnaldas festivas adornan los frentes de templos y casonas.
- Aumenta la credibilidad y el dinamismo económico y turístico en plazas.

---

## 9. Entorno Independiente de Desarrollador: Rolda Dev Studio (`studio/`)
- Aplicación aparte (`studio/index.html` + `dev_server.py`), **totalmente excluida del frontend del jugador y del paquete móvil**.
- Editor de Mundos con cuadrícula sectorial, vías, edificios, portales, NPCs, animales y mobiliario colonial (sin cables ni postes eléctricos).
- Editor de NPCs, Parapentistas (11 nacionalidades oficiales) y Diálogos Condicionales con exportación/importación en **CSV y JSON** y guardado directo en `data/worlds.json` y `data/npcs.json`.

---

## 10. Checklist Pre-Empaquetado (Android & iOS — Pendiente tras Pruebas)
- [ ] **Idiomas en el menú del celular:** Español, Inglés, Francés, Finés, Polaco y Emberá.
- [ ] **Denominación BETA:** Incluir etiqueta `BETA` en el título, versión (`v0.4.0-beta`), portada y menú de créditos.
- [ ] **Logo e Imagen de Presentación (Splash / Cover):** Crear un logo oficial e imagen de presentación antes de generar los paquetes de Android (`.apk`/`.aab`) e iOS (`.ipa` / Xcode).
- [ ] **Empaquetado Móvil:** Excluir `studio/` y `dev_server.py` del build final; conservar únicamente el juego, `data/worlds.json`, `data/npcs.json`, `data/credits.json` y assets.

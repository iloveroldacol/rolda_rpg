# Rolda RPG2D — Crónicas de Resiliencia (v0.2.0 Estable)

Juego RPG de aventura cívica en **2.5D Low-Poly Pixel Art** inspirado en **Roldanillo, Valle del Cauca**, protagonizado por **Luci**.

## Características de esta versión estable (`v0.2.0-stable`)
- **Modo Explorador 2.5D**:
  - Casco urbano ampliado (`3200 × 3600 px`) con calles anchas, aceras, cuadras pobladas de casas tradicionales y modernas, y monumentos emblemáticos: **Iglesia La Ermita**, **Iglesia Sanchebas**, **Iglesia Los Dos Pinos** (con campanario averiado tras el sismo), **Parque de los Poetas con Obelisco intacto** y **Cápsula del Tiempo (450 años)**, **Hostal Blanco** frente al Obelisco, **Museo del Trazo**, **Universidad y Colegios (Chiquinquirá / Colegio GN / Normal)**, **Casa de la Cultura**, **Jardín Infantil**, **Ancianato**, **Centro Deportivo** y **Estadio**.
  - **4 Puertas a Mundos Exteriores**: Vía al Voladero Sirope, Reserva Natural y Montaña, Cultivos Intensivos y Granja, y Ríos y Humedales.
  - **70+ Agentes Viales con 4 Direcciones Cardinales (`Norte`, `Sur`, `Este`, `Oeste`)** sin bloqueos mutuos:
    - **Toyota FJ40 rojo de Don Álvaro** en ruta exclusiva entre el **Voladero Sirope** y el **Obelisco**.
    - **Camiones de Frutas** en ruta exclusiva entre **Cultivos del Campo** y **Supermercados**.
    - **6 Ambulancias**, camioneta del Alcalde, automóviles familiares, camiones ganaderos, 3 tipos de motos, bicicletas, patines y skates.
  - **Parapentes en el cielo** anclados en coordenadas del mundo (hasta 20 en temporada alta Ene–Mar).
- **4 Minijuegos Integrados**:
  1. **Plataformas 2D (Reparación de Edificios)**: Saltar, agacharse, subir escaleras, usar Turbo y transportar suministros.
  2. **Vuelo en Parapente (Voladero Sirope — 4 km)**: Térmicas ascendentes, nubes móviles de turbulencia, filos montañosos, anillos de ruta y aterrizaje en la Diana Oficial de Rolda.
  3. **Cancha de Tejo (Centro Deportivo)**: Lanzamiento parabólico a la caja de greda con Mano, Mecha, Embocinada y Moñona.
  4. **Clarinete con la Banda Sinfónica Municipal (Casa de la Cultura)**: Minijuego musical con audio sintetizado en tiempo real (Web Audio API).
- **Celular Android (`LuciDroid OS 15`)**: Pantalla de inicio con widgets, **RoldaNet**, Contactos con nivel de influencia, Rolda Maps, Hitos estilo *Age of Empires*, DLC Hub y **14 idiomas** (incluyendo soporte RTL para árabe).

## Ejecución local
```bash
python3 -m http.server 8090
```
Luego abre `http://localhost:8090` en el navegador.

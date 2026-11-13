# Rolda — Documento de Diseño de Juego (GDD v0.1)

## 1. Visión General
- **Género:** RPG de aventura y estrategia cívica (inspirado en *Zelda* + gestión de hitos estilo *Age of Empires* + minijuegos *Arcade 2D*).
- **Plataformas objetivo:** Android e iOS (arquitectura web ligera empaquetable con Capacitor; jugable offline y con descarga de contenido opcional desde GitHub tras registro gratuito en Supabase/Firebase).
- **Estética:** Low-Poly Pixel Art (2.5D / 3D ligero con texturas pixel art nítidas sin suavizado).
- **Sin interacción entre jugadores reales:** La red social es 100% ficticia e interna del juego (NPCs de Rolda).

---

## 2. Protagonista: Luci
- **Edad y perfil:** Niña latina de 10 años, habitante de Rolda. **No es parapentista y no usa casco.**
- **Apariencia exacta:**
  - Cabello negro en **cola alta** con **moña púrpura**.
  - **Camiseta rosa con blanco**.
  - **Chaqueta azul turquí**.
  - **Pantalones cortos**.
  - **Tenis púrpura tipo Converse**.
  - **Morral escolar** en la espalda.

---

## 3. Los 7 KPIs (No Lineales) y Sistema de Credibilidad
Cada KPI se mide de `0` a `100` (máximo teórico combinado: `700` puntos).

1. **Resiliencia:** Curva de umbral crítico (por debajo de `25` limita la credibilidad general).
2. **Economía:** Rendimientos decrecientes (alto impacto al salir de crisis `10–40`, menor ganancia marginal `80–100`).
3. **Sociedad:** Curva sigmoide (cohesión lenta al inicio, acelerada en zona media).
4. **Educación:** Efecto acumulativo (lento al inicio; sobre `50` desbloquea opciones estratégicas y potencia Resiliencia y Medio Ambiente).
5. **Empleo:** Efecto escalón ligado a reactivación de comercios, talleres y deportes/turismo.
6. **Medio Ambiente:** Punto de quiebre (descuidarlo bajo `30` detona crisis secundarias sobre Resiliencia y Economía).
7. **Turismo:** Dependiente de infraestructura/ambiente y **multiplicador estacional** (especialmente en temporada de parapentismo).

### Credibilidad / Influencia (Luci y NPCs)
- Tanto Luci como cada NPC poseen un valor de **Credibilidad / Influencia** (`0–100%`).
- La credibilidad de Luci se calcula de forma **no lineal** a partir de los 7 KPIs, aplicando una **penalización por desequilibrio** si un sector prospera destruyendo otro.
- En los diálogos (≥3 opciones de recomendación, **sensibles al orden**), las propuestas ambiciosas requieren superar la resistencia/influencia del NPC objetivo.

---

## 4. Edificios Clave, Sitios de Interés e Hitos (Estilo *Age of Empires*)
Los hitos de Rolda exigen **doble condición**: KPIs mínimos **y** que los edificios estratégicos alcancen un estado mínimo (`Destruido` → `Averiado` → `Normalizado` → `Mejorado`).

### Sitios Emblemáticos de Rolda (Inspirados en Roldanillo)
| Sitio en Rolda | Inspiración Real | KPIs Principales | Rol en Hitos / Jugabilidad |
| :--- | :--- | :--- | :--- |
| **Plaza Central** | Parque Principal | Sociedad, Turismo | Corazón del pueblo; cambia según temporada. |
| **Palacio Cívico** | Alcaldía / Centro | Resiliencia, Sociedad | **Prerrequisito de Hito Administrativo.** |
| **Clínica Valle Vivo** | Hospital | Resiliencia, Sociedad | **Prerrequisito de Crisis Inicial.** |
| **Parque de las Letras y Obelisco** | Parque de los Poetas + Obelisco | Educación, Sociedad, Turismo | Ubicado al lado de la Iglesia La Trinidad; aloja pistas y misterios. |
| **Templo de la Trinidad** | Iglesia La Trinidad | Sociedad, Turismo | Al lado del Parque de los Poetas; patrimonio y cohesión. |
| **Museo del Trazo** | Museo Rayo | Educación, Turismo | Arte, cultura y tesoros ocultos. |
| **Complejo Deportivo Rolda** | Canchas de Tejo, Fútbol, Basketball y centros deportivos | Sociedad, Empleo, Turismo | Eventos comunitarios, **Minijuego de Tejo** y recuperación anímica. |
| **Casa de la Cultura** | Casa de la Cultura y Banda Sinfónica Municipal | Educación, Sociedad, Turismo | Inicia averiada; aloja el **Minijuego de Clarinete con la Banda Sinfónica**. |
| **Colegio Chiquinquirá** | Colegio Chiquinquirá | Educación, Sociedad | Eje de las temporadas escolares. |
| **Colegio GN** | Colegio GN | Educación, Empleo | Eje de las temporadas escolares. |
| **Escuela Normal de Rolda** | Normal Superior | Educación, Resiliencia | Formación docente y prevención de desastres. |
| **Jardín Infantil** | Jardín Infantil Pequeños Sabios | Educación, Sociedad | Atención a la primera infancia. |
| **Ancianato San José** | Hogar del Adulto Mayor | Sociedad, Resiliencia | Cuidado de los mayores y memoria histórica. |
| **Mercado del Valle** | Galería / Comercio | Economía, Empleo | Abastecimiento local y empleo (conectado con el Camión de Frutas desde Cultivos). |
| **Voladero Sirope** | Voladero de Parapente | Turismo, Medio Ambiente | Base del campeonato internacional y **Minijuego de Vuelo en Parapente**. |

---

## 5. Dinámica Estacional (Temporadas)
- **Temporada de Parapentismo (Enero – Marzo):** Llegada de pilotos y turistas internacionales. El impacto en *Turismo*, *Economía* y *Empleo* depende de cómo Luci preparó el pueblo antes de enero.
- **Temporadas Escolares (2 al año):** Actividades en los colegios principales (Chiquinquirá, Colegio GN, Normal), Jardín Infantil, Universidad y centros deportivos.
- **Temporada Decembrina:** Festividades, iluminación en la Plaza Central y alta demanda comercial/ambiental.

---

## 6. Trama y Modos de Juego
1. **Acto 0 (Calma / Tutorial):** Luci recorre Rolda, conoce NPCs (se guardan en Contactos) y aprende a usar su celular.
2. **Detonante (Terremoto):** Alerta en el celular, caída abrupta de los 7 KPIs, grietas y escombros en la ciudad.
3. **Acto 1 (Crisis Inicial):** Modo Explorador + **Modo Minijuego Arcade 2D** (saltar, subir/bajar escaleras, agarrar/soltar suministros, obstáculos accesibles tipo Mario Bros moderno) para normalizar edificios críticos.
4. **Acto 2 (Reconstrucción y Temporadas):** Estrategia de mediano plazo y retroalimentación continua en **RoldaNet** (red social ficticia).
5. **Acto 3 (Rolda Futuro):** Finales múltiples según el nivel y balance de los 7 KPIs.
6. **Maestría (`KPIs > 95%`) y Secretos:** Desbloqueo de niveles especiales, acciones/trucos y tesoros ocultos en el mapa.

---

## 7. Multilenguaje (14 Idiomas)
Español (`es`), Inglés (`en`), Portugués (`pt`), Quechua (`qu`), Finés (`fi`), Polaco (`pl`), Gaélico Escocés (`gd`), Griego (`el`), Árabe (`ar`, con soporte **RTL**), Japonés (`ja`), Ruso (`ru`), Ucraniano (`uk`), Rumano (`ro`) y Chino Mandarín Simplificado (`zh-CN`).

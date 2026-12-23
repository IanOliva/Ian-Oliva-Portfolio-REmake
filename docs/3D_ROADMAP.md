# Roadmap de la escena 3D (survival horror)

Estado: base tecnica optimizada + primera capa de atmosfera. Lo que sigue, en orden sugerido.
Cada punto es un commit (o una serie corta) con alcance cerrado.

## Hecho en esta rama
- Texturas de los .glb recomprimidas: 49.6 MB -> 12.2 MB (`scripts/optimize-glb.py`).
- Sombras configuradas una vez (`useShadowModel`), 3 shadow maps -> 2 mas baratos.
- Hover y camara sobre el loop de R3F (`useFrame`), animacion independiente de los fps.
- Niebla exponencial, parpadeo de luz con reduced-motion, vineta CSS.
- DPR adaptativo con `PerformanceMonitor`.

## Hecho en la segunda tanda
- Modo de calidad Alta/Baja (`lib/quality.js`, `QualityProvider`): autodeteccion, eleccion
  guardada, baja sola si la escena no sostiene los fps. Se cambia desde el panel de Ajustes (`SettingsPanel`).
- Linterna (`Flashlight.jsx`): sigue al cursor, se apunta al centro en secciones, tecla F y
  boton, apagada por defecto en tactil. `FLASHLIGHT_DIM` en `RoomLights.jsx` regula la oscuridad.

## Hecho en la tercera tanda
- Post-procesado (`PostEffects.jsx`, carga diferida, solo en calidad Alta): bloom, grano,
  aberracion cromatica minima y ToneMapping ACES explicito. Requiere `@react-three/postprocessing`.
- Audio espacial sintetizado (sin archivos): tono de fondo (`RoomTone`) y zumbido posicional
  de la lampara que baja con el parpadeo (`LampHum`). Boton de sonido y preferencia guardada.

## Hecho en la duodecima tanda
- Limpieza de codigo muerto: se borran `SceneSettings`, `QualityToggle`, `FlashlightToggle`,
  `SoundToggle` (reemplazados por `SettingsPanel`) y `LoadingScreen` (reemplazada por `IntroScreen`).
- Arreglo de i18n: la puerta se leia en espanol con el sitio en ingles; es y en tienen las mismas claves.
- Tests automaticos con Vitest (`npm test`, ver `docs/TESTING.md`).

## Hecho en la undecima tanda
- Lint: `usePortfolio` y el objeto de contexto salen de `PortfolioContext.jsx` (que solo exporta el
  proveedor); `BoardLight` copia las refs dentro del efecto.

## Hecho en la decima tanda
- Panel de Ajustes (idioma, graficos, linterna y sonido) como elemento de la barra de navegacion y
  como opcion de la pantalla de bienvenida (`SettingsPanel`, `WelcomeSettings`). El atajo F de la
  linterna vive en `useFlashlightShortcut` (siempre montado), no en el panel.

## Hecho en la novena tanda
- Expediente de "Sobre mi" en el pizarron; intro en la pantalla de bienvenida y ambient al pulsar "Continuar".

## Hecho en la octava tanda
- Pizarron inspeccionable: sin modal, hover/clic con narracion por foto (`data/inspection.js`).

## Hecho en la sexta tanda
- Decals de suciedad (`data/roomDecals.js`, texturas generadas con `scripts/generate-decals.py`).
- Polvo que se ilumina con la linterna (`DustMotes.jsx`, `dustCount` en `lib/quality.js`).

## Hecho en la cuarta tanda
- Sonido por objeto al interactuar (`audio/objectSounds.js`).
- Audio unificado en `src/audio/` (catalogo con volumen por sonido, gestor, mute global).
  Ver `docs/AUDIO.md`.

## Siguiente (alcance: mejorar la sala actual; sin sala nueva ni cambios de camara)
1. **Props narrativos y textos del narrador.** Tono decidido: **estilo Silent Hill** (intimo y
   psicologico: frases cortas, perdida, culpa, lo que no se dice). Faltan elegir los props
   (notas, calendario, marcas en la pared, polaroids...) y que datos reales esconder en ellos.
2. **Objetos que reaccionan**: el telefono suena hasta que se revisa (necesita un mp3 de timbre en
   bucle), el pizarron cambia una vez visitado.
3. **Peso de carga**: `ambient.mp3` pesa ~9 MB (ver comando de `ffmpeg` en `docs/AUDIO.md`) y los
   modelos se pueden comprimir con `gltf-transform` (Draco/Meshopt).
4. **Sonido posicional por objeto** (que cada sonido salga de su lugar, como el zumbido de la lampara).
5. **Inspeccion en otros objetos**: el mecanismo del pizarron (`data/inspection.js`) es generico.
6. **Detalles**: imagen faltante `public/projects/fakegram.png` (ver el TODO en `data/projects.js`).

## Presupuesto de rendimiento sugerido
| Metrica | Objetivo |
|---|---|
| Draw calls | < 100 |
| Triangulos | < 150k (hoy ~60k) |
| Peso total de modelos | < 10 MB |
| Shadow maps | <= 2 |
| FPS en equipo medio | 60 |

Medirlo con `<Stats />` de drei y `renderer.info` (`gl.info.render.calls`).

## Checklist manual (no se pudo ejecutar el build en el entorno donde se escribio esto)
- [ ] `npm install && npm run lint && npm run build` sin errores
- [ ] Los 8 modelos cargan y se ven bien (comparar texturas contra la rama anterior)
- [ ] Hover: brillo al entrar, se apaga solo, sin quedarse pegado
- [ ] Viaje de camara a cada seccion y regreso, sin saltos al terminar
- [ ] Parpadeo de la lampara: ocurre solo, no durante una seccion abierta, y no con
      `prefers-reduced-motion`
- [ ] Niebla/vineta: el texto de la UI sigue legible
- [ ] Sombras sin "acne" (rayas) en la pared y el piso
- [ ] Linterna: sigue al cursor, se apunta al centro al abrir una seccion, F la alterna
      (y no actua al escribir en el formulario), el cuarto sigue siendo legible
- [ ] Post-procesado: la imagen no se ve mas lavada ni mas oscura que antes (ToneMapping);
      en Baja no se descarga el chunk; con reduced-motion no hay grano
- [ ] Ajustes: aparece al final de la barra y en la bienvenida; idioma, graficos, linterna y sonido
      cambian al instante; Esc o un clic afuera cierran el panel (Esc no sale ademas de la
      inspeccion); F sigue funcionando con el panel cerrado; el panel no queda recortado por la barra
- [ ] Expediente: aparece debajo del mapa, atado al retrato; clic abre "Sobre mi"; al cerrar se
      sigue en el pizarron; Esc con la ventana abierta solo la cierra
- [ ] Intro en la pantalla de bienvenida (o al primer clic si el navegador bloquea el autoplay);
      al pulsar Continuar se apaga con fundido y entra el ambient; ambos respetan el boton Sonido
- [ ] Pizarron: al seleccionarlo la camara se queda enfrente sin abrir "Sobre mi"; hover en cada
      foto la resalta y el personaje la comenta; la linterna sigue al cursor; Esc / Volver
      regresan la camara; los demas objetos no reaccionan mientras tanto; la puerta se sigue
      desbloqueando al visitarlo
- [ ] Decals: las manchas se ven sobre paredes y piso, sin parpadeo (z-fighting) ni enterradas;
      ajustar posicion/tamano/opacidad en `data/roomDecals.js`
- [ ] Polvo: casi invisible fuera de la luz, se ilumina al cruzar el haz de la linterna, brilla
      cerca de la lampara y queda quieto con reduced-motion (constantes arriba de `DustMotes.jsx`)
- [ ] Audio unificado: clics del navbar, glitch del tema, puerta trabada y soundtrack del Home
      suenan igual que antes (mismos volumenes) y TODOS se callan con el boton Sonido
- [ ] Con los mp3 puestos: cada objeto suena al abrirlo desde el 3D, la barra y el boton de la
      puerta; la puerta bloqueada y abierta suenan distinto
- [ ] Audio: suena tras el primer click, el zumbido baja cuando la lampara parpadea, el boton
      Sonido silencia y recuerda la eleccion, y se calla al cambiar de pestana
- [ ] Selector Alta/Baja: en Baja desaparecen las sombras y baja la resolucion; la eleccion persiste

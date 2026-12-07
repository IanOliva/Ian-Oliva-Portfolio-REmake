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
  guardada, baja sola si la escena no sostiene los fps. Selector en `SceneSettings`.
- Linterna (`Flashlight.jsx`): sigue al cursor, se apunta al centro en secciones, tecla F y
  boton, apagada por defecto en tactil. `FLASHLIGHT_DIM` en `RoomLights.jsx` regula la oscuridad.

## Siguiente (alcance: mejorar la sala actual; sin sala nueva ni cambios de camara)
1. **Post-procesado ligero** (`@react-three/postprocessing`): grano, aberracion cromatica
   minima, bloom bajo sobre la lampara. Colgarlo de `settings.postprocessing`.
2. **Audio posicional** (`PositionalAudio` de drei): zumbido de la lampara sincronizado con
   `useHorrorFlicker`, ruido al pasar sobre objetos, ambiente de fondo. Respetar el mute.
3. **Contenido y detalle de la sala**: props narrativos (notas, polaroids, manchas, sangre
   seca en el piso/paredes con decals), objetos que reaccionan (el telefono suena, el
   pizarron cambia), y mas textos de narrador por objeto.
4. **Compresion de modelos**: `gltf-transform optimize` con Draco/Meshopt y KTX2.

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
- [ ] Selector Alta/Baja: en Baja desaparecen las sombras y baja la resolucion; la eleccion persiste

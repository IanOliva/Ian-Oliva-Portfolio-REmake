# Roadmap de la escena 3D (survival horror)

Estado: base tecnica optimizada + primera capa de atmosfera. Lo que sigue, en orden sugerido.
Cada punto es un commit (o una serie corta) con alcance cerrado.

## Hecho en esta rama
- Texturas de los .glb recomprimidas: 49.6 MB -> 12.2 MB (`scripts/optimize-glb.py`).
- Sombras configuradas una vez (`useShadowModel`), 3 shadow maps -> 2 mas baratos.
- Hover y camara sobre el loop de R3F (`useFrame`), animacion independiente de los fps.
- Niebla exponencial, parpadeo de luz con reduced-motion, vineta CSS.
- DPR adaptativo con `PerformanceMonitor`.

## Siguiente
1. **Post-procesado ligero** (`@react-three/postprocessing`): grano, aberracion cromatica
   minima, bloom bajo sobre la lampara. Instalar con `npm i @react-three/postprocessing`
   (actualiza el lockfile). Mantenerlo desactivable en el modo de baja calidad.
2. **Modo de calidad** (alta/baja) en un contexto: baja = sin sombras de punto, sin
   post-procesado, DPR 1. Activarlo por defecto en moviles y con `PerformanceMonitor`.
3. **Linterna**: `SpotLight` hija de la camara, apuntando al cursor; el resto del cuarto
   mas oscuro (bajar `ambientLight` y la luz frontal de `RoomLights`).
4. **Audio posicional** (`PositionalAudio` de drei): zumbido de la lampara sincronizado con
   `useHorrorFlicker`, ruido al pasar sobre objetos, ambiente de fondo.
5. **Compresion de modelos de verdad**: `gltf-transform optimize` con Draco/Meshopt y KTX2
   (necesita `toktx`). `useGLTF` ya soporta Draco y Meshopt sin cambios de codigo; KTX2 requiere
   `useKTX2` o configurar el `KTX2Loader`.
6. **Segunda sala / pasillo** (`CorridorPreview` ya existe): sistema de zonas con carga
   diferida por zona (`React.lazy` + `Suspense`) y puerta de transicion.
7. **Camaras fijas estilo Resident Evil** por sala, con transicion corta con corte (hoy hay
   viaje suave hacia cada objeto).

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

# Tests automaticos (Vitest)

## Primera vez

    npm install -D vitest

Despues conviene commitear `package.json` y `package-lock.json`.

## Correr

    npm test              # una vez
    npm run test:watch    # se vuelven a correr al guardar

## Que cubren (`src/tests/`)

| Archivo | Que protege |
|---|---|
| `soundManager.test.js` | volumen, mute, fundidos, autoplay bloqueado |
| `objectSounds.test.js` | cada objeto apunta a un sonido que existe |
| `boardLayout.test.js` | fotos dentro del corcho, sin superponerse, hilos que no tapan fotos |
| `inspection.test.js` | cada foto del pizarron tiene su texto en es y en |
| `i18n.test.js` | es y en con las mismas claves; no hay `t("...")` sin traduccion |
| `hooks.test.js` | Escape / clic afuera y la tecla F |
| `settingsUi.test.jsx` | panel de Ajustes, bienvenida y barra (render en servidor) |

No cubren la escena 3D (luces, camara, shaders): eso se sigue revisando a ojo en el navegador.

## Agregar un test

Crear `src/tests/algo.test.js`, importar `describe`, `it` y `expect` desde `vitest` y usar el
alias `@/` como en el resto del codigo. Los dobles de `Audio` y `localStorage` estan en
`src/tests/helpers/fakeBrowser.js`.

Si un test falla despues de un cambio intencional (por ejemplo, mover una foto del pizarron),
primero revisar si el cambio rompe algo real y recien despues ajustar el test.

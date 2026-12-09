import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, lazy, Suspense } from "react";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import { initGA } from "./utils/Analitics";
import { usePageTracking } from "./hooks/usePageTracking";
import { LanguageProvider } from "./context/LanguageProvider";
import RouteLoading from "./components/ui/RouteLoading";

// Aislado en su propio chunk: RoomPreview carga three.js + @react-three/fiber
// + @react-three/drei + los modelos 3D. Solo se descarga al entrar a la
// habitación, que es la página principal ("/").
const RoomPreview = lazy(() => import("./pages/RoomPreview"));

// Componente interno que usa el hook
function AppRoutes() {
  usePageTracking(); // Ahora SÍ tiene acceso al router

  return (
    <Routes>
      <Route
        index
        element={
          <Suspense
            fallback={
              <LanguageProvider>
                <RouteLoading />
              </LanguageProvider>
            }
          >
            <RoomPreview />
          </Suspense>
        }
      />
      {/* La dirección anterior de la habitación sigue funcionando */}
      <Route path="/room-preview" element={<Navigate to="/" replace />} />
      {/* El sitio con scroll de antes, ya sin pasar por la intro */}
      <Route
        path="/classic"
        element={
          <LanguageProvider>
            <Home />
          </LanguageProvider>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  useEffect(() => {
    // Inicializar GA cuando la app carga
    initGA();
  }, []);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
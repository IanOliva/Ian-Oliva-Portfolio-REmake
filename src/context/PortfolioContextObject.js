import { createContext } from "react";

// El objeto de contexto vive aparte del proveedor: un archivo .jsx que exporta componentes no
// debe exportar ademas otras cosas (regla react-refresh/only-export-components de ESLint).
export const PortfolioContext = createContext(null);

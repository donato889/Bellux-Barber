import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Importa los componentes principales de la página y del acceso del propietario.
import Header from "./components/header";
import Main from "./components/main";
import Footer from "./components/footer";
import LoginDueno from "./components/LoginDueno";
import PanelDueno from "./components/PanelDueno";

// Importa los archivos CSS que contienen los estilos de la aplicación.
import "./header.css";
import "./main.css";
import "./footer.css";
import "./App.css";

// Organiza la estructura de la página principal.
function PaginaPrincipal() {
    return (
        <>
            {/* Muestra el encabezado, el contenido principal y el pie de página. */}
            <Header />
            <Main />
            <Footer />
        </>
    );
}

// Controla el acceso del propietario al panel de administración.
function AccesoDueno() {

    // Comprueba si existe un token guardado en el navegador para verificar la sesión.
    const [autenticado, setAutenticado] = useState(
        Boolean(localStorage.getItem("tokenDueno"))
    );

    // Guarda el token recibido cuando el propietario inicia sesión correctamente.
    const ingresar = (respuesta) => {
        localStorage.setItem("tokenDueno", respuesta.token);

        // Actualiza el estado de autenticación para permitir el acceso al panel.
        setAutenticado(true);
    };

    // Controla el cierre de sesión del propietario.
    const cerrarSesion = () => {

        // Elimina el token guardado en el navegador.
        localStorage.removeItem("tokenDueno");

        // Actualiza el estado para indicar que la sesión está cerrada.
        setAutenticado(false);
    };

    // Comprueba si el propietario está autenticado y muestra su panel de administración.
    if (autenticado) {
        return <PanelDueno alCerrarSesion={cerrarSesion} />;
    }

    // Si no existe una sesión activa, muestra la pantalla de inicio de sesión.
    return (
        <LoginDueno
            // Permite regresar a la página principal.
            alVolver={() => window.location.href = "/"}

            // Envía la función encargada de guardar el token al iniciar sesión.
            alIngresar={ingresar}
        />
    );
}

// Organiza las rutas principales de la aplicación.
function App() {
    return (
        // Habilita la navegación entre las diferentes páginas del sitio.
        <BrowserRouter>

            {/* Contiene las rutas disponibles de la aplicación. */}
            <Routes>

                {/* Muestra la página principal cuando se ingresa al sitio. */}
                <Route path="/" element={<PaginaPrincipal />} />

                {/* Muestra el acceso del propietario y controla la entrada a su panel. */}
                <Route path="/dueno" element={<AccesoDueno />} />

                {/* Redirige a la página principal cuando se ingresa a una ruta inexistente. */}
                <Route path="*" element={<Navigate to="/" replace />} />

            </Routes>
        </BrowserRouter>
    );
}

// Exporta el componente principal para que pueda utilizarse en otros archivos.
export default App;
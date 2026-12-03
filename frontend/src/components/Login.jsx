// Importa React y el hook useState para controlar los datos del formulario.
import React, { useState } from "react";

// Importa la conexión con el backend para realizar solicitudes.
import { api } from "../services/api";

// Importa los estilos del formulario de acceso.
import "./Acceso.css";

// Componente encargado de mostrar el formulario de inicio de sesión del cliente.
function Login({ alCambiar, alIngresar }) {
    // Almacena el correo electrónico ingresado.
    const [email, setEmail] = useState("");

    // Almacena la contraseña ingresada.
    const [password, setPassword] = useState("");

    // Guarda los mensajes de error del inicio de sesión.
    const [error, setError] = useState("");

    // Función que procesa el envío del formulario.
    const manejarEnvio = async (e) => {
        // Evita que el formulario recargue la página al enviarse.
        e.preventDefault();

        // Limpia cualquier mensaje de error anterior.
        setError("");

        try {
            // Envía el correo y la contraseña al backend para iniciar sesión.
            const respuesta = await api.post("/auth/login", {
                email,
                password
            });

            // Envía los datos recibidos del servidor al componente principal.
            alIngresar(respuesta.data);
        } catch (error) {
            // Muestra el mensaje enviado por el servidor o uno predeterminado.
            setError(
                error.response?.data?.mensaje ||
                "No se pudo iniciar sesión."
            );
        }
    };

    // Renderiza el formulario de inicio de sesión.
    return (
        <form className="form-acceso acceso-cliente" onSubmit={manejarEnvio}>
            {/* Identificación visual de la sección de acceso. */}
            <div className="acceso-marca">
                <span>ACCESO DE CLIENTES</span>
                <div></div>
            </div>

            {/* Título y descripción del formulario. */}
            <h2>Bienvenido</h2>
            <p className="acceso-descripcion">
                Iniciá sesión para gestionar tus turnos.
            </p>

            {/* Campo para ingresar el correo electrónico. */}
            <label>Correo electrónico</label>
            <input
                type="email"
                value={email}
                // Actualiza el estado cada vez que cambia el correo.
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu correo electrónico"
                required
            />

            {/* Campo para ingresar la contraseña. */}
            <label>Contraseña</label>
            <input
                type="password"
                value={password}
                // Actualiza el estado cada vez que cambia la contraseña.
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tu contraseña"
                required
            />

            {/* Muestra un mensaje cuando ocurre un error. */}
            {error && <p className="error-acceso">{error}</p>}

            {/* Botón que envía el formulario para iniciar sesión. */}
            <button className="btn-acceso-principal" type="submit">
                Iniciar sesión
            </button>

            {/* Sección que permite cambiar al formulario de registro. */}
            <p className="acceso-pie">
                ¿Todavía no tenés cuenta?{" "}
                <button
                    type="button"
                    className="enlace-acceso"
                    // Ejecuta la función recibida para cambiar al registro.
                    onClick={alCambiar}
                >
                    Registrate
                </button>
            </p>
        </form>
    );
}

// Exporta el componente para utilizarlo en otras partes de la aplicación.
export default Login;
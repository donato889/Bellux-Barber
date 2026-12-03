// Importa React y el hook useState para controlar los datos del formulario.
import React, { useState } from "react";

// Importa la conexión API utilizada para las operaciones del propietario.
import { apiDueno } from "../services/api";

// Importa los estilos del formulario de inicio de sesión del dueño.
import "./LoginDueno.css";

// Componente encargado de mostrar el acceso al panel del propietario.
function LoginDueno({ alVolver, alIngresar }) {
    // Almacena el correo electrónico ingresado.
    const [email, setEmail] = useState("");

    // Almacena la contraseña ingresada.
    const [password, setPassword] = useState("");

    // Guarda los posibles mensajes de error.
    const [error, setError] = useState("");

    // Función que procesa el envío del formulario.
    const manejarEnvio = async (e) => {
        // Evita que el formulario recargue la página.
        e.preventDefault();

        // Limpia cualquier mensaje de error anterior.
        setError("");

        try {
            // Envía el correo y la contraseña al backend para iniciar sesión.
            const respuesta = await apiDueno.post("/auth/dueno/login", {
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

    // Renderiza el contenedor y el formulario de acceso del propietario.
    return (
        <div className="contenedor-login-dueno">
            <form className="form-dueno" onSubmit={manejarEnvio}>
                {/* Identificación visual del acceso exclusivo. */}
                <div className="marca-dueno">
                    <span>ACCESO EXCLUSIVO</span>
                    <div></div>
                </div>

                {/* Icono representativo del propietario. */}
                <div className="icono-dueno">
                    <span>♛</span>
                </div>

                {/* Título del formulario de acceso. */}
                <h2>Panel de propietario</h2>

                {/* Descripción de la función del panel. */}
                <p className="descripcion-dueno">
                    Ingresá para administrar Bellux Barber.
                </p>

                {/* Campo para ingresar el correo electrónico. */}
                <label>Correo electrónico</label>
                <input
                    type="email"
                    value={email}
                    // Actualiza el estado cuando cambia el correo ingresado.
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Tu correo electrónico"
                    required
                />

                {/* Campo para ingresar la contraseña. */}
                <label>Contraseña</label>
                <input
                    type="password"
                    value={password}
                    // Actualiza el estado cuando cambia la contraseña.
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tu contraseña"
                    required
                />

                {/* Muestra un mensaje si ocurre un error durante el acceso. */}
                {error && <p className="error-dueno">{error}</p>}

                {/* Botón que envía las credenciales para iniciar sesión. */}
                <button className="btn-ingresar-dueno" type="submit">
                    Ingresar al panel
                </button>

                {/* Botón que ejecuta la función para volver a la página principal. */}
                <button
                    className="btn-volver-dueno"
                    type="button"
                    onClick={alVolver}
                >
                    Volver al inicio
                </button>

                {/* Identificación de la barbería al pie del formulario. */}
                <div className="pie-dueno">
                    BELLUX BARBER
                </div>
            </form>
        </div>
    );
}

// Exporta el componente para utilizarlo en otras partes de la aplicación.
export default LoginDueno;
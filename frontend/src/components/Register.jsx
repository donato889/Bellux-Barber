// Importa React y el hook useState para manejar los datos del formulario.
import React, { useState } from "react";

// Importa la conexión a la API del cliente.
import { api } from "../services/api";

// Importa los estilos del formulario de acceso.
import "./Acceso.css";

// Define el componente encargado del registro de nuevos clientes.
function Register({ alCambiar, alIngresar }) {

    // Guarda los datos que se ingresan en el formulario.
    const [datos, setDatos] = useState({
        nombre: "",
        apellido: "",
        email: "",
        password: ""
    });

    // Guarda los mensajes de error que puedan ocurrir.
    const [error, setError] = useState("");

    // Actualiza los datos cada vez que se modifica un campo del formulario.
    const handleChange = (e) => {
        setDatos({
            ...datos,
            [e.target.name]: e.target.value
        });
    };

    // Controla el envío del formulario de registro.
    const manejarEnvio = async (e) => {

        // Evita que el formulario recargue la página.
        e.preventDefault();

        // Limpia cualquier mensaje de error anterior.
        setError("");

        try {
            // Envía los datos para registrar una nueva cuenta.
            await api.post("/auth/registro", datos);

            // Inicia sesión automáticamente después del registro.
            const respuesta = await api.post("/auth/login", {
                email: datos.email,
                password: datos.password
            });

            // Envía la respuesta del inicio de sesión al componente principal.
            alIngresar(respuesta.data);
        } catch (error) {

            // Guarda el mensaje recibido del servidor o uno predeterminado.
            setError(
                error.response?.data?.mensaje ||
                "No se pudo completar el registro."
            );
        }
    };

    // Muestra el formulario de creación de cuenta.
    return (
        <form className="form-acceso acceso-cliente" onSubmit={manejarEnvio}>

            {/* Muestra la identificación visual de Bellux. */}
            <div className="acceso-marca">
                <span>UNITE A BELLUX</span>
                <div></div>
            </div>

            {/* Muestra el título del formulario. */}
            <h2>Crear cuenta</h2>

            {/* Explica la utilidad de crear una cuenta. */}
            <p className="acceso-descripcion">
                Registrate y empezá a reservar tus turnos.
            </p>

            {/* Campo para ingresar el nombre del cliente. */}
            <label>Nombre</label>
            <input
                type="text"
                name="nombre"
                value={datos.nombre}
                onChange={handleChange}
                placeholder="Tu nombre"
                required
            />

            {/* Campo para ingresar el apellido del cliente. */}
            <label>Apellido</label>
            <input
                type="text"
                name="apellido"
                value={datos.apellido}
                onChange={handleChange}
                placeholder="Tu apellido"
                required
            />

            {/* Campo para ingresar el correo electrónico. */}
            <label>Correo electrónico</label>
            <input
                type="email"
                name="email"
                value={datos.email}
                onChange={handleChange}
                placeholder="tu correo electrónico"
                required
            />

            {/* Campo para ingresar la contraseña. */}
            <label>Contraseña</label>
            <input
                type="password"
                name="password"
                value={datos.password}
                onChange={handleChange}
                placeholder="Creá una contraseña"
                required
            />

            {/* Muestra el mensaje de error solamente si existe. */}
            {error && <p className="error-acceso">{error}</p>}

            {/* Botón que envía los datos para crear la cuenta. */}
            <button className="btn-acceso-principal" type="submit">
                Crear cuenta
            </button>

            {/* Permite cambiar al formulario de inicio de sesión. */}
            <p className="acceso-pie">
                ¿Ya tenés cuenta?{" "}
                <button
                    type="button"
                    className="enlace-acceso"
                    onClick={alCambiar}
                >
                    Iniciá sesión
                </button>
            </p>
        </form>
    );
}

// Exporta el componente para utilizarlo en otras partes de la aplicación.
export default Register;
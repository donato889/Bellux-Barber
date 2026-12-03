// Importa React y los hooks necesarios para manejar estados y efectos.
import React, { useEffect, useState } from "react";

// Importa la conexión API utilizada para realizar solicitudes del propietario.
import { apiDueno } from "../services/api";

// Importa los estilos correspondientes a la sección de clientes.
import "./ClientesDueno.css";

// Componente encargado de mostrar los clientes registrados en Bellux Barber.
function ClientesDueno() {
    // Almacena la lista de clientes obtenida desde el servidor.
    const [clientes, setClientes] = useState([]);

    // Controla si la información todavía se está cargando.
    const [cargando, setCargando] = useState(true);

    // Almacena posibles mensajes de error.
    const [error, setError] = useState("");

    // Ejecuta la solicitud al servidor cuando se carga el componente.
    useEffect(() => {
        // Solicita al backend la lista de clientes.
        apiDueno.get("/clientes")
            .then((respuesta) => {
                // Guarda los clientes recibidos en el estado.
                setClientes(respuesta.data);
            })
            .catch((error) => {
                // Guarda el mensaje enviado por el servidor o uno predeterminado.
                setError(
                    error.response?.data?.mensaje ||
                    "No se pudieron cargar los clientes."
                );
            })
            .finally(() => {
                // Finaliza el estado de carga, independientemente del resultado.
                setCargando(false);
            });
    }, []);

    // Muestra un mensaje mientras se obtiene la información.
    if (cargando) {
        return (
            <div className="clientes-cargando">
                Cargando clientes...
            </div>
        );
    }

    // Muestra el mensaje correspondiente si ocurre un error.
    if (error) {
        return (
            <div className="clientes-error">
                {error}
            </div>
        );
    }

    // Muestra la sección principal de clientes.
    return (
        <div className="clientes-dueno">
            {/* Título principal de la sección. */}
            <h2 className="clientes-titulo">Clientes</h2>

            {/* Descripción de la información disponible. */}
            <p className="clientes-descripcion">
                Consultá la información y actividad de tus clientes.
            </p>

            {/* Comprueba si existen clientes registrados. */}
            {clientes.length === 0 ? (
                // Muestra un mensaje cuando la lista está vacía.
                <div className="clientes-vacio">
                    No hay clientes registrados.
                </div>
            ) : (
                // Recorre la lista y genera una tarjeta para cada cliente.
                <div className="clientes-lista">
                    {clientes.map((cliente) => (
                        // Utiliza el ID del cliente como identificador único de la tarjeta.
                        <div className="cliente-card" key={cliente.id}>
                            <div className="cliente-card-superior">
                                {/* Muestra la primera letra del nombre en mayúscula. */}
                                <div className="cliente-inicial">
                                    {cliente.nombre?.charAt(0)?.toUpperCase() || "C"}
                                </div>

                                <div>
                                    {/* Muestra el nombre y apellido del cliente. */}
                                    <h3>
                                        {cliente.nombre} {cliente.apellido}
                                    </h3>

                                    {/* Identifica al usuario como cliente de Bellux. */}
                                    <span>Cliente Bellux</span>
                                </div>
                            </div>

                            {/* Contiene los datos personales y la información del cliente. */}
                            <div className="cliente-datos">
                                <div className="cliente-dato">
                                    {/* Etiqueta del correo electrónico. */}
                                    <span>Email</span>
                                    <strong>{cliente.email}</strong>
                                </div>

                                <div className="cliente-dato">
                                    {/* Etiqueta de los puntos acumulados. */}
                                    <span>Puntos disponibles</span>
                                    <strong className="cliente-puntos">
                                        {cliente.puntos}
                                    </strong>
                                </div>

                                <div className="cliente-dato">
                                    {/* Etiqueta de la fecha de registro. */}
                                    <span>Fecha de registro</span>
                                    <strong>
                                        {/* Convierte la fecha recibida en un formato local argentino. */}
                                        {new Date(cliente.creado_en).toLocaleDateString("es-AR")}
                                    </strong>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// Exporta el componente para utilizarlo en otras partes de la aplicación.
export default ClientesDueno;
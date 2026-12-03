// Importa React y los hooks necesarios para manejar estados y efectos.
import React, { useEffect, useState } from "react";

// Importa la conexión a la API del propietario.
import { apiDueno } from "../services/api";

// Importa los estilos del componente.
import "./PuntosDueno.css";

// Define el componente que muestra los puntos de los clientes.
function PuntosDueno() {

    // Guarda la lista de clientes y sus datos relacionados con los puntos.
    const [clientes, setClientes] = useState([]);

    // Controla si los datos todavía se están cargando.
    const [cargando, setCargando] = useState(true);

    // Guarda un mensaje en caso de que ocurra un error.
    const [error, setError] = useState("");

    // Ejecuta el código una sola vez cuando se carga el componente.
    useEffect(() => {

        // Realiza una solicitud GET para obtener los puntos de los clientes.
        apiDueno.get("/puntos")

            // Se ejecuta cuando la solicitud se completa correctamente.
            .then((respuesta) => {

                // Muestra en la consola los datos recibidos.
                console.log("PUNTOS RECIBIDOS:", respuesta.data);

                // Guarda los datos recibidos en el estado clientes.
                setClientes(respuesta.data);
            })

            // Se ejecuta si ocurre un error durante la solicitud.
            .catch((error) => {

                // Muestra el error en la consola.
                console.error("ERROR PUNTOS:", error);

                // Guarda el mensaje de error recibido o uno predeterminado.
                setError(
                    error.response?.data?.mensaje ||
                    "No se pudieron cargar los puntos."
                );
            })

            // Se ejecuta al finalizar la solicitud, haya ocurrido un error o no.
            .finally(() => {

                // Indica que la carga de datos terminó.
                setCargando(false);
            });

    }, []);

    // Muestra en la consola el estado actual de la carga.
    console.log("ESTADO CARGANDO:", cargando);

    // Si los datos todavía se están cargando, muestra un mensaje.
    if (cargando) {
        return (
            <div className="puntos-cargando">
                Cargando puntos...
            </div>
        );
    }

    // Si ocurrió un error, muestra el mensaje correspondiente.
    if (error) {
        return (
            <div className="puntos-error">
                {error}
            </div>
        );
    }

    // Devuelve la interfaz con la información de los puntos de los clientes.
    return (
        <div className="puntos-dueno">

            {/* Muestra el título de la sección. */}
            <h2 className="puntos-titulo">Puntos de clientes</h2>

            {/* Explica qué información se puede consultar. */}
            <p className="puntos-descripcion">
                Consultá los puntos disponibles y los canjes realizados.
            </p>

            {/* Comprueba si existen clientes registrados. */}
            {clientes.length === 0 ? (

                // Si la lista está vacía, muestra un mensaje.
                <div className="puntos-vacio">
                    No hay clientes registrados.
                </div>
            ) : (

                // Si hay clientes, genera una tarjeta para cada uno.
                <div className="puntos-lista">

                    {/* Recorre la lista de clientes y muestra sus datos. */}
                    {clientes.map((cliente) => (

                        // Crea una tarjeta identificada por el ID del cliente.
                        <div className="puntos-card" key={cliente.id}>

                            {/* Contiene la parte superior de la tarjeta. */}
                            <div className="puntos-card-superior">

                                {/* Muestra la primera letra del nombre del cliente. */}
                                <div className="puntos-inicial">
                                    {cliente.nombre?.charAt(0)?.toUpperCase() || "C"}
                                </div>

                                {/* Muestra el nombre y el apellido del cliente. */}
                                <div>
                                    <h3>
                                        {cliente.nombre} {cliente.apellido}
                                    </h3>

                                    {/* Indica que se trata del resumen de puntos. */}
                                    <span>Resumen de puntos</span>
                                </div>
                            </div>

                            {/* Agrupa los datos relacionados con los puntos. */}
                            <div className="puntos-resumen">

                                {/* Muestra la cantidad de puntos disponibles. */}
                                <div className="puntos-dato">
                                    <span>Puntos disponibles</span>
                                    <strong>{cliente.puntos}</strong>
                                </div>

                                {/* Muestra la cantidad total de canjes realizados. */}
                                <div className="puntos-dato">
                                    <span>Canjes realizados</span>
                                    <strong>{cliente.total_canjes}</strong>
                                </div>

                                {/* Muestra la cantidad de puntos que fueron utilizados. */}
                                <div className="puntos-dato utilizados">
                                    <span>Puntos utilizados</span>
                                    <strong>{cliente.puntos_utilizados}</strong>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// Exporta el componente para poder utilizarlo en otras partes de la aplicación.
export default PuntosDueno;
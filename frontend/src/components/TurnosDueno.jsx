// Importa React y los hooks necesarios para manejar estados y efectos.
import React, { useEffect, useState } from "react";

// Importa la conexión a la API del propietario.
import { apiDueno } from "../services/api";

// Importa los estilos del componente.
import "./TurnosDueno.css";

// Define el componente encargado de administrar los turnos de la barbería.
function TurnosDueno() {

    // Guarda la lista de turnos obtenidos desde el servidor.
    const [turnos, setTurnos] = useState([]);

    // Controla si los turnos todavía se están cargando.
    const [cargando, setCargando] = useState(true);

    // Guarda los mensajes de error.
    const [error, setError] = useState("");

    // Guarda los mensajes de confirmación.
    const [mensaje, setMensaje] = useState("");

    // Guarda el ID del turno que se está procesando.
    const [turnoProcesando, setTurnoProcesando] = useState(null);

    // Define una función para obtener los turnos desde el servidor.
    const cargarTurnos = () => {

        // Realiza una solicitud GET para obtener todos los turnos.
        apiDueno.get("/turnos")

            // Se ejecuta cuando la solicitud se completa correctamente.
            .then((respuesta) => {

                // Guarda los turnos recibidos en el estado.
                setTurnos(respuesta.data);

                // Muestra en la consola los turnos recibidos.
                console.log("Turnos actualizados desde backend:", respuesta.data);
            })

            // Se ejecuta si ocurre un error durante la solicitud.
            .catch((error) => {

                // Guarda el mensaje de error recibido o uno predeterminado.
                setError(
                    error.response?.data?.mensaje ||
                    "No se pudieron cargar los turnos."
                );
            })

            // Se ejecuta al finalizar la solicitud.
            .finally(() => {

                // Indica que terminó la carga de los turnos.
                setCargando(false);
            });
    };

    // Ejecuta la carga de turnos cuando se inicia el componente.
    useEffect(() => {
        cargarTurnos();
    }, []);

    // Detecta los cambios en la lista de turnos.
    useEffect(() => {

        // Muestra en la consola el ID y el estado actual de cada turno.
        console.log(
            "ESTADO ACTUAL DE REACT:",
            turnos.map((turno) => ({
                id: turno.id,
                estado: turno.estado
            }))
        );
    }, [turnos]);

    // Define la función para marcar un turno como realizado.
    const marcarRealizado = async (id) => {

        // Limpia los mensajes anteriores.
        setError("");
        setMensaje("");

        // Guarda el ID del turno que se está procesando.
        setTurnoProcesando(id);

        try {
            // Envía una solicitud PUT para actualizar el estado del turno.
            const respuesta = await apiDueno.put(
                `/turnos/${id}/realizado`
            );

            // Guarda el mensaje recibido del servidor.
            setMensaje(respuesta.data.mensaje);

            // Muestra en la consola el ID del turno seleccionado.
            console.log("ID DEL TURNO MARCADO:", id);

            // Muestra la respuesta recibida del servidor.
            console.log("Respuesta del servidor:", respuesta.data);

            // Actualiza la lista de turnos directamente en React.
            setTurnos((turnosActuales) => {

                // Recorre los turnos y modifica el estado del turno seleccionado.
                const nuevosTurnos = turnosActuales.map((turno) =>
                    Number(turno.id) === Number(id)
                        ? { ...turno, estado: "Realizado" }
                        : turno
                );

                // Muestra en la consola el ID actualizado.
                console.log("ID ACTUALIZADO:", id);

                // Muestra la nueva lista de turnos.
                console.log("NUEVOS TURNOS:", nuevosTurnos);

                // Devuelve la lista actualizada.
                return nuevosTurnos;
            });

        } catch (error) {

            // Guarda el mensaje recibido del servidor o uno predeterminado.
            setError(
                error.response?.data?.mensaje ||
                "No se pudo marcar el turno como realizado."
            );
        } finally {

            // Finaliza el estado de procesamiento del turno.
            setTurnoProcesando(null);
        }
    };

    // Si los turnos todavía se están cargando, muestra un mensaje.
    if (cargando) {
        return (
            <div className="turnos-cargando">
                Cargando turnos...
            </div>
        );
    }

    // Si existe un error y no hay turnos disponibles, muestra el mensaje.
    if (error && turnos.length === 0) {
        return <p className="turnos-error">{error}</p>;
    }

    // Devuelve la interfaz de administración de turnos.
    return (
        <div className="turnos-dueno">

            {/* Muestra el título de la sección. */}
            <h2 className="turnos-titulo">Administrar turnos</h2>

            {/* Explica las funciones disponibles en esta sección. */}
            <p className="turnos-descripcion">
                Consultá las reservas y gestioná los servicios realizados.
            </p>

            {/* Muestra un mensaje de confirmación si existe. */}
            {mensaje && (
                <p className="turnos-mensaje">{mensaje}</p>
            )}

            {/* Muestra un mensaje de error si existe. */}
            {error && (
                <p className="turnos-error">{error}</p>
            )}

            {/* Comprueba si existen turnos registrados. */}
            {turnos.length === 0 ? (

                // Si no hay turnos, muestra un mensaje.
                <div className="turnos-vacio">
                    No hay turnos registrados.
                </div>
            ) : (

                // Si existen turnos, muestra una lista de tarjetas.
                <div className="turnos-lista">

                    {/* Recorre la lista y genera una tarjeta por cada turno. */}
                    {turnos.map((turno) => (

                        // Identifica cada tarjeta mediante el ID del turno.
                        <div className="turno-card" key={turno.id}>

                            {/* Contiene el nombre del cliente y el estado del turno. */}
                            <div className="turno-card-superior">
                                <h3>{turno.nombre}</h3>

                                {/* Muestra el estado y aplica una clase si está realizado. */}
                                <span className={`turno-estado ${
                                    turno.estado === "Realizado"
                                        ? "realizado"
                                        : ""
                                }`}>
                                    {turno.estado}
                                </span>
                            </div>

                            {/* Agrupa los datos principales del turno. */}
                            <div className="turno-datos">

                                {/* Muestra el servicio reservado. */}
                                <div className="turno-dato">
                                    <span>Servicio</span>
                                    <strong>{turno.servicio}</strong>
                                </div>

                                {/* Muestra la fecha del turno con formato argentino. */}
                                <div className="turno-dato">
                                    <span>Fecha</span>
                                    <strong>
                                        {new Date(turno.fecha).toLocaleDateString("es-AR", {
                                            timeZone: "UTC"
                                        })}
                                    </strong>
                                </div>

                                {/* Muestra el horario del turno. */}
                                <div className="turno-dato">
                                    <span>Horario</span>
                                    <strong>
                                        {String(turno.horario).slice(0, 5)}
                                    </strong>
                                </div>

                                {/* Muestra el precio final del servicio. */}
                                <div className="turno-dato">
                                    <span>Precio</span>
                                    <strong className="turno-precio">
                                        ${Number(turno.precio_final).toLocaleString("es-AR")}
                                    </strong>
                                </div>

                                {/* Muestra el identificador del turno. */}
                                <div className="turno-dato">
                                    <span>ID del turno</span>
                                    <strong>{turno.id}</strong>
                                </div>
                            </div>

                            {/* Muestra el botón solamente si el turno todavía no fue realizado. */}
                            {turno.estado !== "Realizado" && (
                                <button
                                    className="turno-accion"

                                    // Deshabilita el botón mientras se procesa un turno.
                                    disabled={turnoProcesando !== null}

                                    // Ejecuta la función para marcar el turno como realizado.
                                    onClick={() => marcarRealizado(turno.id)}
                                >
                                    {/* Cambia el texto del botón mientras se procesa la solicitud. */}
                                    {turnoProcesando === turno.id
                                        ? "Procesando..."
                                        : "Marcar realizado"}
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

// Exporta el componente para utilizarlo en el panel del propietario.
export default TurnosDueno;
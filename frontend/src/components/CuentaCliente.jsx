import { useEffect, useState } from "react";
// Importa los hooks de React para controlar estados y ejecutar efectos.
import { api } from "../services/api";
// Importa la conexión con el backend para consultar y enviar información.
import "./CuentaCliente.css";
// Importa los estilos visuales de la cuenta del cliente.

// Componente que muestra la información personal y los beneficios del cliente.
function CuentaCliente({ alCerrarSesion, alVolver, alActualizarCanjes }) {
    // Almacena toda la información obtenida de la cuenta.
    const [datos, setDatos] = useState(null);
    // Controla si la cuenta todavía se está cargando.
    const [cargando, setCargando] = useState(true);
    // Almacena posibles errores al cargar la cuenta.
    const [error, setError] = useState("");
    // Guarda el mensaje de confirmación de un canje.
    const [mensajeCanje, setMensajeCanje] = useState("");
    // Guarda posibles errores durante un canje.
    const [errorCanje, setErrorCanje] = useState("");
    // Controla si se está procesando un canje.
    const [canjeando, setCanjeando] = useState(false);
    // Controla si la sección de turnos está desplegada.
    const [mostrarTurnos, setMostrarTurnos] = useState(false);

    // Consulta los datos actualizados de la cuenta del cliente.
    const cargarCuenta = async () => {
        // Solicita al backend la información de la cuenta.
        const respuesta = await api.get("/cuenta-cliente");
        // Guarda los datos recibidos en el estado.
        setDatos(respuesta.data);
    };

    // Ejecuta la carga de información cuando se abre el componente.
    useEffect(() => {
        cargarCuenta()
            .catch((err) => {
                // Guarda el mensaje de error enviado por el servidor o uno predeterminado.
                setError(
                    err.response?.data?.mensaje ||
                    "No se pudo cargar tu cuenta"
                );
            })
            .finally(() => setCargando(false));
            // Finaliza el estado de carga, haya ocurrido un error o no.
    }, []);

    // Función encargada de realizar el canje de puntos por un descuento.
    const realizarCanje = async (puntos) => {
        // Evita iniciar otro canje mientras ya existe uno en proceso.
        if (canjeando) return;

        // Limpia los mensajes anteriores antes de realizar un nuevo canje.
        setMensajeCanje("");
        setErrorCanje("");

        // Comprueba que el cliente tenga suficientes puntos.
        if (Number(datos.cliente.puntos) < puntos) {
            setErrorCanje("No tenés suficientes puntos para este descuento.");
            return;
        }

        // Activa el estado que indica que el canje está en proceso.
        setCanjeando(true);

        try {
            // Envía al backend la cantidad de puntos que se quieren utilizar.
            const respuesta = await api.post("/canjes", {
                puntosUtilizados: puntos
            });

            // Actualiza los datos de la cuenta después del canje.
            await cargarCuenta();

            // Comprueba si existe una función para actualizar los canjes disponibles.
            if (alActualizarCanjes) {
                // Ejecuta la actualización de los canjes.
                await alActualizarCanjes();
            }

            // Muestra el mensaje de confirmación recibido del servidor.
            setMensajeCanje(
                respuesta.data.mensaje || "¡Canje realizado correctamente! Ya podés usar tu descuento al reservar."
            );
        } catch (err) {
            // Guarda el mensaje de error enviado por el servidor o uno predeterminado.
            setErrorCanje(
                err.response?.data?.mensaje ||
                "No se pudo realizar el canje."
            );
        } finally {
            // Finaliza el estado de procesamiento del canje.
            setCanjeando(false);
        }
    };

    // Muestra un mensaje mientras se cargan los datos de la cuenta.
    if (cargando) return <div className="cuenta-mensaje">Cargando cuenta...</div>;
    // Muestra el error si no se pudo obtener la información.
    if (error) return <div className="cuenta-mensaje">{error}</div>;
    // Evita mostrar la cuenta si no se recibieron datos.
    if (!datos) return null;

    // Separa los datos del cliente, los canjes y los turnos recibidos.
    const { cliente, canjes, turnos } = datos;

    // Convierte una fecha al formato utilizado en Argentina.
    const formatearFecha = (fecha) => {
        return new Date(fecha).toLocaleDateString("es-AR");
    };

    // Convierte un precio al formato numérico utilizado en Argentina.
    const formatearPrecio = (precio) => {
        return Number(precio).toLocaleString("es-AR");
    };

    // Renderiza toda la información de la cuenta del cliente.
    return (
        <div className="cuenta-cliente">

            {/* Encabezado de la cuenta y botón para volver. */}
            <div className="cuenta-encabezado">
                <button className="cuenta-volver" onClick={alVolver}>
                    <span>←</span> Volver
                </button>

                <div className="cuenta-titulo">
                    <span className="cuenta-etiqueta">BELLUX BARBER</span>
                    <h1>Mi cuenta</h1>
                    <p>Tu espacio personal</p>
                </div>
            </div>

            {/* Muestra la información personal del cliente. */}
            <section className="cuenta-perfil">
                <div className="cuenta-avatar">
                    {/* Muestra la primera letra del nombre del cliente en mayúscula. */}
                    {cliente.nombre?.charAt(0).toUpperCase()}
                </div>

                <div className="cuenta-datos-perfil">
                    <span className="cuenta-etiqueta">CUENTA DE CLIENTE</span>
                    {/* Muestra el nombre y apellido del cliente. */}
                    <h2>{cliente.nombre} {cliente.apellido}</h2>
                    {/* Muestra el correo electrónico registrado. */}
                    <p>{cliente.email}</p>
                </div>

                {/* Indicador visual de la cuenta. */}
                <div className="cuenta-perfil-icono">✓</div>
            </section>

            {/* Sección que muestra los puntos acumulados y permite canjearlos. */}
            <section className="cuenta-seccion">
                <div className="cuenta-seccion-titulo">
                    <div>
                        <span className="cuenta-etiqueta">RECOMPENSAS</span>
                        <h2>Mis puntos</h2>
                    </div>
                    <span className="cuenta-icono-seccion">★</span>
                </div>

                {/* Muestra la cantidad actual de puntos del cliente. */}
                <div className="cuenta-puntos">
                    <span className="cuenta-numero">
                        {cliente.puntos}
                    </span>
                    <div>
                        <strong>Puntos disponibles</strong>
                        <p>Acumulá puntos con tus turnos</p>
                    </div>
                </div>

                {/* Explica cómo se acumulan y utilizan los puntos. */}
                <p className="cuenta-info-puntos">
                    Acumulá 10 puntos por cada turno realizado y canjealos por descuentos exclusivos:<br></br>
                    20 puntos por un 10% OFF o 100 puntos por un 50% OFF.<br></br>
                    Podés canjearlos acá y utilizar tu descuento al reservar tu próximo turno.
                </p>

                {/* Muestra las opciones disponibles para canjear puntos. */}
                <div className="cuenta-beneficios">
                    <div>
                        <strong>10% OFF</strong>
                        <p>Canjeá 20 puntos</p>
                        <button
                            type="button"
                            className="cuenta-boton-canjear"
                            // Deshabilita el botón si no hay suficientes puntos o existe un canje en proceso.
                            disabled={Number(cliente.puntos) < 20 || canjeando}
                            // Ejecuta el canje de 20 puntos.
                            onClick={() => realizarCanje(20)}
                        >
                            {/* Cambia el texto mientras se procesa el canje. */}
                            {canjeando ? "Procesando..." : "Canjear"}
                        </button>
                    </div>

                    <div>
                        <strong>50% OFF</strong>
                        <p>Canjeá 100 puntos</p>
                        <button
                            type="button"
                            className="cuenta-boton-canjear"
                            // Deshabilita el botón si no hay suficientes puntos o existe un canje en proceso.
                            disabled={Number(cliente.puntos) < 100 || canjeando}
                            // Ejecuta el canje de 100 puntos.
                            onClick={() => realizarCanje(100)}
                        >
                            {/* Cambia el texto mientras se procesa el canje. */}
                            {canjeando ? "Procesando..." : "Canjear"}
                        </button>
                    </div>
                </div>

                {/* Muestra el mensaje de confirmación si el canje fue exitoso. */}
                {mensajeCanje && (
                    <p className="cuenta-mensaje-canje exitoso">
                        {mensajeCanje}
                    </p>
                )}

                {/* Muestra el mensaje correspondiente si ocurrió un error. */}
                {errorCanje && (
                    <p className="cuenta-mensaje-canje error">
                        {errorCanje}
                    </p>
                )}
            </section>

            {/* Sección que muestra los descuentos obtenidos por el cliente. */}
            <section className="cuenta-seccion">
                <div className="cuenta-seccion-titulo">
                    <div>
                        <span className="cuenta-etiqueta">BENEFICIOS</span>
                        <h2>Mis descuentos</h2>
                    </div>
                    <span className="cuenta-icono-seccion">%</span>
                </div>

                {/* Comprueba si el cliente tiene descuentos registrados. */}
                {canjes.length === 0 ? (
                    // Muestra un mensaje cuando todavía no existen descuentos.
                    <p className="cuenta-vacio">
                        Todavía no tenés descuentos. ¡Seguí acumulando puntos!
                    </p>
                ) : (
                    // Recorre los descuentos y genera una tarjeta para cada uno.
                    <div className="cuenta-lista">
                        {canjes.map((canje) => (
                            <div className="cuenta-tarjeta" key={canje.id}>
                                <div className="cuenta-tarjeta-info">
                                    {/* Muestra el porcentaje de descuento obtenido. */}
                                    <strong>{canje.descuento_porcentaje}% de descuento</strong>
                                    {/* Muestra los puntos utilizados para conseguirlo. */}
                                    <p>{canje.puntos_utilizados} puntos utilizados</p>
                                </div>

                                {/* Muestra si el descuento está disponible o ya fue utilizado. */}
                                <span className={`cuenta-estado ${canje.estado === "Disponible" ? "disponible" : "utilizado"}`}>
                                    {canje.estado}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Sección desplegable que contiene el historial de turnos. */}
            <section className="cuenta-seccion cuenta-seccion-turnos">
                <button
                    type="button"
                    className="cuenta-turnos-desplegable"
                    // Alterna entre mostrar y ocultar la lista de turnos.
                    onClick={() => setMostrarTurnos(!mostrarTurnos)}
                    // Informa si la sección está desplegada.
                    aria-expanded={mostrarTurnos}
                    // Relaciona el botón con el contenido que controla.
                    aria-controls="lista-mis-turnos"
                >
                    <div className="cuenta-seccion-titulo">
                        <div>
                            <span className="cuenta-etiqueta">RESERVAS</span>
                            <h2>Mis turnos</h2>
                        </div>

                        {/* Muestra la cantidad total de turnos registrados. */}
                        <span className="cuenta-cantidad">
                            {turnos.length}
                        </span>
                    </div>

                    {/* Cambia la clase de la flecha según el estado de la sección. */}
                    <span className={`cuenta-flecha ${mostrarTurnos ? "abierta" : ""}`}>
                        ⌄
                    </span>
                </button>

                {/* Muestra el contenido solamente cuando la sección está desplegada. */}
                {mostrarTurnos && (
                    <div className="cuenta-turnos-contenido" id="lista-mis-turnos">
                        {/* Comprueba si existen turnos registrados. */}
                        {turnos.length === 0 ? (
                            <p className="cuenta-vacio">
                                Todavía no tenés turnos reservados.
                            </p>
                        ) : (
                            // Recorre los turnos y genera una tarjeta para cada reserva.
                            <div className="cuenta-lista">
                                {turnos.map((turno) => (
                                    <div className="cuenta-tarjeta turno" key={turno.id}>
                                        <div className="cuenta-tarjeta-info">
                                            {/* Muestra el nombre del servicio reservado. */}
                                            <strong>{turno.servicio}</strong>
                                            {/* Muestra la fecha y el horario del turno. */}
                                            <p>{formatearFecha(turno.fecha)} · {turno.horario.substring(0, 5)}</p>
                                            {/* Muestra el precio final de la reserva. */}
                                            <p>Precio: ${formatearPrecio(turno.precio_final)}</p>
                                        </div>

                                        {/* Muestra el estado actual del turno. */}
                                        <span className="cuenta-estado">
                                            {turno.estado}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </section>

            {/* Botón que ejecuta la función de cierre de sesión. */}
            <button
                className="cuenta-cerrar"
                onClick={alCerrarSesion}
            >
                Cerrar sesión
            </button>

            {/* Texto institucional ubicado al pie de la cuenta. */}
            <p className="cuenta-pie">BELLUX BARBER · TU ESTILO, TU MOMENTO</p>

        </div>
    );
}

// Exporta el componente para utilizarlo en otras partes de la aplicación.
export default CuentaCliente;
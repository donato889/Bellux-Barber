import React, { useState, useEffect } from "react";
import "../header.css";
import { api } from "../services/api";
import Login from "./Login";
import Register from "./Register";
import { useNavigate } from "react-router-dom";
import CuentaCliente from "./CuentaCliente";

// Define los horarios disponibles para reservar turnos, desde las 9:00 hasta las 18:00
const horarios = [
    "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30",
    "13:00", "13:30", "14:00", "14:30",
    "15:00", "15:30", "16:00", "16:30",
    "17:00", "17:30", "18:00"
];

// Define el componente Header, que contiene el encabezado y las funciones principales
// de navegación, acceso de clientes y reserva de turnos.
function Header() {
    // Permite navegar entre las diferentes rutas de la aplicación.
    const navegar = useNavigate();

    // Controla la visibilidad del formulario de reserva.
    const [mostrarReserva, setMostrarReserva] = useState(false);

    // Controla la visibilidad de la cuenta del cliente.
    const [mostrarCuenta, setMostrarCuenta] = useState(false);

    // Controla la apertura y el cierre del menú desplegable de la cuenta.
    const [mostrarMenuCuenta, setMostrarMenuCuenta] = useState(false);

    // Controla la visibilidad de la ventana de inicio de sesión y registro.
    const [mostrarAcceso, setMostrarAcceso] = useState(false);

    // Indica si el formulario de acceso muestra el inicio de sesión o el registro.
    const [modoAcceso, setModoAcceso] = useState("login");

    // Almacena los descuentos que el cliente tiene disponibles.
    const [canjesDisponibles, setCanjesDisponibles] = useState([]);

    // Almacena el descuento seleccionado para una reserva.
    const [canjeSeleccionado, setCanjeSeleccionado] = useState("");

    // Indica si debe abrirse la cuenta del cliente después de iniciar sesión.
    const [abrirCuentaTrasLogin, setAbrirCuentaTrasLogin] = useState(false);

    // Comprueba si existe un token de cliente guardado en el navegador.
    // El resultado determina si el cliente tiene una sesión iniciada.
    const [autenticado, setAutenticado] = useState(
        Boolean(localStorage.getItem("token"))
    );

    // Almacena los horarios que ya están reservados para una fecha seleccionada.
    const [ocupados, setOcupados] = useState([]);

    // Almacena los servicios disponibles que se reciben desde el servidor.
    const [servicios, setServicios] = useState([]);

    // Guarda el horario que selecciona el cliente.
    const [horaSeleccionada, setHoraSeleccionada] = useState("");

    // Obtiene los servicios del backend cuando se carga el encabezado.
    useEffect(() => {
        const obtenerServicios = async () => {
            try {
                // Solicita al servidor la lista de servicios disponibles.
                const respuesta = await api.get("/servicios");

                // Guarda los servicios recibidos para mostrarlos en la reserva.
                setServicios(respuesta.data);
            } catch (error) {
                // Muestra el error en la consola si no se pueden obtener los servicios.
                console.log("Error al obtener servicios:", error);
            }
        };

        // Ejecuta la consulta de servicios.
        obtenerServicios();
    }, []);

    // Comprueba si se abrió el formulario de reserva y si el cliente está autenticado.
    useEffect(() => {
        if (mostrarReserva && autenticado) {

            // Solicita los datos de la cuenta del cliente al backend.
            api.get("/cuenta-cliente")
                .then((respuesta) => {

                    // Filtra los descuentos para conservar solamente los que están disponibles.
                    const disponibles = respuesta.data.canjes.filter(
                        (canje) => canje.estado === "Disponible"
                    );

                    // Guarda los descuentos disponibles para mostrarlos en el formulario.
                    setCanjesDisponibles(disponibles);

                    // Completa automáticamente el nombre del cliente en la reserva.
                    setDatos((prev) => ({
                        ...prev,
                        cliente: `${respuesta.data.cliente.nombre} ${respuesta.data.cliente.apellido}`
                    }));
                })
                .catch((error) => {
                    // Muestra el error si no se pueden obtener los descuentos.
                    console.log("Error al obtener descuentos:", error);
                });
        }
    }, [mostrarReserva, autenticado]);

    // Almacena los datos necesarios para realizar una reserva.
    const [datos, setDatos] = useState({
        cliente: "",
        servicio: "",
        fecha: "",
        hora: ""
    });

    // Actualiza los datos del formulario cuando el cliente modifica un campo.
    const handleChange = (e) => {
        setDatos({
            ...datos,
            [e.target.name]: e.target.value
        });
    };

    // Controla la apertura del formulario de reserva.
    const abrirReserva = () => {
        if (autenticado) {
            // Si el cliente inició sesión, muestra u oculta el formulario de reserva.
            setMostrarReserva(!mostrarReserva);
        } else {
            // Si no inició sesión, abre la pantalla de acceso en modo de inicio de sesión.
            setModoAcceso("login");
            setMostrarAcceso(true);
        }
    };

    // Controla las acciones que se realizan cuando el cliente inicia sesión correctamente.
    const autenticacionExitosa = (respuesta) => {

        // Guarda el token recibido del servidor para mantener la sesión del cliente.
        localStorage.setItem("token", respuesta.token);

        // Obtiene los datos del usuario que inició sesión.
        const usuario = respuesta.usuario;

        // Completa el nombre del cliente en los datos de la reserva.
        setDatos((prev) => ({
            ...prev,
            cliente: `${usuario.nombre} ${usuario.apellido}`
        }));

        // Actualiza el estado de autenticación y cierra la ventana de acceso.
        setAutenticado(true);
        setMostrarAcceso(false);

        // Comprueba si el acceso se inició desde la opción de cuenta del cliente.
        if (abrirCuentaTrasLogin) {
            // Abre la cuenta del cliente después de iniciar sesión.
            setMostrarCuenta(true);
            setAbrirCuentaTrasLogin(false);
        } else {
            // Si el acceso se inició desde la reserva, abre el formulario de reserva.
            setMostrarReserva(true);
        }
    };

    // Controla el envío del formulario y el registro de una nueva reserva.
    const reservar = async (e) => {

        // Evita que el formulario recargue la página al enviarse.
        e.preventDefault();

        // Comprueba que el cliente haya seleccionado un horario.
        if (!datos.hora) {
            alert("Seleccione un horario.");
            return;
        }

        try {
            // Envía los datos de la reserva al backend.
            // También envía el identificador del descuento si se seleccionó alguno.
            const respuesta = await api.post("/reservas", {
                ...datos,
                canjeId: canjeSeleccionado || null
            });

            // Muestra el mensaje de respuesta del servidor.
            alert(respuesta.data.mensaje);

            // Limpia los campos del servicio, la fecha y el horario después de reservar.
            setDatos((prev) => ({
                ...prev,
                servicio: "",
                fecha: "",
                hora: ""
            }));

            // Reinicia la selección del horario y del descuento.
            setHoraSeleccionada("");
            setCanjeSeleccionado("");

            // Actualiza los horarios ocupados para la fecha consultada.
            if (datos.fecha) {
                obtenerHorarios(datos.fecha);
            }
        } catch (error) {
            // Muestra información del error y un mensaje si la reserva no se pudo guardar.
            console.log("Error al reservar:", error.response?.data || error.message);
            alert(error.response?.data?.mensaje || "Error al guardar la reserva");
        }
    };

    // Obtiene los horarios que ya están reservados para una fecha determinada.
    const obtenerHorarios = async (fecha) => {
        try {
            // Consulta al backend las reservas correspondientes a la fecha seleccionada.
            const respuesta = await api.get(`/reservas/${fecha}`);

            // Muestra la respuesta recibida en la consola.
            console.log("Respuesta de horarios:", respuesta.data);

            // Extrae la hora de cada reserva y la adapta al formato de dos dígitos.
            const horas = respuesta.data.map((item) =>
                item.horario.substring(0, 5)
            );

            // Muestra en la consola la lista de horarios ocupados.
            console.log("Horarios ocupados:", horas);

            // Guarda los horarios ocupados para identificarlos en el formulario.
            setOcupados(horas);
        } catch (error) {
            // Muestra el error si no se pueden consultar los horarios.
            console.log("Error al obtener horarios:", error);
        }
    };

    // Actualiza la lista de descuentos disponibles del cliente.
    const actualizarCanjesDisponibles = async () => {
        try {
            // Solicita nuevamente los datos de la cuenta del cliente.
            const respuesta = await api.get("/cuenta-cliente");

            // Filtra los descuentos que todavía se encuentran disponibles.
            const disponibles = respuesta.data.canjes.filter(
                (canje) => canje.estado === "Disponible"
            );

            // Actualiza la lista de descuentos disponibles.
            setCanjesDisponibles(disponibles);

            // Comprueba si el descuento seleccionado todavía está disponible.
            setCanjeSeleccionado((actual) => {
                const sigueDisponible = disponibles.some(
                    (canje) => String(canje.id) === String(actual)
                );

                // Conserva la selección si sigue disponible; de lo contrario, la limpia.
                return sigueDisponible ? actual : "";
            });
        } catch (error) {
            // Muestra el error si no se pueden actualizar los descuentos.
            console.log("Error al actualizar descuentos:", error);
        }
    };

    // Define la estructura visual del encabezado y sus elementos interactivos.
    return (
        <header className="header">
            {/* Capa que aplica un efecto visual sobre el fondo del encabezado. */}
            <div className="overlay"></div>

            {/* Contenedor principal del menú de navegación. */}
            <div className="menu">
                {/* Muestra el logotipo de Bellux Barber. */}
                <div className="logo">
                    <img src="/img/logo.png" alt="Bellux" />
                </div>

                {/* Contiene los enlaces de navegación y los botones de acceso. */}
                <nav className="barra">
                    <ul>
                        {/* Enlaces que llevan a las distintas secciones de la página principal. */}
                        <li><a href="#galeria">Galería</a></li>
                        <li><a href="#servicios">Servicios</a></li>
                        <li><a href="#ubicacion">Ubicación</a></li>

                        {/* Contenedor de las opciones de reserva y cuenta del usuario. */}
                        <li className="contenedor-reserva">
                            {/* Botón que permite iniciar el proceso de reserva de turnos. */}
                            <button
                                className="reserva"
                                onClick={abrirReserva}
                            >
                                Reservar Turno
                            </button>

                            {/* Botón que abre o cierra el menú de opciones de la cuenta. */}
                            <button
                                type="button"
                                className="cuenta-menu"
                                onClick={() => {
                                    // Cierra los formularios que puedan estar abiertos.
                                    setMostrarReserva(false);
                                    setMostrarCuenta(false);

                                    // Cambia la visibilidad del menú desplegable.
                                    setMostrarMenuCuenta(!mostrarMenuCuenta);
                                }}
                            >
                                Mi cuenta ⤵
                            </button>

                            {/* Muestra las opciones del menú cuando está abierto. */}
                            {mostrarMenuCuenta && (
                                <div className="desplegable-cuenta">
                                    {/* Permite acceder a la cuenta personal del cliente. */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            // Cierra el menú desplegable.
                                            setMostrarMenuCuenta(false);

                                            if (autenticado) {
                                                // Si ya existe una sesión, abre directamente la cuenta.
                                                setMostrarCuenta(true);
                                            } else {
                                                // Si no existe una sesión, prepara la apertura de la cuenta después del acceso.
                                                setAbrirCuentaTrasLogin(true);
                                                setModoAcceso("login");
                                                setMostrarAcceso(true);
                                            }
                                        }}
                                    >
                                        Cuenta de cliente
                                    </button>

                                    {/* Permite navegar hacia el acceso del panel del propietario. */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setMostrarMenuCuenta(false);
                                            navegar("/dueno");
                                        }}
                                    >
                                        Panel propietario
                                    </button>
                                </div>
                            )}

                            {/* Muestra el formulario de reserva cuando está habilitado. */}
                            {mostrarReserva && (
                                <div className="cuadro-reserva">
                                    <form
                                        className="form-reserva"
                                        onSubmit={reservar}
                                    >
                                        {/* Campo que muestra el nombre del cliente autenticado. */}
                                        <label>Cliente</label>

                                        <input
                                            type="text"
                                            name="cliente"
                                            value={datos.cliente}
                                            readOnly
                                        />

                                        {/* Selector que permite elegir uno de los servicios disponibles. */}
                                        <label>Servicio</label>

                                        <select
                                            name="servicio"
                                            value={datos.servicio}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">Seleccione</option>

                                            {/* Genera una opción por cada servicio recibido desde el servidor. */}
                                            {servicios.map((servicio) => (
                                                <option key={servicio.id} value={servicio.nombre}>
                                                    {servicio.nombre} - ${servicio.precio}
                                                </option>
                                            ))}
                                        </select>

                                        {/* Selector que permite aplicar un descuento disponible. */}
                                        <label>Descuento</label>

                                        <select
                                            value={canjeSeleccionado}
                                            onChange={(e) => setCanjeSeleccionado(e.target.value)}
                                        >
                                            <option value="">Sin descuento</option>

                                            {/* Muestra los descuentos disponibles del cliente. */}
                                            {canjesDisponibles.map((canje) => (
                                                <option key={canje.id} value={canje.id}>
                                                    {canje.descuento_porcentaje}% de descuento
                                                </option>
                                            ))}
                                        </select>

                                        {/* Campo para seleccionar la fecha del turno. */}
                                        <label>Fecha</label>

                                        <input
                                            type="date"
                                            name="fecha"
                                            value={datos.fecha}
                                            required
                                            onChange={(e) => {
                                                // Actualiza la fecha seleccionada.
                                                handleChange(e);

                                                // Reinicia el horario seleccionado al cambiar de fecha.
                                                setHoraSeleccionada("");

                                                // Limpia el horario guardado en los datos de la reserva.
                                                setDatos((prev) => ({
                                                    ...prev,
                                                    hora: ""
                                                }));

                                                // Consulta los horarios ocupados para la nueva fecha.
                                                obtenerHorarios(e.target.value);
                                            }}
                                        />

                                        {/* Sección que muestra los horarios disponibles para seleccionar. */}
                                        <label>Horario</label>

                                        <div className="horarios">
                                            {/* Recorre la lista de horarios y genera un botón para cada uno. */}
                                            {horarios.map((hora) => {

                                                // Comprueba si el horario actual ya está reservado.
                                                const ocupado = ocupados.includes(hora);

                                                return (
                                                    <button
                                                        key={hora}
                                                        type="button"

                                                        // Asigna una clase según el estado del horario:
                                                        // ocupado, seleccionado o libre.
                                                        className={
                                                            ocupado
                                                                ? "ocupado"
                                                                : horaSeleccionada === hora
                                                                    ? "seleccionado"
                                                                    : "libre"
                                                        }

                                                        // Controla la selección del horario.
                                                        onClick={() => {
                                                            if (ocupado) {
                                                                // Informa si se intenta seleccionar un horario ocupado.
                                                                alert("Este turno ya está reservado. Por favor, seleccioná otro horario.");
                                                                return;
                                                            }

                                                            // Guarda el horario seleccionado.
                                                            setHoraSeleccionada(hora);

                                                            // Actualiza el horario dentro de los datos de la reserva.
                                                            setDatos((prev) => ({
                                                                ...prev,
                                                                hora
                                                            }));
                                                        }}
                                                    >
                                                        {/* Muestra el horario dentro del botón. */}
                                                        {hora}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {/* Botón que envía el formulario y registra la reserva. */}
                                        <button type="submit">
                                            Reservar
                                        </button>
                                    </form>
                                </div>
                            )}

                            {/* Muestra la cuenta del cliente cuando está abierta. */}
                            {mostrarCuenta && (
                                <div className="cuadro-reserva">
                                    <CuentaCliente
                                        // Actualiza los descuentos disponibles después de realizar cambios en la cuenta.
                                        alActualizarCanjes={actualizarCanjesDisponibles}

                                        // Cierra la cuenta y vuelve a mostrar las opciones anteriores.
                                        alVolver={() => setMostrarCuenta(false)}

                                        // Controla el cierre de sesión del cliente.
                                        alCerrarSesion={() => {
                                            // Elimina el token de acceso del navegador.
                                            localStorage.removeItem("token");

                                            // Actualiza el estado de autenticación.
                                            setAutenticado(false);

                                            // Cierra la cuenta del cliente.
                                            setMostrarCuenta(false);

                                            // Limpia los datos del formulario de reserva.
                                            setDatos({
                                                cliente: "",
                                                servicio: "",
                                                fecha: "",
                                                hora: ""
                                            });
                                        }}
                                    />
                                </div>
                            )}
                        </li>
                    </ul>
                </nav>
            </div>

            {/* Sección principal del encabezado, con el nombre y la presentación de la barbería. */}
            <div className="info1">
                <h1>Bellux Barber</h1>

                <p>
                    Lorem ipsum, dolor sit amet consectetur adipisicing elit.
                    Saepe officia magnam itaque, non natus fugit nisi labore
                    corrupti nobis enim officiis ratione adipisci? Voluptatum
                    ipsam numquam voluptatibus earum nobis sunt!
                </p>

                {/* Enlace de presentación de la barbería. */}
                <a href="#" className="btn-main">
                    Sobre mí
                </a>
            </div>

            {/* Muestra la ventana de acceso cuando se solicita iniciar sesión o registrarse. */}
            {mostrarAcceso && (
                <div
                    className="fondo-modal-acceso"
                    onClick={() => setMostrarAcceso(false)}
                >
                    <div
                        className="modal-acceso"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Botón que cierra la ventana de acceso. */}
                        <button
                            className="cerrar-modal"
                            type="button"
                            onClick={() => setMostrarAcceso(false)}
                        >
                            ×
                        </button>

                        {/* Comprueba el modo de acceso para mostrar el formulario correspondiente. */}
                        {modoAcceso === "login" ? (
                            // Muestra el formulario de inicio de sesión.
                            <Login
                                alCambiar={() => setModoAcceso("registro")}
                                alIngresar={autenticacionExitosa}
                            />
                        ) : (
                            // Muestra el formulario de registro de nuevos clientes.
                            <Register
                                alCambiar={() => setModoAcceso("login")}
                                alIngresar={autenticacionExitosa}
                            />
                        )}
                    </div>
                </div>
            )}

        </header>
    );
}

// Exporta el componente Header para utilizarlo en la página principal.
export default Header;
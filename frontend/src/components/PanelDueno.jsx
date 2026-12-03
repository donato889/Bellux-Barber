// Importa React y el hook useState para controlar la sección seleccionada.
import React, { useState } from "react";

// Importa el componente encargado de administrar los servicios.
import ServiciosDueno from "./ServiciosDueno";

// Importa los estilos visuales del panel del propietario.
import "./PanelDueno.css";

// Importa el componente encargado de administrar los turnos.
import TurnosDueno from "./TurnosDueno";

// Importa el componente que muestra los clientes registrados.
import ClientesDueno from "./ClientesDueno";

// Importa el componente encargado de administrar los puntos.
import PuntosDueno from "./PuntosDueno";

// Componente principal del panel administrativo de Bellux Barber.
function PanelDueno({ alCerrarSesion }) {
    // Almacena la sección seleccionada en el menú. Inicialmente muestra Inicio.
    const [seccion, setSeccion] = useState("Inicio");

    // Define las opciones disponibles en el menú lateral.
    const opciones = [
        "Inicio",
        "Turnos",
        "Clientes",
        "Puntos",
        "Servicios"
    ];

    // Renderiza la estructura principal del panel administrativo.
    return (
        <div className="panel-dueno">
            {/* Barra lateral que contiene el menú de navegación. */}
            <aside className="sidebar-dueno">
                {/* Muestra el logotipo y el nombre de la barbería. */}
                <div className="marca-panel">
                    <div className="marca-panel-icono">
                        {/* Carga la imagen del logo desde la carpeta pública. */}
                        <img src="/img/logo.png" alt="Bellux Barber" />
                    </div>
                    <div>
                        <h2>BELLUX</h2>
                        <span>BARBER SHOP</span>
                    </div>
                </div>

                {/* Separador visual del menú lateral. */}
                <div className="sidebar-separador"></div>

                {/* Título de las opciones de navegación. */}
                <p className="sidebar-subtitulo">MENÚ PRINCIPAL</p>

                {/* Menú que permite cambiar entre las secciones del panel. */}
                <nav className="nav-dueno">
                    {/* Recorre las opciones y genera un botón para cada sección. */}
                    {opciones.map((opcion) => (
                        <button
                            key={opcion}
                            // Aplica la clase activo cuando la opción coincide con la sección seleccionada.
                            className={seccion === opcion ? "activo" : ""}
                            // Actualiza la sección al seleccionar una opción.
                            onClick={() => setSeccion(opcion)}
                        >
                            <span className="nav-indicador"></span>
                            {opcion}
                        </button>
                    ))}
                </nav>

                {/* Contiene el estado del sistema y el botón para cerrar sesión. */}
                <div className="sidebar-inferior">
                    <div className="sidebar-estado">
                        <span className="estado-punto"></span>
                        Sistema administrativo
                    </div>

                    {/* Ejecuta la función de cierre de sesión recibida como propiedad. */}
                    <button
                        className="cerrar-sesion"
                        onClick={alCerrarSesion}
                    >
                        <span>↪</span>
                        Cerrar sesión
                    </button>
                </div>
            </aside>

            {/* Área principal donde se muestra el contenido de cada sección. */}
            <main className="contenido-dueno">
                {/* Encabezado que muestra el nombre de la sección seleccionada. */}
                <header className="encabezado-panel">
                    <div>
                        <span className="encabezado-etiqueta">
                            BELLUX BARBER / ADMINISTRACIÓN
                        </span>

                        {/* Muestra dinámicamente el nombre de la sección actual. */}
                        <h1>{seccion}</h1>

                        {/* Cambia la descripción según la sección seleccionada. */}
                        <p>
                            {seccion === "Inicio"
                                ? "Gestioná tu barbería desde un solo lugar."
                                : `Administración de ${seccion.toLowerCase()}.`}
                        </p>
                    </div>

                    {/* Muestra la identificación del usuario que administra el panel. */}
                    <div className="perfil-panel">
                        <div className="perfil-inicial">B</div>
                        <div>
                            <strong>Propietario</strong>
                            <span>Administrador</span>
                        </div>
                    </div>
                </header>

                {/* Contenedor donde se carga el contenido de la sección seleccionada. */}
                <div className="contenido-seccion">
                    {/* Comprueba si la sección seleccionada es Inicio. */}
                    {seccion === "Inicio" && (
                        <div className="bienvenida-panel">
                            <div className="bienvenida-texto">
                                <span>BIENVENIDO A BELLUX</span>
                                <h2>Tu barbería,<br />bajo control.</h2>
                                <p>
                                    Desde este panel podés administrar los
                                    turnos, clientes, puntos y servicios
                                    de Bellux Barber.
                                </p>

                                {/* Cambia la sección seleccionada a Turnos. */}
                                <button
                                    onClick={() => setSeccion("Turnos")}
                                >
                                    Ver turnos
                                    <span> →</span>
                                </button>
                            </div>

                            {/* Elementos decorativos de la pantalla de bienvenida. */}
                            <div className="bienvenida-decoracion">
                                <span>B</span>
                                <div></div>
                            </div>
                        </div>
                    )}

                    {/* Muestra el componente de administración de turnos. */}
                    {seccion === "Turnos" && <TurnosDueno />}

                    {/* Muestra el componente de administración de clientes. */}
                    {seccion === "Clientes" && <ClientesDueno />}

                    {/* Muestra el componente de administración de puntos. */}
                    {seccion === "Puntos" && <PuntosDueno />}

                    {/* Muestra el componente de administración de servicios. */}
                    {seccion === "Servicios" && <ServiciosDueno />}
                </div>
            </main>
        </div>
    );
}

// Exporta el componente para utilizarlo en otras partes de la aplicación.
export default PanelDueno;
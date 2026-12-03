import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import "../main.css";

// Define el componente principal que contiene las secciones de la página.
function Main() {

    // Almacena los servicios recibidos desde el servidor.
    const [servicios, setServicios] = useState([]);

    // Controla si los servicios todavía se están cargando.
    const [cargando, setCargando] = useState(true);

    // Almacena un mensaje cuando ocurre un error al obtener los servicios.
    const [error, setError] = useState("");

    // Ejecuta la consulta de servicios cuando se carga el componente.
    useEffect(() => {

        // Define una función asincrónica para obtener los servicios del servidor.
        const obtenerServicios = async () => {
            try {

                // Realiza una solicitud al backend para obtener la lista de servicios.
                const respuesta = await api.get("/servicios");

                // Guarda los servicios recibidos en el estado del componente.
                setServicios(respuesta.data);
            } catch (error) {

                // Muestra el error en la consola y guarda un mensaje para mostrar en pantalla.
                console.log("Error al obtener servicios:", error);
                setError("No se pudieron cargar los servicios.");
            } finally {

                // Finaliza el estado de carga, independientemente del resultado de la consulta.
                setCargando(false);
            }
        };

        // Ejecuta la función que obtiene los servicios.
        obtenerServicios();

    // El arreglo vacío indica que el efecto se ejecuta una sola vez al cargar el componente.
    }, []);

    // Define el contenido visual de la página principal.
    return (
        <main className="main">

            {/* Sección que presenta una galería de imágenes de trabajos realizados. */}
            <section id="galeria">
                <h2>Galería</h2>

                <p className="intro-galeria">
                    En esta sección vas a encontrar algunos de nuestros trabajos:
                    cortes de pelo, estilos modernos y detalles que marcan la
                    diferencia. Cada imagen refleja nuestro estilo y dedicación.
                </p>

                {/* Organiza las imágenes de la galería en una cuadrícula. */}
                <div className="grid-galeria">
                    <div className="item"><img src="/img/1.jpg" alt="" /></div>
                    <div className="item"><img src="/img/2.jpg" alt="" /></div>
                    <div className="item"><img src="/img/3.jpg" alt="" /></div>
                    <div className="item"><img src="/img/4.jpg" alt="" /></div>
                    <div className="item"><img src="/img/5.jpg" alt="" /></div>
                    <div className="item"><img src="/img/6.jpg" alt="" /></div>
                </div>
            </section>

            {/* Sección que muestra los servicios disponibles de la barbería. */}
            <section id="servicios">
                <h2>Servicios</h2>

                <p className="intro-servicios">
                    Ofrecemos distintos servicios pensados para resaltar tu estilo.
                    Desde cortes clásicos hasta tendencias modernas, cuidamos
                    cada detalle.
                </p>

                {/* Comprueba el estado de carga, los errores y la disponibilidad de servicios. */}
                {cargando ? (
                    // Muestra un mensaje mientras se obtienen los servicios.
                    <p className="mensaje-servicios">
                        Cargando servicios...
                    </p>
                ) : error ? (
                    // Muestra el mensaje de error si no se pudieron obtener los servicios.
                    <p className="mensaje-servicios">
                        {error}
                    </p>
                ) : servicios.length === 0 ? (
                    // Informa cuando no existen servicios disponibles.
                    <p className="mensaje-servicios">
                        Actualmente no hay servicios disponibles.
                    </p>
                ) : (
                    // Si existen servicios, genera una tarjeta para cada uno.
                    <div className="servicios-grid">
                        {servicios.map((servicio) => (
                            <div className="servicio" key={servicio.id}>
                                {/* Muestra el nombre del servicio. */}
                                <h3>{servicio.nombre}</h3>

                                {/* Muestra la descripción del servicio. */}
                                <p>{servicio.descripcion}</p>

                                {/* Muestra el precio con formato de moneda argentina. */}
                                <span>
                                    ${Number(servicio.precio).toLocaleString("es-AR")}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Sección que presenta la dirección y los datos de contacto. */}
            <section id="ubicacion">
                <h2>Ubicación</h2>

                <div className="ubicacion-container">

                    {/* Muestra la dirección, los horarios y el contacto de la barbería. */}
                    <div className="info-ubicacion">
                        <p><strong>Dirección:</strong> Benito Juárez, Buenos Aires</p>
                        <p><strong>Horarios:</strong> Lun a Sáb - 10:00 a 20:00</p>
                        <p><strong>Contacto:</strong> +54 9 11 0000-0000</p>

                        {/* Enlace que permite abrir Google Maps. */}
                        <a
                            href="https://www.google.com/maps"
                            target="_blank"
                            rel="noreferrer"
                            className="btn-main"
                        >
                            Cómo llegar
                        </a>
                    </div>

                    {/* Muestra un mapa de Google Maps dentro de la página. */}
                    <div className="mapa">
                        <iframe
                            src="https://www.google.com/maps?q=Benito%20Juarez%20Buenos%20Aires&output=embed"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen=""
                            loading="lazy"
                            title="Ubicación de Bellux Barber"
                        ></iframe>
                    </div>

                </div>
            </section>

        </main>
    );
}

// Exporta el componente para que pueda utilizarse desde otros archivos.
export default Main;
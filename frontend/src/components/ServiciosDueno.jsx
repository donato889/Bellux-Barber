// Importa React y los hooks necesarios para manejar estados y efectos.
import React, { useEffect, useState } from "react";

// Importa la conexión a la API del propietario.
import { apiDueno } from "../services/api";

// Importa los estilos del componente.
import "./ServiciosDueno.css";

// Define el componente encargado de administrar los servicios de la barbería.
function ServiciosDueno() {

    // Guarda la lista de servicios registrados.
    const [servicios, setServicios] = useState([]);

    // Guarda el nombre ingresado para un servicio.
    const [nombre, setNombre] = useState("");

    // Guarda el precio ingresado para un servicio.
    const [precio, setPrecio] = useState("");

    // Guarda la descripción ingresada para un servicio.
    const [descripcion, setDescripcion] = useState("");

    // Guarda el ID del servicio que se está editando.
    const [editando, setEditando] = useState(null);

    // Guarda los mensajes de confirmación o error.
    const [mensaje, setMensaje] = useState("");

    // Define una función para obtener los servicios desde el servidor.
    const obtenerServicios = async () => {
        try {
            // Realiza una solicitud GET para obtener todos los servicios.
            const respuesta = await apiDueno.get("/servicios");

            // Guarda los servicios recibidos en el estado.
            setServicios(respuesta.data);
        } catch (error) {
            // Muestra el error en la consola.
            console.log(error);

            // Muestra un mensaje si no se pudieron cargar los servicios.
            setMensaje("Error al cargar los servicios");
        }
    };

    // Ejecuta la carga de servicios cuando se inicia el componente.
    useEffect(() => {
        obtenerServicios();
    }, []);

    // Define una función para limpiar los campos del formulario.
    const limpiarFormulario = () => {

        // Restablece el nombre.
        setNombre("");

        // Restablece el precio.
        setPrecio("");

        // Restablece la descripción.
        setDescripcion("");

        // Finaliza el modo de edición.
        setEditando(null);
    };

    // Controla el envío del formulario para crear o modificar un servicio.
    const guardarServicio = async (e) => {

        // Evita que el formulario recargue la página.
        e.preventDefault();

        // Limpia los mensajes anteriores.
        setMensaje("");

        // Agrupa los datos ingresados en un objeto.
        const datos = {
            nombre,
            precio: Number(precio),
            descripcion
        };

        try {
            // Comprueba si se está editando un servicio existente.
            if (editando !== null) {

                // Envía una solicitud PUT para modificar el servicio seleccionado.
                await apiDueno.put(`/servicios/${editando}`, datos);

                // Muestra un mensaje de modificación exitosa.
                setMensaje("Servicio modificado correctamente");
            } else {

                // Envía una solicitud POST para crear un servicio nuevo.
                await apiDueno.post("/servicios", datos);

                // Muestra un mensaje de creación exitosa.
                setMensaje("Servicio creado correctamente");
            }

            // Limpia los campos del formulario.
            limpiarFormulario();

            // Actualiza la lista de servicios después de guardar.
            await obtenerServicios();

        } catch (error) {
            // Muestra el error en la consola.
            console.log(error);

            // Muestra el mensaje recibido del servidor o uno predeterminado.
            setMensaje(
                error.response?.data?.mensaje || "Error al guardar el servicio"
            );
        }
    };

    // Carga los datos de un servicio seleccionado en el formulario.
    const editarServicio = (servicio) => {

        // Guarda el ID del servicio que se va a modificar.
        setEditando(servicio.id);

        // Carga el nombre actual del servicio.
        setNombre(servicio.nombre);

        // Carga el precio actual del servicio.
        setPrecio(servicio.precio);

        // Carga la descripción actual del servicio.
        setDescripcion(servicio.descripcion);

        // Limpia cualquier mensaje anterior.
        setMensaje("");
    };

    // Define la función para eliminar un servicio.
    const eliminarServicio = async (id) => {

        // Solicita confirmación antes de eliminar el servicio.
        const confirmar = window.confirm("¿Seguro que querés eliminar este servicio?");

        // Si no se confirma la eliminación, finaliza la función.
        if (!confirmar) return;

        try {
            // Envía una solicitud DELETE para eliminar el servicio indicado.
            await apiDueno.delete(`/servicios/${id}`);

            // Muestra un mensaje de eliminación exitosa.
            setMensaje("Servicio eliminado correctamente");

            // Actualiza la lista después de eliminar el servicio.
            await obtenerServicios();

            // Comprueba si el servicio eliminado estaba siendo editado.
            if (editando === id) {

                // Limpia el formulario si estaba editando ese servicio.
                limpiarFormulario();
            }
        } catch (error) {
            // Muestra el error en la consola.
            console.log(error);

            // Muestra el mensaje recibido del servidor o uno predeterminado.
            setMensaje(
                error.response?.data?.mensaje || "Error al eliminar el servicio"
            );
        }
    };

    // Devuelve la interfaz de administración de servicios.
    return (
        <div className="servicios-dueno">

            {/* Contiene el título y la cantidad de servicios registrados. */}
            <div className="servicios-encabezado">
                <div>
                    <h2>Servicios</h2>
                    <p>Administrá los servicios y precios de tu barbería.</p>
                </div>

                {/* Muestra la cantidad de servicios disponibles. */}
                <span className="servicios-contador">
                    {servicios.length} servicios
                </span>
            </div>

            {/* Muestra un mensaje solamente cuando existe. */}
            {mensaje && (
                <div className="servicios-mensaje">
                    {mensaje}
                </div>
            )}

            {/* Agrupa el formulario y el listado de servicios. */}
            <div className="servicios-contenido">

                {/* Sección para agregar o modificar servicios. */}
                <section className="servicios-formulario">

                    {/* Muestra un título diferente según el modo del formulario. */}
                    <div className="servicios-subtitulo">
                        <span>{editando !== null ? "EDICIÓN" : "NUEVO SERVICIO"}</span>
                        <h3>
                            {editando !== null ? "Modificar servicio" : "Agregar servicio"}
                        </h3>
                    </div>

                    {/* Formulario que envía los datos a la función guardarServicio. */}
                    <form onSubmit={guardarServicio}>

                        {/* Campo para ingresar el nombre del servicio. */}
                        <label>Nombre del servicio</label>
                        <input
                            type="text"
                            placeholder="Ej: Corte clásico"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            required
                        />

                        {/* Campo para ingresar el precio del servicio. */}
                        <label>Precio</label>
                        <input
                            type="number"
                            placeholder="Ej: 7000"
                            value={precio}
                            onChange={(e) => setPrecio(e.target.value)}
                            min="1"
                            required
                        />

                        {/* Campo para ingresar la descripción del servicio. */}
                        <label>Descripción</label>
                        <textarea
                            placeholder="Describí brevemente el servicio..."
                            value={descripcion}
                            onChange={(e) => setDescripcion(e.target.value)}
                            required
                        />

                        {/* Botón que guarda un servicio nuevo o las modificaciones. */}
                        <button type="submit" className="servicios-guardar">
                            {editando !== null ? "Guardar cambios" : "Agregar servicio"}
                        </button>

                        {/* Muestra el botón para cancelar solamente durante una edición. */}
                        {editando !== null && (
                            <button
                                type="button"
                                className="servicios-cancelar"
                                onClick={limpiarFormulario}
                            >
                                Cancelar edición
                            </button>
                        )}
                    </form>
                </section>

                {/* Sección que muestra los servicios existentes. */}
                <section className="servicios-listado">

                    {/* Título del catálogo de servicios. */}
                    <div className="servicios-subtitulo">
                        <span>CATÁLOGO</span>
                        <h3>Servicios existentes</h3>
                    </div>

                    {/* Comprueba si hay servicios registrados. */}
                    {servicios.length === 0 ? (

                        // Si no hay servicios, muestra un mensaje.
                        <div className="servicios-vacio">
                            Todavía no hay servicios registrados.
                        </div>
                    ) : (

                        // Si existen servicios, genera una lista de tarjetas.
                        <div className="servicios-lista">

                            {/* Recorre los servicios y crea una tarjeta para cada uno. */}
                            {servicios.map((servicio) => (

                                // Identifica cada tarjeta mediante el ID del servicio.
                                <article className="servicio-item" key={servicio.id}>

                                    {/* Contiene el nombre y el precio del servicio. */}
                                    <div className="servicio-item-superior">
                                        <div>
                                            <h4>{servicio.nombre}</h4>
                                            <span>Servicio Bellux</span>
                                        </div>

                                        {/* Muestra el precio con formato de moneda argentina. */}
                                        <strong className="servicio-precio">
                                            ${Number(servicio.precio).toLocaleString("es-AR")}
                                        </strong>
                                    </div>

                                    {/* Muestra la descripción del servicio. */}
                                    <p>{servicio.descripcion}</p>

                                    {/* Agrupa los botones de edición y eliminación. */}
                                    <div className="servicio-acciones">

                                        {/* Permite cargar los datos del servicio en el formulario. */}
                                        <button
                                            className="servicio-editar"
                                            onClick={() => editarServicio(servicio)}
                                        >
                                            Editar
                                        </button>

                                        {/* Permite eliminar el servicio seleccionado. */}
                                        <button
                                            className="servicio-eliminar"
                                            onClick={() => eliminarServicio(servicio.id)}
                                        >
                                            Eliminar
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

// Exporta el componente para utilizarlo en el panel del propietario.
export default ServiciosDueno;
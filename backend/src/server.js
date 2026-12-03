// Carga las variables de entorno del archivo .env.
require("dotenv").config();

// Importa las librerías necesarias para el funcionamiento del servidor.
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

// Importa las rutas de autenticación y el middleware para verificar al dueño.
const authRoutes = require("./routes/auth.routes");
const { verificarDueno } = require("./middlewares/auth.middleware");

// Crea la aplicación de Express.
const app = express();

// Configura los permisos de conexión y la recepción de datos JSON.
app.use(cors());
app.use(express.json());

// Conecta las rutas de autenticación al servidor.
app.use("/auth", authRoutes);

// Crea la conexión con la base de datos MySQL utilizando las variables de entorno.
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Middleware que verifica si el usuario tiene un token válido.
function verificarToken(req, res, next) {
    // Obtiene el encabezado de autorización enviado por el cliente.
    const authorization = req.headers.authorization;

    // Comprueba que se haya enviado un encabezado de autorización.
    if (!authorization) {
        return res.status(401).json({
            mensaje: "Tenés que iniciar sesión"
        });
    }

    // Obtiene el token enviado después de la palabra Bearer.
    const token = authorization.split(" ")[1];

    // Comprueba la validez del token utilizando la clave secreta.
    jwt.verify(token, process.env.JWT_SECRET, (error, decoded) => {
        if (error) {
            return res.status(401).json({
                mensaje: "Sesión inválida o vencida"
            });
        }

        // Guarda los datos del usuario dentro de la solicitud.
        req.usuario = decoded;

        // Permite continuar con la ejecución de la ruta.
        next();
    });
}

// Ruta POST para registrar un nuevo cliente.
app.post("/auth/registro", async (req, res) => {
    // Obtiene los datos enviados desde el formulario de registro.
    const { nombre, apellido, email, password } = req.body;

    // Comprueba que todos los campos obligatorios estén completos.
    if (!nombre || !apellido || !email || !password) {
        return res.status(400).json({
            mensaje: "Todos los campos son obligatorios"
        });
    }

    try {
        // Encripta la contraseña antes de guardarla en la base de datos.
        const passwordHash = await bcrypt.hash(password, 10);

        // Consulta SQL para insertar un nuevo usuario.
        const sql = `
            INSERT INTO usuarios (nombre, apellido, email, password)
            VALUES (?, ?, ?, ?)
        `;

        // Ejecuta la consulta con los datos recibidos.
        db.query(
            sql,
            [nombre, apellido, email, passwordHash],
            (err, resultado) => {
                if (err) {
                    // Comprueba si el correo ya se encuentra registrado.
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).json({
                            mensaje: "Este correo ya está registrado"
                        });
                    }

                    // Muestra el error en la consola del servidor.
                    console.log(err);

                    return res.status(500).json({
                        mensaje: "Error al registrar el usuario"
                    });
                }

                // Devuelve una respuesta indicando que el registro fue exitoso.
                res.status(201).json({
                    mensaje: "Usuario registrado correctamente",
                    usuarioId: resultado.insertId
                });
            }
        );

    } catch (error) {
        // Devuelve un error si ocurre un problema durante el procesamiento.
        res.status(500).json({
            mensaje: "Error al procesar el registro"
        });
    }
});

// Ruta POST para iniciar sesión como cliente.
app.post("/auth/login", (req, res) => {
    // Obtiene el correo y la contraseña enviados desde el formulario.
    const { email, password } = req.body;

    // Comprueba que ambos campos estén completos.
    if (!email || !password) {
        return res.status(400).json({
            mensaje: "Correo y contraseña son obligatorios"
        });
    }

    // Consulta SQL para buscar al usuario mediante su correo electrónico.
    const sql = `
        SELECT id, nombre, apellido, email, password
        FROM usuarios
        WHERE email = ?
    `;

    // Ejecuta la consulta en la base de datos.
    db.query(sql, [email], async (err, resultados) => {
        if (err) {
            // Muestra el error y devuelve una respuesta al cliente.
            console.log(err);
            return res.status(500).json({
                mensaje: "Error al iniciar sesión"
            });
        }

        // Comprueba si no se encontró ningún usuario con ese correo.
        if (resultados.length === 0) {
            return res.status(401).json({
                mensaje: "Correo o contraseña incorrectos"
            });
        }

        // Guarda los datos del usuario encontrado.
        const usuario = resultados[0];

        // Compara la contraseña ingresada con la contraseña encriptada.
        const passwordValida = await bcrypt.compare(
            password,
            usuario.password
        );

        // Comprueba si la contraseña ingresada es incorrecta.
        if (!passwordValida) {
            return res.status(401).json({
                mensaje: "Correo o contraseña incorrectos"
            });
        }

        // Genera un token de autenticación con los datos del usuario.
        const token = jwt.sign(
            {
                id: usuario.id,
                email: usuario.email
            },
            process.env.JWT_SECRET,
            { expiresIn: "30d" }
        );

        // Devuelve el token y los datos básicos del usuario.
        res.json({
            mensaje: "Inicio de sesión exitoso",
            token,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                apellido: usuario.apellido,
                email: usuario.email
            }
        });
    });
});

// Establece la conexión con la base de datos MySQL.
db.connect((err) => {
    if (err) {
        // Muestra un mensaje si no se pudo establecer la conexión.
        console.log("Error de conexión:", err);
    } else {
        // Confirma que la conexión con MySQL fue exitosa.
        console.log("MySQL conectado");
    }
});

// Ruta GET para consultar los horarios reservados de una fecha.
app.get("/reservas/:fecha", (req, res) => {
    // Obtiene la fecha enviada como parámetro en la URL.
    const { fecha } = req.params;

    // Consulta SQL para obtener los horarios de los turnos de esa fecha.
    const sql = `
        SELECT horario
        FROM turnos
        WHERE fecha = ?
    `;

    // Ejecuta la consulta utilizando la fecha recibida.
    db.query(sql, [fecha], (err, resultados) => {
        if (err) {
            // Muestra el error si ocurre un problema en la consulta.
            console.log(err);

            return res.status(500).json({
                mensaje: "Error al consultar los horarios"
            });
        }

        // Devuelve los horarios encontrados.
        res.json(resultados);
    });
});

// Ruta GET para comprobar si la conexión con MySQL funciona.
app.get("/test-db", (req, res) => {
    // Ejecuta una consulta sencilla para probar la conexión.
    db.query("SELECT 1", (err) => {
        if (err) {
            return res.status(500).json({
                mensaje: "Error al consultar la base de datos",
                error: err.message
            });
        }

        // Devuelve un mensaje si la consulta se ejecutó correctamente.
        res.json({
            mensaje: "Bellux conectado correctamente a MySQL"
        });
    });
});

// POST: Crear una reserva usando opcionalmente un descuento
// Ruta POST protegida que permite registrar una nueva reserva.
app.post("/reservas", verificarToken, (req, res) => {

    // Obtiene los datos de la reserva y el identificador del canje.
    const { servicio, fecha, hora, canjeId } = req.body;

    // Obtiene el identificador del cliente desde el token de autenticación.
    const usuarioId = req.usuario.id;

    // Comprueba que los datos principales de la reserva estén completos.
    if (!servicio || !fecha || !hora) {
        return res.status(400).json({
            mensaje: "Faltan datos para la reserva"
        });
    }

    // Comprueba que el identificador del canje tenga un formato válido.
    if (
        canjeId !== undefined &&
        canjeId !== null &&
        (!Number.isInteger(Number(canjeId)) || Number(canjeId) <= 0)
    ) {
        return res.status(400).json({
            mensaje: "El descuento seleccionado no es válido"
        });
    }

    // Consulta SQL para obtener el precio del servicio seleccionado.
    const sqlServicio = `
        SELECT nombre, precio
        FROM servicios
        WHERE nombre = ?
    `;

    // Busca el servicio en la base de datos.
    db.query(sqlServicio, [servicio], (err, resultados) => {

        if (err) {
            return res.status(500).json({
                mensaje: "Error al buscar el servicio"
            });
        }

        // Comprueba que el servicio exista.
        if (resultados.length === 0) {
            return res.status(404).json({
                mensaje: "El servicio no existe"
            });
        }

        // Obtiene el precio original del servicio.
        const precioOriginal = Number(resultados[0].precio);

        // Inicia una transacción para ejecutar las operaciones de la reserva.
        db.beginTransaction((err) => {

            if (err) {
                return res.status(500).json({
                    mensaje: "Error al iniciar la reserva"
                });
            }

            // Función que guarda la reserva aplicando el descuento correspondiente.
            const guardarReserva = (descuento, idCanje) => {

                // Calcula el precio final después de aplicar el descuento.
                const precioFinal = Number(
                    (precioOriginal * (1 - descuento / 100)).toFixed(2)
                );

                // Consulta SQL para insertar la reserva en la tabla turnos.
                const sqlInsert = `
                    INSERT INTO turnos
                    (nombre, servicio, fecha, horario, usuario_id,
                     precio_original, descuento_porcentaje, precio_final)
                    VALUES (
                        (SELECT CONCAT(nombre, ' ', apellido)
                         FROM usuarios WHERE id = ?),
                        ?, ?, ?, ?, ?, ?, ?
                    )
                `;

                // Ejecuta la inserción con los datos de la reserva.
                db.query(sqlInsert, [
                    usuarioId,
                    servicio,
                    fecha,
                    hora,
                    usuarioId,
                    precioOriginal,
                    descuento,
                    precioFinal
                ], (err, resultado) => {

                    if (err) {
                        // Deshace la transacción si no se pudo guardar la reserva.
                        return db.rollback(() => {
                            console.log(err);
                            res.status(500).json({
                                mensaje: "Error al guardar la reserva"
                            });
                        });
                    }

                    // Función que confirma definitivamente la reserva.
                    const confirmarReserva = () => {
                        db.commit((err) => {

                            if (err) {
                                // Deshace los cambios si no se pudo confirmar la operación.
                                return db.rollback(() => {
                                    res.status(500).json({
                                        mensaje: "Error al confirmar la reserva"
                                    });
                                });
                            }

                            // Devuelve los datos de la reserva creada.
                            res.status(201).json({
                                mensaje: "Reserva creada correctamente",
                                id: resultado.insertId,
                                precioOriginal,
                                descuento,
                                precioFinal,
                                canjeId: idCanje
                            });
                        });
                    };

                    // Si no se utilizó un canje, confirma directamente la reserva.
                    if (!idCanje) {
                        return confirmarReserva();
                    }

                    // Consulta SQL para marcar el canje como utilizado.
                    const sqlActualizarCanje = `
                        UPDATE canjes
                        SET estado = 'Utilizado'
                        WHERE id = ?
                        AND usuario_id = ?
                        AND estado = 'Disponible'
                    `;

                    // Actualiza el estado del descuento utilizado.
                    db.query(
                        sqlActualizarCanje,
                        [idCanje, usuarioId],
                        (err, actualizado) => {

                            // Comprueba si ocurrió un error o no se pudo actualizar el canje.
                            if (err || actualizado.affectedRows === 0) {
                                return db.rollback(() => {
                                    res.status(400).json({
                                        mensaje: "No se pudo utilizar el descuento"
                                    });
                                });
                            }

                            // Confirma la reserva después de actualizar el canje.
                            confirmarReserva();
                        }
                    );
                });
            };

            // Si no se seleccionó un canje, guarda la reserva sin descuento.
            if (!canjeId) {
                return guardarReserva(0, null);
            }

            // Consulta SQL para comprobar que el canje exista y esté disponible.
            const sqlCanje = `
                SELECT id, descuento_porcentaje
                FROM canjes
                WHERE id = ?
                AND usuario_id = ?
                AND estado = 'Disponible'
                FOR UPDATE
            `;

            // Busca el descuento correspondiente al usuario.
            db.query(sqlCanje, [canjeId, usuarioId], (err, canjes) => {

                if (err) {
                    // Deshace la transacción si ocurre un error al consultar el canje.
                    return db.rollback(() => {
                        res.status(500).json({
                            mensaje: "Error al verificar el descuento"
                        });
                    });
                }

                // Comprueba que el descuento exista y todavía esté disponible.
                if (canjes.length === 0) {
                    return db.rollback(() => {
                        res.status(400).json({
                            mensaje: "El descuento no existe o ya fue utilizado"
                        });
                    });
                }

                // Guarda la reserva utilizando el porcentaje de descuento encontrado.
                guardarReserva(
                    Number(canjes[0].descuento_porcentaje),
                    canjes[0].id
                );
            });
        });
    });
});


// GET: Consultar reservas de una fecha
// Segunda ruta GET para consultar los horarios reservados de una fecha.
app.get("/reservas/:fecha", (req, res) => {

    // Obtiene la fecha enviada en la dirección de la solicitud.
    const fecha = req.params.fecha;

    // Consulta SQL para obtener los horarios y mostrarlos con el nombre hora.
    const sql = `
        SELECT horario AS hora
        FROM turnos
        WHERE fecha = ?
    `;

    // Ejecuta la consulta en la base de datos.
    db.query(sql, [fecha], (err, resultados) => {

        if (err) {
            // Muestra el error si no se pudieron consultar los horarios.
            console.log(err);

            return res.status(500).json({
                mensaje: "Error al consultar los horarios"
            });
        }

        // Devuelve los horarios encontrados.
        res.json(resultados);
    });
});

// GET: Consultar los servicios
// Ruta GET para obtener todos los servicios disponibles.
app.get("/servicios", (req, res) => {

    // Consulta SQL para seleccionar todos los servicios.
    const sql = "SELECT * FROM servicios";

    // Ejecuta la consulta en MySQL.
    db.query(sql, (err, resultados) => {

        if (err) {
            // Muestra el error y devuelve una respuesta si falla la consulta.
            console.log(err);
            return res.status(500).json({
                mensaje: "Error al consultar los servicios"
            });
        }

        // Devuelve la lista de servicios.
        res.json(resultados);
    });
});

// POST: Crear un servicio
// Ruta protegida que permite al dueño agregar un nuevo servicio.
app.post("/servicios", verificarDueno, (req, res) => {

    // Obtiene los datos del nuevo servicio.
    const { nombre, precio, descripcion } = req.body;

    // Comprueba que todos los campos estén completos.
    if (!nombre || !precio || !descripcion) {
        return res.status(400).json({
            mensaje: "Tenés que completar todos los campos"
        });
    }

    // Consulta SQL para insertar el servicio en la base de datos.
    const sql = `
        INSERT INTO servicios (nombre, precio, descripcion)
        VALUES (?, ?, ?)
    `;

    // Ejecuta la inserción con los datos recibidos.
    db.query(sql, [nombre, precio, descripcion], (err, resultado) => {

        if (err) {
            // Muestra el error si no se pudo crear el servicio.
            console.log(err);

            return res.status(500).json({
                mensaje: "Error al crear el servicio"
            });
        }

        // Devuelve una respuesta con el identificador del servicio creado.
        res.status(201).json({
            mensaje: "Servicio creado correctamente para Bellux Barber",
            id: resultado.insertId
        });
    });
});

// PUT: Modificar un servicio
// Ruta protegida que permite al dueño modificar un servicio existente.
app.put("/servicios/:id", verificarDueno, (req, res) => {
    // Obtiene los nuevos datos y el identificador del servicio.
    const { nombre, precio, descripcion } = req.body;
    const id = req.params.id;

    // Comprueba que todos los campos estén completos.
    if (!nombre || !precio || !descripcion) {
        return res.status(400).json({
            mensaje: "Tenés que completar todos los campos"
        });
    }

    // Consulta SQL para actualizar los datos del servicio seleccionado.
    const sql = `
        UPDATE servicios
        SET nombre = ?, precio = ?, descripcion = ?
        WHERE id = ?
    `;

    // Ejecuta la actualización en la base de datos.
    db.query(sql, [nombre, precio, descripcion, id], (err, resultado) => {
        if (err) {
            // Muestra el error si no se pudo modificar el servicio.
            console.log(err);
            return res.status(500).json({
                mensaje: "Error al modificar el servicio"
            });
        }

        // Comprueba si se encontró y modificó algún servicio.
        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "No se encontró el servicio"
            });
        }

        // Confirma que la modificación fue exitosa.
        res.json({
            mensaje: "Servicio modificado correctamente"
        });
    });
});

// DELETE: Eliminar un servicio
// Ruta protegida que permite al dueño eliminar un servicio.
app.delete("/servicios/:id", verificarDueno, (req, res) => {
    // Obtiene el identificador del servicio que se desea eliminar.
    const id = req.params.id;

    // Consulta SQL para eliminar el servicio seleccionado.
    const sql = "DELETE FROM servicios WHERE id = ?";

    // Ejecuta la eliminación en la base de datos.
    db.query(sql, [id], (err, resultado) => {
        if (err) {
            // Muestra el error si no se pudo eliminar el servicio.
            console.log(err);
            return res.status(500).json({
                mensaje: "Error al eliminar el servicio"
            });
        }

        // Comprueba si se encontró algún servicio para eliminar.
        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensaje: "No se encontró el servicio"
            });
        }

        // Confirma que el servicio fue eliminado.
        res.json({
            mensaje: "Servicio eliminado correctamente"
        });
    });
});

// GET: Consultar todos los turnos (dueño)
// Ruta protegida que permite al dueño consultar todos los turnos.
app.get("/turnos", verificarDueno, (req, res) => {

    // Consulta SQL para obtener los datos de los turnos.
    const sql = `
        SELECT
            id,
            nombre,
            servicio,
            fecha,
            horario,
            estado,
            precio_final
        FROM turnos
        ORDER BY fecha DESC, horario ASC
    `;

    // Ejecuta la consulta en la base de datos.
    db.query(sql, (err, resultados) => {

        if (err) {
            // Muestra el error si no se pudieron obtener los turnos.
            console.log(err);

            return res.status(500).json({
                mensaje: "Error al consultar los turnos"
            });
        }

        // Devuelve la lista de turnos al panel del dueño.
        res.json(resultados);
    });
});

// PUT: Marcar turno como realizado y sumar puntos
// Ruta protegida que permite marcar un turno como realizado y acreditar puntos.
app.put("/turnos/:id/realizado", verificarDueno, (req, res) => {

    // Obtiene el identificador del turno desde la URL.
    const turnoId = req.params.id;

    // Inicia una transacción para actualizar el turno y los puntos.
    db.beginTransaction((err) => {

        if (err) {
            // Muestra el error si no se pudo iniciar la transacción.
            console.log(err);
            return res.status(500).json({
                mensaje: "Error al iniciar la transacción"
            });
        }

        // Consulta SQL para buscar el turno y bloquear su registro durante la operación.
        const sqlBuscar = `
            SELECT id, usuario_id, estado
            FROM turnos
            WHERE id = ?
            FOR UPDATE
        `;

        // Busca el turno seleccionado.
        db.query(sqlBuscar, [turnoId], (err, resultados) => {

            if (err) {
                // Deshace la transacción si ocurre un error al buscar el turno.
                return db.rollback(() => {
                    console.log(err);
                    res.status(500).json({
                        mensaje: "Error al buscar el turno"
                    });
                });
            }

            // Comprueba que el turno exista.
            if (resultados.length === 0) {
                return db.rollback(() => {
                    res.status(404).json({
                        mensaje: "Turno no encontrado"
                    });
                });
            }

            // Guarda los datos del turno encontrado.
            const turno = resultados[0];

            // Comprueba que el turno no haya sido marcado como realizado anteriormente.
            if (turno.estado === "Realizado") {
                return db.rollback(() => {
                    res.status(400).json({
                        mensaje: "Este turno ya fue realizado"
                    });
                });
            }

            // Consulta SQL para cambiar el estado del turno.
            const sqlActualizar = `
                UPDATE turnos
                SET estado = 'Realizado'
                WHERE id = ?
            `;

            // Actualiza el estado del turno.
            db.query(sqlActualizar, [turnoId], (err) => {

                if (err) {
                    // Deshace la transacción si falla la actualización.
                    return db.rollback(() => {
                        console.log(err);
                        res.status(500).json({
                            mensaje: "Error al actualizar el turno"
                        });
                    });
                }

                // Consulta SQL para sumar 10 puntos al cliente.
                const sqlPuntos = `
                    UPDATE usuarios
                    SET puntos = puntos + 10
                    WHERE id = ?
                `;

                // Actualiza los puntos del usuario correspondiente al turno.
                db.query(sqlPuntos, [turno.usuario_id], (err, resultadoPuntos) => {

                    if (err || resultadoPuntos.affectedRows === 0) {
                        // Deshace la transacción si no se pudieron acreditar los puntos.
                        return db.rollback(() => {
                            console.log(err);
                            res.status(500).json({
                                mensaje: "Error al sumar los puntos"
                            });
                        });
                    }

                    // Confirma los cambios realizados en la base de datos.
                    db.commit((err) => {

                        if (err) {
                            // Deshace la transacción si no se pudo confirmar.
                            return db.rollback(() => {
                                console.log(err);
                                res.status(500).json({
                                    mensaje: "Error al confirmar la operación"
                                });
                            });
                        }

                        // Devuelve una respuesta indicando que se realizó la operación.
                        res.json({
                            mensaje: "Turno realizado y 10 puntos acreditados"
                        });
                    });
                });
            });
        });
    });
});

// GET: Consultar todos los clientes (dueño)
// Ruta protegida que permite al dueño consultar los clientes registrados.
app.get("/clientes", verificarDueno, (req, res) => {

    // Consulta SQL para obtener los datos de los clientes.
    const sql = `
        SELECT id, nombre, apellido, email, puntos, creado_en
        FROM usuarios
        ORDER BY id DESC
    `;

    // Ejecuta la consulta en la base de datos.
    db.query(sql, (err, resultados) => {

        if (err) {
            // Muestra el error si no se pudieron obtener los clientes.
            console.log(err);

            return res.status(500).json({
                mensaje: "Error al consultar los clientes"
            });
        }

        // Devuelve la lista de clientes al panel del dueño.
        res.json(resultados);
    });
});

// GET: Consultar puntos de los clientes (dueño)
// Ruta protegida que permite consultar los puntos y canjes de cada cliente.
app.get("/puntos", verificarDueno, (req, res) => {

    // Consulta SQL que relaciona los usuarios con sus canjes.
    const sql = `
        SELECT
            u.id,
            u.nombre,
            u.apellido,
            u.puntos,
            COUNT(c.id) AS total_canjes,
            COALESCE(SUM(c.puntos_utilizados), 0) AS puntos_utilizados
        FROM usuarios u
        LEFT JOIN canjes c ON c.usuario_id = u.id
        GROUP BY
            u.id,
            u.nombre,
            u.apellido,
            u.puntos
        ORDER BY u.puntos DESC
    `;

    // Ejecuta la consulta para obtener la información de puntos.
    db.query(sql, (err, resultados) => {

        if (err) {
            // Muestra el error si falla la consulta.
            console.log(err);

            return res.status(500).json({
                mensaje: "Error al consultar los puntos"
            });
        }

        // Devuelve los datos de puntos de todos los clientes.
        res.json(resultados);
    });
});

// Ruta de prueba para comprobar que el acceso al apartado de puntos funciona.
app.get("/prueba-puntos", (req, res) => {
    // Devuelve un mensaje de confirmación.
    res.send("La ruta de puntos funciona");
});

// POST: Canjear puntos por un descuento
// Ruta protegida que permite al cliente intercambiar puntos por descuentos.
app.post("/canjes", verificarToken, (req, res) => {

    // Obtiene el identificador del cliente y los puntos que desea utilizar.
    const usuarioId = req.usuario.id;
    const { puntosUtilizados } = req.body;

    // Variable donde se guarda el porcentaje de descuento correspondiente.
    let descuento;

    // Asigna un descuento del 10 % cuando se utilizan 20 puntos.
    if (puntosUtilizados === 20) {
        descuento = 10;
    // Asigna un descuento del 50 % cuando se utilizan 100 puntos.
    } else if (puntosUtilizados === 100) {
        descuento = 50;
    } else {
        // Rechaza cualquier cantidad de puntos diferente a las permitidas.
        return res.status(400).json({
            mensaje: "El canje debe ser de 20 o 100 puntos"
        });
    }

    // Inicia una transacción para realizar el canje.
    db.beginTransaction((err) => {

        if (err) {
            // Muestra el error si no se pudo iniciar la transacción.
            console.log(err);
            return res.status(500).json({
                mensaje: "Error al iniciar el canje"
            });
        }

        // Consulta SQL para descontar los puntos de la cuenta del cliente.
        const sqlDescontar = `
            UPDATE usuarios
            SET puntos = puntos - ?
            WHERE id = ? AND puntos >= ?
        `;

        // Ejecuta la actualización de puntos.
        db.query(
            sqlDescontar,
            [puntosUtilizados, usuarioId, puntosUtilizados],
            (err, resultado) => {

                if (err) {
                    // Deshace la transacción si ocurrió un error al descontar puntos.
                    return db.rollback(() => {
                        console.log(err);
                        res.status(500).json({
                            mensaje: "Error al descontar los puntos"
                        });
                    });
                }

                // Comprueba si el usuario tenía suficientes puntos.
                if (resultado.affectedRows === 0) {
                    return db.rollback(() => {
                        res.status(400).json({
                            mensaje: "No tenés suficientes puntos"
                        });
                    });
                }

                // Consulta SQL para registrar el nuevo canje.
                const sqlCanje = `
                    INSERT INTO canjes (
                        usuario_id,
                        puntos_utilizados,
                        descuento_porcentaje,
                        estado
                    )
                    VALUES (?, ?, ?, 'Disponible')
                `;

                // Inserta el canje en la base de datos.
                db.query(
                    sqlCanje,
                    [usuarioId, puntosUtilizados, descuento],
                    (err, resultadoCanje) => {

                        if (err) {
                            // Deshace la transacción si no se pudo guardar el canje.
                            return db.rollback(() => {
                                console.log(err);
                                res.status(500).json({
                                    mensaje: "Error al guardar el canje"
                                });
                            });
                        }

                        // Confirma los cambios realizados en la base de datos.
                        db.commit((err) => {

                            if (err) {
                                // Deshace la operación si no se pudo confirmar.
                                return db.rollback(() => {
                                    console.log(err);
                                    res.status(500).json({
                                        mensaje: "Error al confirmar el canje"
                                    });
                                });
                            }

                            // Devuelve los datos del canje realizado.
                            res.status(201).json({
                                mensaje: "Canje realizado correctamente",
                                canjeId: resultadoCanje.insertId,
                                puntosUtilizados,
                                descuento,
                                estado: "Disponible"
                            });
                        });
                    }
                );
            }
        );
    });
});

// GET: Obtener los datos de la cuenta del cliente
// Ruta protegida que devuelve la información de la cuenta del usuario autenticado.
app.get("/cuenta-cliente", verificarToken, (req, res) => {

    // Obtiene el identificador del cliente desde el token.
    const usuarioId = req.usuario.id;

    // Consulta SQL para obtener los datos principales del cliente.
    const sqlUsuario = `
        SELECT id, nombre, apellido, email, puntos
        FROM usuarios
        WHERE id = ?
    `;

    // Busca los datos del usuario en la base de datos.
    db.query(sqlUsuario, [usuarioId], (err, usuarios) => {

        if (err) {
            // Muestra el error si no se pudieron obtener los datos.
            console.log(err);
            return res.status(500).json({
                mensaje: "Error al obtener los datos del cliente"
            });
        }

        // Comprueba que el cliente exista.
        if (usuarios.length === 0) {
            return res.status(404).json({
                mensaje: "Cliente no encontrado"
            });
        }

        // Consulta SQL para obtener los descuentos y canjes del cliente.
        const sqlCanjes = `
            SELECT id, puntos_utilizados, descuento_porcentaje, estado, fecha_canje
            FROM canjes
            WHERE usuario_id = ?
            ORDER BY fecha_canje DESC
        `;

        // Busca los canjes correspondientes al usuario.
        db.query(sqlCanjes, [usuarioId], (err, canjes) => {

            if (err) {
                // Muestra el error si no se pudieron obtener los descuentos.
                console.log(err);
                return res.status(500).json({
                    mensaje: "Error al obtener los descuentos"
                });
            }

            // Consulta SQL para obtener el historial de turnos del cliente.
            const sqlTurnos = `
                SELECT id, servicio, fecha, horario, estado,
                       precio_original, descuento_porcentaje, precio_final
                FROM turnos
                WHERE usuario_id = ?
                ORDER BY fecha DESC, horario DESC
            `;

            // Busca los turnos asociados al usuario.
            db.query(sqlTurnos, [usuarioId], (err, turnos) => {

                if (err) {
                    // Muestra el error si no se pudieron obtener los turnos.
                    console.log(err);
                    return res.status(500).json({
                        mensaje: "Error al obtener los turnos"
                    });
                }

                // Devuelve los datos del cliente, sus canjes y sus turnos.
                res.json({
                    cliente: usuarios[0],
                    canjes,
                    turnos
                });
            });
        });
    });
});

// Inicia el servidor y utiliza el puerto configurado o el 3001 por defecto.
app.listen(process.env.PORT || 3001, () => {
    // Muestra en la consola la dirección donde se encuentra funcionando el servidor.
    console.log("Servidor corriendo en http://localhost:3001");
});
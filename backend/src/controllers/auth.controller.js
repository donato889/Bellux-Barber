const db = require("../database/conexion");
const bcrypt = require("bcryptjs");

// Importa la conexión con la base de datos y la herramienta para proteger las contraseñas.

// Controla el registro de nuevos propietarios.
const registrarDueno = async (req, res) => {

    // Obtiene el nombre, correo electrónico y contraseña enviados desde el formulario.
    const { nombre, email, password } = req.body;

    // Comprueba que todos los campos obligatorios tengan información.
    if (!nombre || !email || !password) {
        return res.status(400).json({
            mensaje: "Todos los campos son obligatorios."
        });
    }

    try {
        // Genera una versión cifrada de la contraseña para no guardarla directamente.
        const hash = await bcrypt.hash(password, 10);

        // Inserta los datos del nuevo propietario en la tabla duenos.
        db.query(
            "INSERT INTO duenos (nombre, email, password) VALUES (?, ?, ?)",
            [nombre, email, hash],
            (error, resultado) => {

                // Comprueba si ocurrió un error durante el registro.
                if (error) {
                    return res.status(500).json({
                        mensaje: "No se pudo registrar el dueño."
                    });
                }

                // Responde que el registro fue exitoso y devuelve el identificador generado.
                res.status(201).json({
                    mensaje: "Dueño registrado correctamente.",
                    id: resultado.insertId
                });
            }
        );
    } catch (error) {
        // Devuelve un error si ocurre un problema durante el proceso de registro.
        res.status(500).json({
            mensaje: "Error al registrar el dueño."
        });
    }
};


// Importa la herramienta utilizada para generar tokens de autenticación.
const jwt = require("jsonwebtoken");

// Controla el inicio de sesión del propietario.
const loginDueno = (req, res) => {

    // Obtiene el correo electrónico y la contraseña enviados desde el formulario.
    const { email, password } = req.body;

    // Busca en la base de datos un propietario con el correo electrónico ingresado.
    db.query(
        "SELECT * FROM duenos WHERE email = ?",
        [email],
        async (error, resultados) => {

            // Comprueba si ocurrió un error al consultar la base de datos.
            if (error) {
                return res.status(500).json({
                    mensaje: "Error en el servidor."
                });
            }

            // Comprueba si el correo electrónico no está registrado.
            if (resultados.length === 0) {
                return res.status(401).json({
                    mensaje: "Correo o contraseña incorrectos."
                });
            }

            // Obtiene los datos del propietario encontrado.
            const dueno = resultados[0];

            // Compara la contraseña ingresada con la versión cifrada almacenada en la base de datos.
            const passwordCorrecta = await bcrypt.compare(
                password,
                dueno.password
            );

            // Comprueba si la contraseña ingresada es incorrecta.
            if (!passwordCorrecta) {
                return res.status(401).json({
                    mensaje: "Correo o contraseña incorrectos."
                });
            }

            // Genera un token de autenticación con los datos del propietario.
            const token = jwt.sign(
                {
                    id: dueno.id,
                    email: dueno.email,
                    rol: "dueno"
                },

                // Utiliza una clave secreta definida en las variables de entorno.
                process.env.JWT_SECRET,

                // Establece una duración de dos horas para el token.
                { expiresIn: "2h" }
            );

            // Devuelve una respuesta con el token y los datos principales del propietario.
            res.json({
                mensaje: "Inicio de sesión correcto.",
                token,
                dueno: {
                    id: dueno.id,
                    nombre: dueno.nombre,
                    email: dueno.email
                }
            });
        }
    );
};

// Exporta las funciones de registro e inicio de sesión para que puedan utilizarse desde las rutas.
module.exports = { registrarDueno, loginDueno };
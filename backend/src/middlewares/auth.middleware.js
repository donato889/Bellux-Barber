// Importa la librería utilizada para verificar los tokens JWT.
const jwt = require("jsonwebtoken");

// Middleware que comprueba si la persona tiene permisos de dueño.
const verificarDueno = (req, res, next) => {
    // Obtiene el encabezado de autorización enviado en la solicitud.
    const authHeader = req.headers.authorization;

    // Comprueba que exista el encabezado y que tenga el formato Bearer.
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            mensaje: "No autorizado. Iniciá sesión."
        });
    }

    // Extrae el token del encabezado de autorización.
    const token = authHeader.split(" ")[1];

    try {
        // Verifica que el token sea válido utilizando la clave secreta del servidor.
        const usuario = jwt.verify(token, process.env.JWT_SECRET);

        // Comprueba que el rol del usuario sea el de dueño.
        if (usuario.rol !== "dueno") {
            return res.status(403).json({
                mensaje: "No tenés permisos de dueño."
            });
        }

        // Guarda los datos del dueño dentro de la solicitud.
        req.dueno = usuario;

        // Permite continuar con la siguiente función o ruta.
        next();

    } catch (error) {
        // Devuelve un error si el token es inválido o venció.
        return res.status(401).json({
            mensaje: "Token inválido o vencido."
        });
    }
};

// Exporta el middleware para utilizarlo en otras partes del backend.
module.exports = { verificarDueno };
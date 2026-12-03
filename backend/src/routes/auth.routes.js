// Importa Express para crear y administrar las rutas del servidor.
const express = require("express");

// Crea un enrutador para definir las rutas de autenticación.
const router = express.Router();

// Importa la función encargada de iniciar sesión del dueño.
const { loginDueno } = require("../controllers/auth.controller");

// Define la ruta POST para iniciar sesión del dueño.
// Ejecuta loginDueno cuando se recibe una solicitud en esta dirección.
router.post("/dueno/login", loginDueno);

// Exporta el enrutador para utilizarlo en el servidor principal.
module.exports = router;
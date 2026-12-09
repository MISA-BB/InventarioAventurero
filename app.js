const express = require("express");
const rutasInventario = require("./routes/inventario.routes");

const app = express();
const PUERTO = process.env.PORT || 3000;

// Middleware para interpretar el cuerpo de las peticiones en JSON
app.use(express.json());

// Endpoints principales del inventario
app.use("/api/inventario", rutasInventario);

app.listen(PUERTO, () => {
    console.log(`Servidor activo en http://localhost:${PUERTO}`);
});
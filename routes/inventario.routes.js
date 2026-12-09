const express = require("express");
const router = express.Router();

const CATEGORIAS_PERMITIDAS = ["ARMA", "ARMADURA", "CONSUMIBLE"];

// Catálogo inicial en memoria
let listaObjetos = [
    { id: 1, nombre: "Elixir de curación", tipo: "CONSUMIBLE", cantidad: 4, valor: 60 },
    { id: 2, nombre: "Daga de acero", tipo: "ARMA", cantidad: 1, valor: 180 },
    { id: 3, nombre: "Cota de malla", tipo: "ARMADURA", cantidad: 1, valor: 320 }
];

let contadorId = 4;

// Valida los datos de entrada al crear un objeto
function validarDatosObjeto({ nombre, tipo, cantidad, valor }) {
    if (!nombre || typeof nombre !== "string" || nombre.trim().length === 0) {
        return "El campo nombre es requerido.";
    }
    if (!CATEGORIAS_PERMITIDAS.includes(tipo)) {
        return "Tipo inválido. Valores aceptados: ARMA, ARMADURA o CONSUMIBLE.";
    }
    if (typeof cantidad !== "number" || Number.isNaN(cantidad) || cantidad <= 0) {
        return "La cantidad debe ser un número mayor a 0.";
    }
    if (typeof valor !== "number" || Number.isNaN(valor) || valor < 0) {
        return "El valor debe ser un número igual o mayor a 0.";
    }
    return null;
}

// GET /api/inventario - Listar objetos con existencias disponibles
router.get("/", (req, res) => {
    const objetosDisponibles = listaObjetos.filter((obj) => obj.cantidad > 0);
    return res.status(200).json(objetosDisponibles);
});

// POST /api/inventario - Registrar un nuevo objeto
router.post("/", (req, res) => {
    const errorValidacion = validarDatosObjeto(req.body);
    if (errorValidacion) {
        return res.status(400).json({ error: errorValidacion });
    }

    const { nombre, tipo, cantidad, valor } = req.body;

    const registroNuevo = {
        id: contadorId++,
        nombre: nombre.trim(),
        tipo,
        cantidad,
        valor
    };

    listaObjetos.push(registroNuevo);
    return res.status(201).json(registroNuevo);
});

// POST /api/inventario/:id/usar - Consumir una unidad del objeto indicado
router.post("/:id/usar", (req, res) => {
    const idObjeto = Number(req.params.id);
    const posicion = listaObjetos.findIndex((obj) => obj.id === idObjeto);

    if (posicion === -1) {
        return res.status(404).json({ error: "No se encontró ningún objeto con ese ID." });
    }

    const objetoActual = listaObjetos[posicion];

    if (objetoActual.cantidad <= 0) {
        return res.status(400).json({ error: "El objeto ya no tiene unidades disponibles." });
    }

    objetoActual.cantidad -= 1;

    if (objetoActual.cantidad === 0) {
        listaObjetos.splice(posicion, 1);
        return res.status(200).json({
            mensaje: "El objeto se ha agotado y fue removido del inventario.",
            objetoEliminadoId: idObjeto
        });
    }

    return res.status(200).json({
        mensaje: "Se utilizó una unidad del objeto.",
        objeto: objetoActual
    });
});

module.exports = router;
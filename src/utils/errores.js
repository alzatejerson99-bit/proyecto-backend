// Crea un error con su código HTTP para que lo maneje el middleware de errores
const crearError = (mensaje, status) => {
    const error = new Error(mensaje);
    error.status = status;
    return error;
};

module.exports = crearError;

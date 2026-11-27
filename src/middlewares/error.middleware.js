// MANEJO CENTRAL DE ERRORES
const errorHandler = (err, req, res, next) => {

    let status = err.status || 500;
    let message = err.message;

    // Errores que vienen de la base de datos
    if (err.name === 'SequelizeUniqueConstraintError') {
        status = 409;
        message = 'Ya existe un registro con esos datos';
    } else if (err.name === 'SequelizeValidationError') {
        status = 400;
        message = err.errors.map(e => e.message).join(', ');
    } else if (err.name === 'SequelizeForeignKeyConstraintError') {
        status = 409;
        message = 'La operación no se puede realizar porque hay registros relacionados';
    } else if (err.name === 'SequelizeDatabaseError' && err.parent?.code === '22P02') {
        status = 400;
        message = 'Uno de los datos enviados no tiene el formato correcto';
    }

    // Los errores 500 se muestran en consola y no se envían al cliente
    if (status === 500) {
        console.error(err.stack);
        message = 'Error interno del servidor';
    }

    res.status(status).json({ message });
};

module.exports = errorHandler;

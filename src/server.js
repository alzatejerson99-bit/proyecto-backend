const app = require('./app');
const sequelize = require('./config/db');
const config = require('./config/env');

// Cargar modelos y relaciones
require('./models/associations');
require('./models/RolesPermisos.model');

const PORT = config.PORT || 3000;


// CONECTAR CON POSTGRESQL
sequelize.authenticate()
    .then(() => {
        console.log('Conectado a PostgreSQL con Sequelize');

        return sequelize.sync();
    })
    .then(() => {
        console.log('Base de datos sincronizada');

        app.listen(PORT, () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Error al conectar con PostgreSQL:', error);
    });
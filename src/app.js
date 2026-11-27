const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const errorHandler = require('./middlewares/error.middleware');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));


// IMPORTAR RUTAS
const userRoutes = require('./routes/user.routes');
const authRoutes = require('./routes/auth.routes');
const projectRoutes = require('./routes/project.routes');


// REGISTRAR RUTAS
app.use('/api/v1', userRoutes);
app.use('/api/v1', authRoutes);
app.use('/api/v1', projectRoutes);


// RUTA NO ENCONTRADA
app.use((req, res) => {
    res.status(404).json({
        message: 'Ruta no encontrada'
    });
});


// MANEJO DE ERRORES
app.use(errorHandler);


module.exports = app;

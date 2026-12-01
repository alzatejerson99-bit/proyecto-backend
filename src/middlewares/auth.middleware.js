const jwt = require('jsonwebtoken');
const config = require('../config/env');


// VERIFICAR EL TOKEN
const authenticateToken = (req, res, next) => {

    const token = req.header('Authorization')?.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            message: 'Acceso denegado, no se proporcionó un token'
        });
    }

    jwt.verify(token, config.JWT_SECRET, (err, user) => {

        if (err) {
            return res.status(401).json({
                message: 'Token no válido o expirado'
            });
        }

        req.user = user;

        next();
    });
};


// VERIFICAR EL ROL DEL USUARIO
const checkRole = (roles) => {

    return (req, res, next) => {

        const { rol_id } = req.user;

        if (!roles.includes(rol_id)) {
            return res.status(403).json({
                message: 'Acceso denegado, no tienes permiso para realizar esta acción'
            });
        }

        next();
    };
};


// VERIFICAR QUE EL ROL DEL USUARIO TENGA EL PERMISO
// Los permisos vienen de la tabla roles_permisos y se guardan en el token al iniciar sesión
const checkPermission = (permiso) => {

    return (req, res, next) => {

        const { permisos = [] } = req.user;

        if (!permisos.includes(permiso)) {
            return res.status(403).json({
                message: 'Acceso denegado, tu rol no tiene permiso para realizar esta acción'
            });
        }

        next();
    };
};


module.exports = {
    authenticateToken,
    checkRole,
    checkPermission
};

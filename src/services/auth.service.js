const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const config = require('../config/env');
const User = require('../models/user.model');
const RolesPermisos = require('../models/rolesPermisos.model');
const crearError = require('../utils/errores');


exports.loginUser = async (email, password) => {

    if (!email || !password) {
        throw crearError('El email y la contraseña son obligatorios', 400);
    }

    // Verificar si el usuario existe
    const user = await User.findOne({ where: { email } });

    // Verificar si la contraseña es correcta
    const isPasswordValid = user && await bcrypt.compare(password, user.password);

    // Se usa el mismo mensaje en los dos casos para no revelar qué correos existen
    if (!isPasswordValid) {
        throw crearError('Credenciales inválidas', 401);
    }

    // Consultar los permisos del rol
    const rolePermissions = await RolesPermisos.findAll({
        where: { rol_id: user.rol_id },
        attributes: ['permiso_id']
    });

    const permisos = rolePermissions.map(rp => rp.permiso_id);

    // Generar un token JWT
    const token = jwt.sign(
        {
            id: user.id,
            nombre: user.nombre,
            email: user.email,
            rol_id: user.rol_id,
            permisos
        },
        config.JWT_SECRET,
        { expiresIn: '1h' }
    );

    return token;
};

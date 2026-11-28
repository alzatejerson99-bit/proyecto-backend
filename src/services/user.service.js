const User = require('../models/user.model');
const UserProject = require('../models/userProject.model');
const bcrypt = require('bcryptjs');
const crearError = require('../utils/errores');


// QUITAR LA CONTRASEÑA ANTES DE ENVIAR EL USUARIO
const withoutPassword = (user) => {
    const { password, ...data } = user.toJSON();
    return data;
};


// BUSCAR UN USUARIO Y VERIFICAR QUE PERTENEZCA AL ADMINISTRADOR
const getOwnUser = async (id, adminId) => {

    const user = await User.findByPk(id);

    if (!user) {
        throw crearError('Usuario no encontrado', 404);
    }

    if (user.administrador_id !== adminId) {
        throw crearError('No tienes permiso para modificar este usuario', 403);
    }

    return user;
};


// CREAR USUARIO
exports.createUser = async (nombre, email, password, rol_id, adminId) => {

    if (!nombre || !email || !password || !rol_id) {
        throw crearError('El nombre, email, password y rol_id son obligatorios', 400);
    }

    const userExists = await User.findOne({ where: { email } });

    if (userExists) {
        throw crearError('El email ya está registrado', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // El administrador del nuevo usuario es quien lo crea
    const newUser = await User.create({
        nombre,
        email,
        password: hashedPassword,
        rol_id,
        administrador_id: adminId
    });

    return withoutPassword(newUser);
};


// ACTUALIZAR USUARIO
exports.updateUser = async (id, nombre, email, rol_id, adminId) => {

    const user = await getOwnUser(id, adminId);

    // Verificar si el nuevo email ya está siendo utilizado
    if (email && email !== user.email) {

        const userExists = await User.findOne({
            where: { email }
        });

        if (userExists) {
            throw crearError('El email ya está en uso', 409);
        }
    }

    // Solo se cambian los datos que se envían
    await user.update({
        nombre: nombre ?? user.nombre,
        email: email ?? user.email,
        rol_id: rol_id ?? user.rol_id
    });

    return withoutPassword(user);
};


// OBTENER LOS USUARIOS DEL ADMINISTRADOR
exports.getAllUsersByAdministradorId = async (adminId, email) => {

    const whereClause = { administrador_id: adminId };

    if (email) {
        whereClause.email = email;
    }

    const users = await User.findAll({
        where: whereClause,
        attributes: { exclude: ['password'] }
    });

    return users;
};


// ELIMINAR USUARIO
exports.deleteUser = async (id, adminId) => {

    const user = await getOwnUser(id, adminId);

    // Quitar primero al usuario de los proyectos donde participa
    await UserProject.destroy({
        where: { usuario_id: id }
    });

    await user.destroy();

    return { message: 'Usuario eliminado correctamente' };
};


// OBTENER LOS USUARIOS DEL ADMINISTRADOR POR ROL
exports.getAllUsersByRolId = async (rol_id, adminId) => {

    const users = await User.findAll({
        where: {
            rol_id,
            administrador_id: adminId
        },
        attributes: { exclude: ['password'] }
    });

    return users;
};

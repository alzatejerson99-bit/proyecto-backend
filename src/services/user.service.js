const { Op } = require('sequelize');
const User = require('../models/user.model');
const Role = require('../models/role.model');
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


// VERIFICAR QUE EL ROL EXISTA
const checkRoleExists = async (rol_id) => {

    const role = await Role.findByPk(rol_id);

    if (!role) {
        throw crearError('El rol no existe', 400);
    }
};


// CREAR USUARIO
exports.createUser = async (nombre, email, password, rol_id, adminId) => {

    if (!nombre || !email || !password || !rol_id) {
        throw crearError('El nombre, email, password y rol_id son obligatorios', 400);
    }

    await checkRoleExists(rol_id);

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

    if (rol_id !== undefined) {
        await checkRoleExists(rol_id);
    }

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
exports.getAllUsersByAdministradorId = async (adminId, nombre, email) => {

    const whereClause = { administrador_id: adminId };

    // Filtros opcionales por coincidencia en el nombre o el correo
    if (nombre) {
        whereClause.nombre = { [Op.iLike]: `%${nombre}%` };
    }

    if (email) {
        whereClause.email = { [Op.iLike]: `%${email}%` };
    }

    const users = await User.findAll({
        where: whereClause,
        attributes: { exclude: ['password'] },
        order: [['id', 'ASC']]
    });

    return users;
};


// ELIMINAR USUARIO
exports.deleteUser = async (id, adminId) => {

    const user = await getOwnUser(id, adminId);

    // La base de datos quita en cascada al usuario de los proyectos donde participa
    await user.destroy();
};


// OBTENER LOS USUARIOS DEL ADMINISTRADOR POR ROL
exports.getAllUsersByRolId = async (rol_id, adminId) => {

    const users = await User.findAll({
        where: {
            rol_id,
            administrador_id: adminId
        },
        attributes: { exclude: ['password'] },
        order: [['id', 'ASC']]
    });

    return users;
};

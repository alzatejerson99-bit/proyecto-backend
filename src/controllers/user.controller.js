const userService = require('../services/user.service');


// CREAR USUARIO
exports.createUser = async (req, res, next) => {
    try {
        const {
            nombre,
            email,
            password,
            rol_id
        } = req.body;

        const newUser = await userService.createUser(
            nombre,
            email,
            password,
            rol_id,
            req.user.id
        );

        res.status(201).json({
            message: 'Usuario creado con éxito',
            user: newUser
        });

    } catch (err) {
        next(err);
    }
};


// ACTUALIZAR USUARIO
exports.updateUser = async (req, res, next) => {
    try {
        const { id } = req.params;

        const {
            nombre,
            email,
            rol_id
        } = req.body;

        const user = await userService.updateUser(
            id,
            nombre,
            email,
            rol_id,
            req.user.id
        );

        res.status(200).json({
            message: 'Usuario actualizado con éxito',
            user
        });

    } catch (err) {
        next(err);
    }
};


// OBTENER USUARIOS DEL ADMINISTRADOR
exports.getAllUsersByAdministradorId = async (req, res, next) => {
    try {
        const { email } = req.query;

        const users = await userService.getAllUsersByAdministradorId(
            req.user.id,
            email
        );

        res.status(200).json(users);

    } catch (err) {
        next(err);
    }
};


// ELIMINAR USUARIO
exports.deleteUser = async (req, res, next) => {
    try {
        const { id } = req.params;

        const result = await userService.deleteUser(id, req.user.id);

        res.status(200).json(result);

    } catch (err) {
        next(err);
    }
};


// OBTENER USUARIOS POR ROL
exports.getAllUsersByRolId = async (req, res, next) => {
    try {
        const { id } = req.params;

        const users = await userService.getAllUsersByRolId(id, req.user.id);

        res.status(200).json(users);

    } catch (err) {
        next(err);
    }
};

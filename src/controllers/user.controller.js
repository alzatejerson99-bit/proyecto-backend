const userService = require('../services/user.service');


// CREAR USUARIO
exports.createUser = async (req, res) => {
    try {
        const {
            nombre,
            email,
            password,
            rol_id,
            administrador_id
        } = req.body;

        const newUser = await userService.createUser(
            nombre,
            email,
            password,
            rol_id,
            administrador_id
        );

        res.status(201).json({
            message: 'Usuario creado con éxito',
            user: newUser
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


// ACTUALIZAR USUARIO
exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nombre,
            email,
            rol_id,
            administrador_id
        } = req.body;

        const admin_from_token = req.user.id;

        const user = await userService.updateUser(
            id,
            nombre,
            email,
            rol_id,
            administrador_id,
            admin_from_token
        );

        res.status(200).json({
            message: 'Usuario actualizado con éxito',
            user
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


// OBTENER USUARIOS DEL ADMINISTRADOR
exports.getAllUsersByAdministradorId = async (req, res) => {
    try {
        const admin_from_token = req.user.id;
        const { email } = req.query;

        const users = await userService.getAllUsersByAdministradorId(
            admin_from_token,
            email
        );

        res.status(200).json(users);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


// ELIMINAR USUARIO
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const admin_from_token = req.user.id;

        const result = await userService.deleteUser(
            id,
            admin_from_token
        );

        res.status(200).json(result);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


// OBTENER USUARIOS POR ROL
exports.getAllUsersByRolId = async (req, res) => {
    try {
        const { id } = req.params;

        const users = await userService.getAllUsersByRolId(id);

        res.status(200).json(users);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};
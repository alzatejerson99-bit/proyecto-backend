const express = require('express');
const router = express.Router();

const userController = require('../controllers/user.controller');
const { authenticateToken, checkRole, checkPermission } = require('../middlewares/auth.middleware');
const { ROLES, PERMISOS } = require('../utils/constants');


// RUTAS DE USUARIOS
// Solo el administrador gestiona usuarios y cada acción necesita su permiso

router.post(
    '/users/create',
    authenticateToken,
    checkRole([ROLES.ADMIN]),
    checkPermission(PERMISOS.CREAR),
    userController.createUser
);

router.put(
    '/users/update/:id',
    authenticateToken,
    checkRole([ROLES.ADMIN]),
    checkPermission(PERMISOS.ACTUALIZAR),
    userController.updateUser
);

router.get(
    '/users',
    authenticateToken,
    checkRole([ROLES.ADMIN]),
    checkPermission(PERMISOS.VISUALIZAR),
    userController.getAllUsersByAdministradorId
);

router.delete(
    '/users/delete/:id',
    authenticateToken,
    checkRole([ROLES.ADMIN]),
    checkPermission(PERMISOS.ELIMINAR),
    userController.deleteUser
);

router.get(
    '/users/rol/:id',
    authenticateToken,
    checkRole([ROLES.ADMIN]),
    checkPermission(PERMISOS.VISUALIZAR),
    userController.getAllUsersByRolId
);


module.exports = router;

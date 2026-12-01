const express = require('express');
const router = express.Router();

const projectController = require('../controllers/project.controller');
const { authenticateToken, checkPermission } = require('../middlewares/auth.middleware');
const { PERMISOS } = require('../utils/constants');


// CREAR PROYECTO
router.post(
    '/projects/create',
    authenticateToken,
    checkPermission(PERMISOS.CREAR),
    projectController.createProject
);


// OBTENER LOS PROYECTOS DEL USUARIO
router.get(
    '/projects',
    authenticateToken,
    checkPermission(PERMISOS.VISUALIZAR),
    projectController.getAllProjects
);


// OBTENER PROYECTOS DE UN USUARIO
router.get(
    '/projects/user/:userId',
    authenticateToken,
    checkPermission(PERMISOS.VISUALIZAR),
    projectController.getProjectsByUserId
);


// OBTENER UN PROYECTO POR ID
router.get(
    '/projects/:id',
    authenticateToken,
    checkPermission(PERMISOS.VISUALIZAR),
    projectController.getProjectById
);


// ASIGNAR USUARIO A PROYECTO
router.post(
    '/projects/assign',
    authenticateToken,
    checkPermission(PERMISOS.ACTUALIZAR),
    projectController.assignUsersToProject
);


// QUITAR USUARIO DE UN PROYECTO
router.delete(
    '/projects/remove-user',
    authenticateToken,
    checkPermission(PERMISOS.ACTUALIZAR),
    projectController.removeUserFromProject
);


// ACTUALIZAR PROYECTO
router.put(
    '/projects/update/:id',
    authenticateToken,
    checkPermission(PERMISOS.ACTUALIZAR),
    projectController.updateProject
);


// ELIMINAR PROYECTO
router.delete(
    '/projects/delete/:id',
    authenticateToken,
    checkPermission(PERMISOS.ELIMINAR),
    projectController.deleteProject
);


module.exports = router;

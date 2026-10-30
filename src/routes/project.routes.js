const express = require('express');
const router = express.Router();

const projectController = require('../controllers/project.controller');
const { authenticateToken, checkRole } = require('../middlewares/auth.middleware');
const ROLES = require('../utils/constants');
const errorHandler = require('../middlewares/error.middleware');


// CREAR PROYECTO
router.post(
    '/projects/create',
    authenticateToken,
    checkRole([ROLES.ADMIN]),
    projectController.createProject
);


// OBTENER TODOS LOS PROYECTOS
router.get(
    '/projects',
    authenticateToken,
    projectController.getAllProjects
);


// OBTENER PROYECTOS DE UN USUARIO
router.get(
    '/projects/user/:userId',
    authenticateToken,
    projectController.getProjectsByUserId
);


// OBTENER UN PROYECTO POR ID
router.get(
    '/projects/:id',
    authenticateToken,
    projectController.getProjectById
);


// ASIGNAR USUARIO A PROYECTO
router.post(
    '/projects/assign',
    authenticateToken,
    checkRole([ROLES.ADMIN]),
    projectController.assignUsersToProject
);


// QUITAR USUARIO DE UN PROYECTO
router.delete(
    '/projects/remove-user',
    authenticateToken,
    checkRole([ROLES.ADMIN]),
    projectController.removeUserFromProject
);


// ACTUALIZAR PROYECTO
router.put(
    '/projects/update/:id',
    authenticateToken,
    checkRole([ROLES.ADMIN]),
    projectController.updateProject
);


// ELIMINAR PROYECTO
router.delete(
    '/projects/delete/:id',
    authenticateToken,
    checkRole([ROLES.ADMIN]),
    projectController.deleteProject
);


// MANEJO DE ERRORES
router.use(errorHandler);


module.exports = router;
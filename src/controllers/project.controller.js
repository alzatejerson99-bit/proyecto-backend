const projectService = require('../services/project.service');


// CREAR PROYECTO
exports.createProject = async (req, res, next) => {
    try {
        const project = await projectService.createProject(req.body, req.user.id);

        res.status(201).json({
            message: 'Proyecto creado con éxito',
            project
        });

    } catch (err) {
        next(err);
    }
};


// OBTENER LOS PROYECTOS DEL USUARIO
exports.getAllProjects = async (req, res, next) => {
    try {
        const { nombre } = req.query;

        const projects = await projectService.getAllProjects(req.user, nombre);

        res.status(200).json({
            message: 'Proyectos consultados con éxito',
            projects
        });

    } catch (err) {
        next(err);
    }
};


// OBTENER PROYECTOS DE UN USUARIO
exports.getProjectsByUserId = async (req, res, next) => {
    try {
        const { userId } = req.params;

        const projects = await projectService.getProjectsByUserId(userId, req.user);

        res.status(200).json({
            message: 'Proyectos consultados con éxito',
            projects
        });

    } catch (err) {
        next(err);
    }
};


// ASIGNAR USUARIOS A PROYECTO
exports.assignUsersToProject = async (req, res, next) => {
    try {
        await projectService.assignUsersToProject(req.body, req.user.id);

        res.status(201).json({
            message: 'Usuarios asignados al proyecto con éxito'
        });

    } catch (err) {
        next(err);
    }
};


// ELIMINAR USUARIO DE UN PROYECTO
exports.removeUserFromProject = async (req, res, next) => {
    try {
        await projectService.removeUserFromProject(req.body, req.user.id);

        res.status(200).json({
            message: 'Usuario retirado del proyecto con éxito'
        });

    } catch (err) {
        next(err);
    }
};


// ACTUALIZAR PROYECTO
exports.updateProject = async (req, res, next) => {
    try {
        const { id } = req.params;

        const project = await projectService.updateProject(id, req.body, req.user.id);

        res.status(200).json({
            message: 'Proyecto actualizado con éxito',
            project
        });

    } catch (err) {
        next(err);
    }
};


// ELIMINAR PROYECTO
exports.deleteProject = async (req, res, next) => {
    try {
        const { id } = req.params;

        await projectService.deleteProject(id, req.user.id);

        res.status(200).json({
            message: 'Proyecto eliminado con éxito'
        });

    } catch (err) {
        next(err);
    }
};


// OBTENER PROYECTO POR ID
exports.getProjectById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const project = await projectService.getProjectById(id, req.user.id);

        res.status(200).json({
            message: 'Proyecto consultado con éxito',
            project
        });

    } catch (err) {
        next(err);
    }
};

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
        const projects = await projectService.getAllProjects(req.user);

        res.status(200).json(projects);

    } catch (err) {
        next(err);
    }
};


// OBTENER PROYECTOS DE UN USUARIO
exports.getProjectsByUserId = async (req, res, next) => {
    try {
        const { userId } = req.params;

        const projects = await projectService.getProjectsByUserId(userId, req.user);

        res.status(200).json(projects);

    } catch (err) {
        next(err);
    }
};


// ASIGNAR USUARIO A PROYECTO
exports.assignUsersToProject = async (req, res, next) => {
    try {
        const result = await projectService.assignUsersToProject(req.body, req.user.id);

        res.status(201).json({
            message: 'Usuario asignado al proyecto con éxito',
            result
        });

    } catch (err) {
        next(err);
    }
};


// ELIMINAR USUARIO DE UN PROYECTO
exports.removeUserFromProject = async (req, res, next) => {
    try {
        const result = await projectService.removeUserFromProject(req.body, req.user.id);

        res.status(200).json(result);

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

        const result = await projectService.deleteProject(id, req.user.id);

        res.status(200).json(result);

    } catch (err) {
        next(err);
    }
};


// OBTENER PROYECTO POR ID
exports.getProjectById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const project = await projectService.getProjectById(id, req.user.id);

        res.status(200).json(project);

    } catch (err) {
        next(err);
    }
};

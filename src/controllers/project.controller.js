const projectService = require('../services/project.service');


// CREAR PROYECTO
exports.createProject = async (req, res) => {
    try {
        const project = await projectService.createProject(req.body);

        res.status(201).json({
            message: 'Proyecto creado con éxito',
            project
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


// OBTENER TODOS LOS PROYECTOS
exports.getAllProjects = async (req, res) => {
    try {
        const projects = await projectService.getAllProjects();

        res.status(200).json(projects);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


// OBTENER PROYECTOS DE UN USUARIO
exports.getProjectsByUserId = async (req, res) => {
    try {
        const { userId } = req.params;

        const projects = await projectService.getProjectsByUserId(userId);

        res.status(200).json(projects);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


// ASIGNAR USUARIO A PROYECTO
exports.assignUsersToProject = async (req, res) => {
    try {
        const result = await projectService.assignUsersToProject(req.body);

        res.status(201).json({
            message: 'Usuario asignado al proyecto con éxito',
            result
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


// ELIMINAR USUARIO DE UN PROYECTO
exports.removeUserFromProject = async (req, res) => {
    try {
        const result = await projectService.removeUserFromProject(req.body);

        res.status(200).json(result);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


// ACTUALIZAR PROYECTO
exports.updateProject = async (req, res) => {
    try {
        const { id } = req.params;

        const data = {
            ...req.body,
            id
        };

        const project = await projectService.updateProject(data);

        res.status(200).json({
            message: 'Proyecto actualizado con éxito',
            project
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


// ELIMINAR PROYECTO
exports.deleteProject = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await projectService.deleteProject(id);

        res.status(200).json(result);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};


// OBTENER PROYECTO POR ID
exports.getProjectById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const project = await projectService.getProjectById(
            id,
            userId
        );

        res.status(200).json(project);

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};
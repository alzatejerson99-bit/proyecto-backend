const Project = require('../models/project.model');
const User = require('../models/user.model');
const UserProject = require('../models/userProject.model');
const ROLES = require('../utils/constants');


// CREAR PROYECTO
exports.createProject = async (data) => {
    try {
        const { nombre, descripcion, administrador_id } = data;

        // Buscar el administrador
        const administrador = await User.findByPk(administrador_id);

        if (!administrador) {
            throw new Error('Administrador no encontrado');
        }

        // Verificar que realmente tenga rol de administrador
        if (administrador.rol_id !== ROLES.ADMIN) {
            throw new Error('El usuario seleccionado no es administrador');
        }

        const project = await Project.create({
            nombre,
            descripcion,
            administrador_id
        });

        return project;

    } catch (err) {
        throw new Error(`Error al crear el proyecto: ${err.message}`);
    }
};


// OBTENER TODOS LOS PROYECTOS
exports.getAllProjects = async () => {
    try {
        const projects = await Project.findAll();

        return projects;

    } catch (err) {
        throw new Error(`Error al obtener los proyectos: ${err.message}`);
    }
};


// OBTENER LOS PROYECTOS DE UN USUARIO
exports.getProjectsByUserId = async (userId) => {
    try {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error('Usuario no encontrado');
        }

        // Buscar las participaciones del usuario
        const participaciones = await UserProject.findAll({
            where: { usuario_id: userId }
        });

        const projects = [];

        // Buscar cada proyecto en el que participa
        for (const participacion of participaciones) {

            const project = await Project.findByPk(
                participacion.proyecto_id
            );

            if (project) {
                projects.push(project);
            }
        }

        return projects;

    } catch (err) {
        throw new Error(`Error al obtener los proyectos del usuario: ${err.message}`);
    }
};


// ASIGNAR UN USUARIO A UN PROYECTO
exports.assignUsersToProject = async (data) => {
    try {
        const { usuario_id, proyecto_id } = data;

        const user = await User.findByPk(usuario_id);

        if (!user) {
            throw new Error('Usuario no encontrado');
        }

        const project = await Project.findByPk(proyecto_id);

        if (!project) {
            throw new Error('Proyecto no encontrado');
        }

        // Verificar que el usuario no esté ya asignado
        const userProjectExists = await UserProject.findOne({
            where: {
                usuario_id,
                proyecto_id
            }
        });

        if (userProjectExists) {
            throw new Error('El usuario ya está asignado a este proyecto');
        }

        const userProject = await UserProject.create({
            usuario_id,
            proyecto_id
        });

        return userProject;

    } catch (err) {
        throw new Error(`Error al asignar el usuario al proyecto: ${err.message}`);
    }
};


// QUITAR UN USUARIO DE UN PROYECTO
exports.removeUserFromProject = async (data) => {
    try {
        const { usuario_id, proyecto_id } = data;

        const userProject = await UserProject.findOne({
            where: {
                usuario_id,
                proyecto_id
            }
        });

        if (!userProject) {
            throw new Error('El usuario no está asignado a este proyecto');
        }

        await userProject.destroy();

        return {
            message: 'Usuario eliminado del proyecto correctamente'
        };

    } catch (err) {
        throw new Error(`Error al eliminar el usuario del proyecto: ${err.message}`);
    }
};


// ACTUALIZAR PROYECTO
exports.updateProject = async (data) => {
    try {
        const {
            id,
            nombre,
            descripcion,
            administrador_id
        } = data;

        const project = await Project.findByPk(id);

        if (!project) {
            throw new Error('Proyecto no encontrado');
        }

        // Si se cambia el administrador, verificar que exista
        if (administrador_id) {

            const administrador = await User.findByPk(administrador_id);

            if (!administrador) {
                throw new Error('Administrador no encontrado');
            }

            if (administrador.rol_id !== ROLES.ADMIN) {
                throw new Error('El usuario seleccionado no es administrador');
            }
        }

        project.nombre = nombre;
        project.descripcion = descripcion;
        project.administrador_id = administrador_id;

        await project.save();

        return project;

    } catch (err) {
        throw new Error(`Error al actualizar el proyecto: ${err.message}`);
    }
};


// ELIMINAR PROYECTO
exports.deleteProject = async (id) => {
    try {
        const project = await Project.findByPk(id);

        if (!project) {
            throw new Error('Proyecto no encontrado');
        }

        // Eliminar primero las relaciones usuario-proyecto
        await UserProject.destroy({
            where: { proyecto_id: id }
        });

        await project.destroy();

        return {
            message: 'Proyecto eliminado correctamente'
        };

    } catch (err) {
        throw new Error(`Error al eliminar el proyecto: ${err.message}`);
    }
};


// OBTENER UN PROYECTO POR ID
exports.getProjectById = async (id, userId) => {
    try {
        const project = await Project.findByPk(id);

        if (!project) {
            throw new Error('Proyecto no encontrado');
        }

        const user = await User.findByPk(userId);

        if (!user) {
            throw new Error('Usuario no encontrado');
        }

        // Si es el administrador responsable del proyecto puede verlo
        if (project.administrador_id === userId) {
            return project;
        }

        // Si no es administrador, verificar si participa en el proyecto
        const userProject = await UserProject.findOne({
            where: {
                usuario_id: userId,
                proyecto_id: id
            }
        });

        if (!userProject) {
            throw new Error('No tienes acceso a este proyecto');
        }

        return project;

    } catch (err) {
        throw new Error(`Error al obtener el proyecto: ${err.message}`);
    }
};
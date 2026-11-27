const Project = require('../models/project.model');
const User = require('../models/user.model');
const UserProject = require('../models/userProject.model');
const ROLES = require('../utils/constants');
const crearError = require('../utils/errores');


// BUSCAR UN PROYECTO Y VERIFICAR QUE PERTENEZCA AL ADMINISTRADOR
const getOwnProject = async (id, adminId) => {

    const project = await Project.findByPk(id);

    if (!project) {
        throw crearError('Proyecto no encontrado', 404);
    }

    if (project.administrador_id !== adminId) {
        throw crearError('No tienes permiso para modificar este proyecto', 403);
    }

    return project;
};


// BUSCAR LOS PROYECTOS EN LOS QUE PARTICIPA UN USUARIO
const getParticipantProjects = async (userId) => {

    const participaciones = await UserProject.findAll({
        where: { usuario_id: userId }
    });

    const ids = participaciones.map(p => p.proyecto_id);

    return Project.findAll({
        where: { id: ids }
    });
};


// CREAR PROYECTO
exports.createProject = async (data, adminId) => {

    const { nombre, descripcion } = data;

    if (!nombre) {
        throw crearError('El nombre del proyecto es obligatorio', 400);
    }

    // El administrador del proyecto es quien hace la petición
    const project = await Project.create({
        nombre,
        descripcion,
        administrador_id: adminId
    });

    return project;
};


// OBTENER LOS PROYECTOS DEL USUARIO QUE HACE LA PETICIÓN
exports.getAllProjects = async (user) => {

    // El administrador ve los proyectos que administra
    if (user.rol_id === ROLES.ADMIN) {
        return Project.findAll({
            where: { administrador_id: user.id }
        });
    }

    // Un usuario normal ve solo los proyectos en los que participa
    return getParticipantProjects(user.id);
};


// OBTENER LOS PROYECTOS DE UN USUARIO
exports.getProjectsByUserId = async (userId, requester) => {

    const user = await User.findByPk(userId);

    if (!user) {
        throw crearError('Usuario no encontrado', 404);
    }

    // Solo se permite consultar los propios proyectos
    // o los de un usuario que el administrador tiene a cargo
    const isOwnUser = user.id === requester.id;
    const isMyUser = requester.rol_id === ROLES.ADMIN && user.administrador_id === requester.id;

    if (!isOwnUser && !isMyUser) {
        throw crearError('No tienes permiso para ver los proyectos de este usuario', 403);
    }

    return getParticipantProjects(user.id);
};


// OBTENER UN PROYECTO POR ID
exports.getProjectById = async (id, userId) => {

    const project = await Project.findByPk(id);

    if (!project) {
        throw crearError('Proyecto no encontrado', 404);
    }

    // Si es el administrador responsable del proyecto puede verlo
    if (project.administrador_id === userId) {
        return project;
    }

    // Si no es el administrador, verificar si participa en el proyecto
    const userProject = await UserProject.findOne({
        where: {
            usuario_id: userId,
            proyecto_id: id
        }
    });

    if (!userProject) {
        throw crearError('No tienes acceso a este proyecto', 403);
    }

    return project;
};


// ASIGNAR UN USUARIO A UN PROYECTO
exports.assignUsersToProject = async (data, adminId) => {

    const { usuario_id, proyecto_id } = data;

    if (!usuario_id || !proyecto_id) {
        throw crearError('El usuario_id y el proyecto_id son obligatorios', 400);
    }

    await getOwnProject(proyecto_id, adminId);

    const user = await User.findByPk(usuario_id);

    if (!user) {
        throw crearError('Usuario no encontrado', 404);
    }

    // Solo se pueden asignar usuarios que el administrador tiene a cargo
    if (user.administrador_id !== adminId) {
        throw crearError('Solo puedes asignar usuarios que tú administras', 403);
    }

    // Verificar que el usuario no esté ya asignado
    const userProjectExists = await UserProject.findOne({
        where: {
            usuario_id,
            proyecto_id
        }
    });

    if (userProjectExists) {
        throw crearError('El usuario ya está asignado a este proyecto', 409);
    }

    const userProject = await UserProject.create({
        usuario_id,
        proyecto_id
    });

    return userProject;
};


// QUITAR UN USUARIO DE UN PROYECTO
exports.removeUserFromProject = async (data, adminId) => {

    const { usuario_id, proyecto_id } = data;

    if (!usuario_id || !proyecto_id) {
        throw crearError('El usuario_id y el proyecto_id son obligatorios', 400);
    }

    await getOwnProject(proyecto_id, adminId);

    const userProject = await UserProject.findOne({
        where: {
            usuario_id,
            proyecto_id
        }
    });

    if (!userProject) {
        throw crearError('El usuario no está asignado a este proyecto', 404);
    }

    await userProject.destroy();

    return {
        message: 'Usuario eliminado del proyecto correctamente'
    };
};


// ACTUALIZAR PROYECTO
exports.updateProject = async (id, data, adminId) => {

    const { nombre, descripcion } = data;

    const project = await getOwnProject(id, adminId);

    // Solo se cambian los datos que se envían
    if (nombre !== undefined) {
        project.nombre = nombre;
    }

    if (descripcion !== undefined) {
        project.descripcion = descripcion;
    }

    await project.save();

    return project;
};


// ELIMINAR PROYECTO
exports.deleteProject = async (id, adminId) => {

    const project = await getOwnProject(id, adminId);

    // Eliminar primero las relaciones usuario-proyecto
    await UserProject.destroy({
        where: { proyecto_id: id }
    });

    await project.destroy();

    return {
        message: 'Proyecto eliminado correctamente'
    };
};

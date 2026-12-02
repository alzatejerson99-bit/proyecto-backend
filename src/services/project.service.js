const { Op } = require('sequelize');
const { User, Project, UserProject } = require('../models/associations');
const { ROLES } = require('../utils/constants');
const crearError = require('../utils/errores');


// DATOS RELACIONADOS QUE SE CONSULTAN CON CADA PROYECTO
const projectInclude = [
    { model: User, as: 'administrador', attributes: ['id', 'nombre'] },
    { model: User, as: 'usuarios', attributes: ['id', 'nombre', 'email'], through: { attributes: [] } }
];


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


// OBTENER LOS ID DE LOS PROYECTOS EN LOS QUE PARTICIPA UN USUARIO
const getParticipantProjectIds = async (userId) => {

    const participaciones = await UserProject.findAll({
        where: { usuario_id: userId }
    });

    return participaciones.map(p => p.proyecto_id);
};


// CONSULTAR PROYECTOS CON SU ADMINISTRADOR Y EL TOTAL DE USUARIOS ASIGNADOS
const findProjects = async (where) => {

    const projects = await Project.findAll({
        where,
        include: projectInclude,
        order: [['id', 'ASC']]
    });

    return projects.map(project => {
        const { usuarios, ...data } = project.toJSON();
        return { ...data, total_usuarios: usuarios.length };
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
exports.getAllProjects = async (user, nombre) => {

    const where = {};

    // El administrador ve los proyectos que administra
    // y un usuario normal ve solo los proyectos en los que participa
    if (user.rol_id === ROLES.ADMIN) {
        where.administrador_id = user.id;
    } else {
        where.id = await getParticipantProjectIds(user.id);
    }

    // Filtro opcional por nombre del proyecto
    if (nombre) {
        where.nombre = { [Op.iLike]: `%${nombre}%` };
    }

    return findProjects(where);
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

    const ids = await getParticipantProjectIds(user.id);

    return findProjects({ id: ids });
};


// OBTENER UN PROYECTO POR ID CON SU ADMINISTRADOR Y SUS USUARIOS ASIGNADOS
exports.getProjectById = async (id, userId) => {

    const project = await Project.findByPk(id, {
        include: projectInclude
    });

    if (!project) {
        throw crearError('Proyecto no encontrado', 404);
    }

    // Lo puede ver el administrador del proyecto o un usuario que participa en él
    const isAdmin = project.administrador_id === userId;
    const isParticipant = project.usuarios.some(u => u.id === userId);

    if (!isAdmin && !isParticipant) {
        throw crearError('No tienes acceso a este proyecto', 403);
    }

    return project;
};


// ASIGNAR UNO O VARIOS USUARIOS A UN PROYECTO
exports.assignUsersToProject = async (data, adminId) => {

    const { proyecto_id, usuario_ids } = data;

    if (!proyecto_id || !Array.isArray(usuario_ids) || usuario_ids.length === 0) {
        throw crearError('El proyecto_id y la lista usuario_ids son obligatorios', 400);
    }

    await getOwnProject(proyecto_id, adminId);

    // Se quitan los id repetidos
    const ids = [...new Set(usuario_ids)];

    const users = await User.findAll({
        where: { id: ids }
    });

    if (users.length !== ids.length) {
        throw crearError('Uno o más usuarios no existen', 404);
    }

    // Solo se pueden asignar usuarios que el administrador tiene a cargo
    if (users.some(user => user.administrador_id !== adminId)) {
        throw crearError('Solo puedes asignar usuarios que tú administras', 403);
    }

    // Verificar que ninguno esté ya asignado
    const alreadyAssigned = await UserProject.count({
        where: {
            proyecto_id,
            usuario_id: ids
        }
    });

    if (alreadyAssigned > 0) {
        throw crearError('Uno o más usuarios ya están asignados a este proyecto', 409);
    }

    await UserProject.bulkCreate(
        ids.map(usuario_id => ({ usuario_id, proyecto_id }))
    );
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

    // La base de datos elimina en cascada las asignaciones de usuarios del proyecto
    await project.destroy();
};

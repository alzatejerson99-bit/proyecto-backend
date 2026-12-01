// Deben coincidir con los id de las tablas roles y permisos
const ROLES = {
    ADMIN: 1,
    USER: 2
};

const PERMISOS = {
    CREAR: 1,
    VISUALIZAR: 2,
    ACTUALIZAR: 3,
    ELIMINAR: 4
};

module.exports = { ROLES, PERMISOS };

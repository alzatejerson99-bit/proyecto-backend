-- Script de la base de datos del proyecto (PostgreSQL)

CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE permisos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE roles_permisos (
    id SERIAL PRIMARY KEY,
    rol_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permiso_id INTEGER NOT NULL REFERENCES permisos(id) ON DELETE CASCADE,
    UNIQUE (rol_id, permiso_id)
);

CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol_id INTEGER NOT NULL REFERENCES roles(id),
    administrador_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE TABLE proyectos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    administrador_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE usuarios_proyectos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    proyecto_id INTEGER NOT NULL REFERENCES proyectos(id) ON DELETE CASCADE,
    UNIQUE (usuario_id, proyecto_id)
);


-- Datos iniciales

INSERT INTO roles (nombre) VALUES ('Administrador'), ('Usuario');

INSERT INTO permisos (nombre) VALUES ('Crear'), ('Visualizar'), ('Actualizar'), ('Eliminar');

-- El administrador tiene todos los permisos y el usuario solo puede visualizar
INSERT INTO roles_permisos (rol_id, permiso_id) VALUES
    (1, 1), (1, 2), (1, 3), (1, 4),
    (2, 2);

-- Administrador inicial para poder hacer login (contraseña: admin123)
INSERT INTO usuarios (nombre, email, password, rol_id) VALUES
    ('Administrador', 'admin@correo.com', '$2b$10$FIzgI3/mWPeXQGX4tGA39eJQmTRpz8Cgd3UMdZ8JIrgQXTu69OfS6', 1);

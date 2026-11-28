# Proyecto Backend - Gestión de usuarios y proyectos

Backend de la materia Programación Web (UTP). Es una API REST para administrar usuarios y proyectos, con inicio de sesión por JWT y permisos según el rol (administrador o usuario).

## Tecnologías

- Node.js y Express
- PostgreSQL con Sequelize
- JWT (jsonwebtoken) para la autenticación
- bcryptjs para guardar las contraseñas encriptadas
- helmet, cors y morgan

## Estructura

```
src/
├── config/        conexión a la base de datos y variables de entorno
├── controllers/   reciben la petición y envían la respuesta
├── services/      lógica del negocio y consultas a la base de datos
├── models/        modelos de Sequelize
├── routes/        rutas de la API
├── middlewares/   validación del token, roles y manejo de errores
└── utils/         constantes y funciones de apoyo
```

## Cómo ejecutarlo

1. Instalar las dependencias:
   ```
   npm install
   ```
2. Crear una base de datos en PostgreSQL y ejecutar el archivo `database.sql`. Ese script crea las tablas, los roles, los permisos y un administrador inicial (`admin@correo.com` / `admin123`).
3. Copiar el archivo `.env.example` con el nombre `.env` y poner los datos de la base de datos.
4. Iniciar el servidor:
   ```
   npm run dev
   ```

La API queda disponible en `http://localhost:3000/api/v1`.

## Endpoints

Todas las rutas, menos el login, necesitan el token en el header: `Authorization: Bearer <token>`.

### Autenticación

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/login` | Inicia sesión y devuelve el token |

### Usuarios (solo administrador)

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/users/create` | Crea un usuario a cargo del administrador |
| GET | `/users` | Lista los usuarios del administrador (se puede filtrar con `?email=`) |
| GET | `/users/rol/:id` | Lista los usuarios del administrador según el rol |
| PUT | `/users/update/:id` | Actualiza un usuario |
| DELETE | `/users/delete/:id` | Elimina un usuario |

### Proyectos

| Método | Ruta | Quién | Descripción |
|---|---|---|---|
| POST | `/projects/create` | Administrador | Crea un proyecto |
| GET | `/projects` | Todos | El administrador ve sus proyectos y el usuario ve en los que participa |
| GET | `/projects/:id` | Todos | Ver un proyecto (solo si lo administra o participa en él) |
| GET | `/projects/user/:userId` | Todos | Proyectos de un usuario (los propios o los de un usuario a cargo) |
| PUT | `/projects/update/:id` | Administrador | Actualiza un proyecto propio |
| DELETE | `/projects/delete/:id` | Administrador | Elimina un proyecto propio |
| POST | `/projects/assign` | Administrador | Asigna un usuario a un proyecto |
| DELETE | `/projects/remove-user` | Administrador | Quita un usuario de un proyecto |

## Seguridad y reglas

- Las contraseñas se guardan encriptadas y nunca se envían en las respuestas.
- Cada administrador solo puede ver y modificar sus propios usuarios y proyectos.
- El administrador de un proyecto o de un usuario nuevo se toma del token, no de los datos enviados.
- El login responde con el mismo mensaje si el correo o la contraseña son incorrectos.

## Respuestas HTTP

| Código | Cuándo se usa |
|---|---|
| 200 | La petición se realizó correctamente |
| 201 | Se creó un registro |
| 400 | Faltan datos o tienen un formato incorrecto |
| 401 | No se envió el token, el token no es válido o las credenciales son incorrectas |
| 403 | El usuario no tiene permiso para esa acción |
| 404 | El registro o la ruta no existe |
| 409 | El registro ya existe (por ejemplo, un email repetido) |
| 500 | Error interno del servidor |

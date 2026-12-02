# Proyecto Backend - Gestión de usuarios y proyectos

Backend de la materia Programación Web (UTP). Es una API REST para administrar usuarios y proyectos, con inicio de sesión por JWT y permisos según el rol (administrador o usuario).

## Tecnologías

- Node.js y Express
- PostgreSQL con Sequelize
- JWT (jsonwebtoken) para la autenticación
- bcryptjs para guardar las contraseñas encriptadas
- helmet, cors y morgan

## Estructura

El código está dentro de la carpeta `src`:

- `config`: conexión a la base de datos y variables de entorno.
- `controllers`: reciben la petición y envían la respuesta.
- `services`: lógica del proyecto y consultas a la base de datos.
- `models`: modelos de Sequelize y sus relaciones.
- `routes`: rutas de la API.
- `middlewares`: validación del token, roles, permisos y manejo de errores.
- `utils`: constantes y funciones de apoyo.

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

| Método | Ruta | Permiso | Descripción |
|---|---|---|---|
| POST | `/users/create` | Crear | Crea un usuario a cargo del administrador |
| GET | `/users` | Visualizar | Lista los usuarios del administrador (se puede filtrar con `?nombre=` y `?email=`) |
| GET | `/users/rol/:id` | Visualizar | Lista los usuarios del administrador según el rol |
| PUT | `/users/update/:id` | Actualizar | Actualiza un usuario |
| DELETE | `/users/delete/:id` | Eliminar | Elimina un usuario |

### Proyectos

| Método | Ruta | Permiso | Descripción |
|---|---|---|---|
| POST | `/projects/create` | Crear | Crea un proyecto |
| GET | `/projects` | Visualizar | El administrador ve sus proyectos y el usuario ve en los que participa (se puede filtrar con `?nombre=`). Cada proyecto trae su administrador y el total de usuarios |
| GET | `/projects/:id` | Visualizar | Ver un proyecto con su administrador y sus usuarios asignados (solo si lo administra o participa en él) |
| GET | `/projects/user/:userId` | Visualizar | Proyectos de un usuario (los propios o los de un usuario a cargo) |
| PUT | `/projects/update/:id` | Actualizar | Actualiza un proyecto propio |
| DELETE | `/projects/delete/:id` | Eliminar | Elimina un proyecto propio |
| POST | `/projects/assign` | Actualizar | Asigna uno o varios usuarios a un proyecto propio. Recibe `{ proyecto_id, usuario_ids: [] }` |
| DELETE | `/projects/remove-user` | Actualizar | Quita un usuario de un proyecto propio. Recibe `{ proyecto_id, usuario_id }` |

## Roles y permisos

Los permisos de cada rol están en la tabla `roles_permisos` y se guardan en el token al iniciar sesión. El administrador tiene todos los permisos (crear, visualizar, actualizar y eliminar) y el usuario solo puede visualizar. Si se cambian los permisos en la base de datos, se aplican cuando el usuario vuelve a iniciar sesión. La gestión de usuarios solo la puede hacer el administrador.

## Seguridad y reglas

- Las contraseñas se guardan encriptadas y nunca se envían en las respuestas.
- Cada administrador solo puede ver y modificar sus propios usuarios y proyectos.
- El administrador de un proyecto o de un usuario nuevo se toma del token, no de los datos enviados.
- El login responde con el mismo mensaje si el correo o la contraseña son incorrectos.
- Al eliminar un proyecto o un usuario, la base de datos borra en cascada sus asignaciones en `usuarios_proyectos`.

## Respuestas HTTP

La API responde 200 cuando todo sale bien y 201 cuando se crea un registro. Si faltan datos o tienen un formato incorrecto responde 400, si no hay token o las credenciales son incorrectas responde 401, si el usuario no tiene permiso responde 403, si algo no existe responde 404 y si el registro ya existe (por ejemplo un email repetido) responde 409.

Todas las respuestas traen un `message`. Las consultas además traen los datos en una propiedad con su nombre, por ejemplo `{ message, users }` o `{ message, projects }`.

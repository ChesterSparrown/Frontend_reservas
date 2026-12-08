# District Sport

Sistema de Reservas de Canchas Deportivas

# Descripción del proyecto

District Sport es un sistema web desarrollado para facilitar la administración y reserva de canchas deportivas. Permite gestionar la información de las canchas y controlar las reservas realizadas por los usuarios desde una plataforma sencilla e intuitiva.

El proyecto busca mejorar la organización de las reservas, reducir los procesos manuales y facilitar el control de la disponibilidad de los espacios deportivos.

# Objetivo general

Desarrollar un sistema web que permita administrar canchas deportivas y gestionar sus reservas de manera organizada y eficiente.

# Tecnologías utilizadas

- Frontend: React
- Backend: Node.js y Express
- Base de datos: PostgreSQL
- Gestor de base de datos: pgAdmin
- Control de versiones: Git y GitHub
- Editor de código: Visual Studio Code

# Funcionalidades principales

- Inicio de sesión.
- Visualización de las canchas deportivas.
- Administración de diferentes tipos de canchas.
- Registro y consulta de reservas.
- Cancelación de reservas.
- Reactivación de reservas.
- Control del estado de las reservas.

# Estructura del proyecto

District-Sport/
│
├── Frontend_reservas/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   └── ...
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── ...
│   ├── index.js
│   └── package.json
│
└── README.md

Nota: La estructura puede variar según la organización final de las carpetas del repositorio.

# Instalación y ejecución

1. Clonar el repositorio

git clone URL_DEL_REPOSITORIO

2. Instalar las dependencias del frontend

Ingresar a la carpeta del frontend:

cd Frontend_reservas
npm install

Ejecutar:

npm run dev

3. Instalar las dependencias del backend

Ingresar a la carpeta del backend:

cd backend
npm install

Ejecutar el servidor según el script configurado en "package.json".

4. Configuración de la base de datos

- Crear la base de datos en PostgreSQL.
- Ejecutar los scripts SQL del proyecto.

CREATE TABLE usuarios (
    id 			SERIAL 			PRIMARY KEY,
    usuario 	VARCHAR(50) 	UNIQUE NOT NULL,
    correo 		VARCHAR(100) 	UNIQUE NOT NULL,
    contrasena 	VARCHAR(255) 	NOT NULL,
    rol 		VARCHAR(20) 	DEFAULT 'admin'
);

CREATE TABLE reservas_canchas (
    id 			SERIAL 			PRIMARY KEY,
    cancha 		VARCHAR(100) 	NOT NULL,
    cliente 	VARCHAR(100) 	NOT NULL,
    deporte 	VARCHAR(50) 	NOT NULL,
    fecha 		DATE 			NOT NULL,
    hora_inicio TIME 			NOT NULL,
    hora_fin 	TIME 			NOT NULL,
    estado 		VARCHAR(20) 	DEFAULT 'Activa',
    created_at 	TIMESTAMP 		DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS canchas (
    id 			SERIAL 			PRIMARY KEY,
    nombre 		VARCHAR(100) 	NOT NULL,
    tipo 		VARCHAR(50) 	NOT NULL,
    estado 		VARCHAR(30) 	DEFAULT 'Disponible',
    hora_inicio TIME,
    hora_fin 	TIME,
    imagen_url 	TEXT
);

- Configurar las credenciales de conexión en el archivo ".env".
- No publicar contraseñas ni información privada en GitHub.

# Equipo de desarrollo

Proyecto desarrollado de manera grupal con la participación de cinco integrantes.

# Estado del proyecto

En desarrollo.

# Licencia

Proyecto académico desarrollado con fines educativos.
# Distrito Sport – Reservas de Canchas

Aplicación web para administrar canchas deportivas y reservar turnos en ellas.

- **Canchas:** crear, editar y eliminar canchas, con foto, tipo de deporte y horario de apertura y cierre.
- **Reservas:** agendar turnos para una cancha, evitando cruces de horario, y cancelarlos o reactivarlos.

El proyecto tiene **dos partes** que deben estar encendidas al mismo tiempo:

| Parte | Carpeta | Tecnología | Dirección |
|---|---|---|---|
| Backend (servidor) | `backend` | Node.js + Express | http://localhost:3000 |
| Frontend (la página) | `Frontend_reservas` | React + Vite | http://localhost:5173 |

Los datos se guardan en una base de datos **PostgreSQL**.

> Si tus carpetas tienen otro nombre (por ejemplo `backend_reservas`), usa ese nombre donde diga `backend`.

---

## 1. Programas que debes instalar (una sola vez)

1. **Node.js** (versión LTS): https://nodejs.org
   Para comprobar que quedó instalado, abre una terminal y escribe `node -v`. Debe mostrar un número de versión.
2. **PostgreSQL** (incluye **pgAdmin**): https://www.postgresql.org/download/
   Durante la instalación te pedirá una **contraseña** para el usuario `postgres`. **Anótala**, la necesitarás después.
3. **Git** (opcional, solo si vas a descargar el proyecto con `git clone`): https://git-scm.com
4. Un editor como **Visual Studio Code** (opcional pero recomendado): https://code.visualstudio.com

---

## 2. Descargar el proyecto

**Opción A (con Git):**

```bash
git clone URL_DEL_REPOSITORIO
```

**Opción B (sin Git):** en la página del repositorio en GitHub pulsa el botón verde **Code → Download ZIP** y descomprime el archivo.

Debes tener las carpetas `backend` y `Frontend_reservas`.

---

## 3. Crear la base de datos

1. Abre **pgAdmin** e inicia sesión con la contraseña de PostgreSQL.
2. En el panel izquierdo: clic derecho en **Databases → Create → Database…**
3. Ponle un nombre, por ejemplo `distrito_sport`, y pulsa **Save**.
4. Haz clic en la base recién creada, abre **Tools → Query Tool**.
5. Copia, pega y ejecuta (botón ▶) este script completo:

```sql
-- Tabla de canchas
CREATE TABLE canchas (
    id          SERIAL PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    tipo        VARCHAR(50)  NOT NULL,
    estado      VARCHAR(30)  NOT NULL DEFAULT 'disponible',
    imagen_url  VARCHAR(255),
    hora_inicio TIME         NOT NULL DEFAULT '08:00',
    hora_fin    TIME         NOT NULL DEFAULT '22:00'
);

-- Tabla de reservas
CREATE TABLE reservas_canchas (
    id          SERIAL PRIMARY KEY,
    cancha      VARCHAR(100) NOT NULL,
    cliente     VARCHAR(100) NOT NULL,
    deporte     VARCHAR(50)  NOT NULL,
    fecha       DATE         NOT NULL,
    hora_inicio TIME         NOT NULL,
    hora_fin    TIME         NOT NULL,
    estado      VARCHAR(20)  NOT NULL DEFAULT 'Activa'
                CHECK (estado IN ('Activa', 'Cancelada')),
    CHECK (hora_fin > hora_inicio)
);
```

Si ves el mensaje *"Query returned successfully"*, las tablas quedaron creadas.

---

## 4. Configurar y encender el backend

Abre una terminal dentro de la carpeta `backend`.
(En Visual Studio Code: menú **Terminal → Nueva terminal**, y luego `cd backend`.)

### 4.1 Instalar las dependencias

```bash
npm install
```

### 4.2 Crear el archivo `.env`

El archivo `.env` guarda la conexión a tu base de datos. **Es privado y no se sube a GitHub**, por eso debes crearlo tú:

1. En la carpeta `backend` hay un archivo llamado `.env.example`.
2. Haz una copia y llámala exactamente `.env` (con el punto delante y sin nada más).
3. Ábrelo y completa los valores con tus datos. Por ejemplo:

```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=la_contraseña_que_pusiste_al_instalar_PostgreSQL
DB_NAME=distrito_sport
```

> Usa **los mismos nombres de variable que tiene tu `.env.example`**. Si el `.env.example` usa otros nombres, respétalos.
> No pongas espacios alrededor del `=` ni comillas.

### 4.3 Carpeta de imágenes

Las fotos de las canchas se guardan en la carpeta `backend/uploads`. Si no existe, créala vacía.

### 4.4 Encender el servidor

```bash
npm run dev
```

Debe aparecer algo como:

```
Servidor corriendo en http://localhost:3000
```

**Deja esta terminal abierta.** Si la cierras, el servidor se apaga.

### 4.5 Comprobar que funciona

Abre en tu navegador:

- http://localhost:3000/api/canchas
- http://localhost:3000/api/reservas

Cada una debe mostrar `[]` (lista vacía). Eso es correcto, todavía no hay datos.

---

## 5. Encender el frontend (la página)

Abre **otra terminal nueva** (la del backend debe seguir abierta) dentro de la carpeta `Frontend_reservas`:

```bash
cd Frontend_reservas
npm install
npm run dev
```

La terminal mostrará una dirección parecida a:

```
Local: http://localhost:5173/
```

Ábrela en tu navegador. Ya puedes usar la página.

---

## 6. Cómo usar la aplicación

1. **Registra una cancha** en la pantalla *Canchas*: nombre, tipo de deporte, hora de apertura y de cierre, y una foto opcional.
2. Ve a *Reservas*, elige la cancha, escribe el nombre del cliente, la fecha y el horario.
3. El sistema avisa si la hora está fuera del horario de la cancha o si ya existe una reserva en ese horario.
4. Desde cada tarjeta puedes **cancelar** una reserva o **reactivarla**.

---

## 7. Resumen rápido (cada vez que quieras usarlo)

1. Asegúrate de que PostgreSQL esté encendido.
2. Terminal 1: `cd backend` → `npm run dev`
3. Terminal 2: `cd Frontend_reservas` → `npm run dev`
4. Abre http://localhost:5173

---

## 8. Problemas comunes

| Lo que ves | Qué significa | Qué hacer |
|---|---|---|
| `SASL: client password must be a string` | El servidor no leyó la contraseña de la base de datos. | Revisa que el archivo se llame `.env` (no `.env.txt`), que esté dentro de `backend` y que tenga `DB_PASSWORD=...`. Al encender debe decir `injected env (N)` con N mayor que 0. Si dice `(0)`, no está leyendo el archivo. |
| `password authentication failed` | La contraseña del `.env` no es la de PostgreSQL. | Corrige `DB_PASSWORD`. |
| `no existe la relación «canchas»` o `«reservas_canchas»` | Falta crear las tablas. | Ejecuta el script SQL del paso 3, **en la base de datos que indica `DB_NAME`**. |
| `no existe la columna «hora_inicio»` (u otra) | La tabla se creó con una versión antigua. | Borra la tabla y créala otra vez con el script del paso 3, o agrega la columna con `ALTER TABLE`. |
| `database "..." does not exist` | El nombre de `DB_NAME` no coincide con el de pgAdmin. | Escribe el mismo nombre en ambos lados. |
| Error 500 al abrir la página | El servidor falló al consultar la base de datos. | Mira la terminal del backend; ahí aparece el motivo. También puedes abrir http://localhost:3000/api/canchas y leer el campo `error`. |
| *"No se pudo conectar con el servidor"* | El backend está apagado o falló. | Enciende el backend (paso 4.4) y recarga la página. |
| `EADDRINUSE: address already in use :::3000` | El puerto 3000 ya está ocupado. | Cierra la otra terminal del backend o cambia `PORT` en el `.env`. |
| `'npm' no se reconoce como un comando` | Node.js no está instalado. | Instálalo (paso 1) y reinicia la terminal. |
| La página carga pero no se ven las fotos | Falta la carpeta de imágenes o el backend está apagado. | Crea `backend/uploads` y confirma que el backend esté encendido. |
| Agregué datos en pgAdmin y no aparecen | La página no se actualizó. | Recarga con F5 o pulsa el botón de actualizar. |

---

## 9. Estructura del proyecto

```
backend/
├── src/
│   ├── config/db.js              # Conexión a PostgreSQL
│   ├── controllers/              # Lógica de canchas y reservas
│   ├── routes/                   # Rutas de la API
│   └── index.js                  # Punto de entrada del servidor
├── uploads/                      # Fotos de las canchas
├── .env.example                  # Modelo del archivo de configuración
└── package.json

Frontend_reservas/
├── src/
│   ├── components/Navbar.jsx     # Barra de navegación
│   ├── pages/
│   │   ├── Canchas.jsx           # Gestión de canchas
│   │   ├── Reservas.jsx          # Gestión de reservas
│   │   └── Login.jsx             # Inicio de sesión
│   ├── App.jsx                   # Rutas de la aplicación
│   └── main.jsx
└── package.json
```

## 10. Servicios de la API

| Método | Ruta | Para qué sirve |
|---|---|---|
| GET | `/api/canchas` | Listar canchas |
| POST | `/api/canchas` | Crear cancha (con imagen) |
| PUT | `/api/canchas/:id` | Editar cancha |
| DELETE | `/api/canchas/:id` | Eliminar cancha |
| GET | `/api/reservas` | Listar reservas |
| POST | `/api/reservas` | Crear reserva |
| PATCH | `/api/reservas/:id/cancelar` | Cancelar reserva |
| PATCH | `/api/reservas/:id` | Cambiar el estado de una reserva |

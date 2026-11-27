# Food Store — Sistema de Pedidos de Comida
### UTN · Tecnicatura Universitaria en Programación a Distancia · Programación IV (Trabajo Práctico Integrador)

Aplicación web Full Stack para un negocio de comidas construida con **FastAPI + SQLModel + PostgreSQL** (backend con arquitectura en capas, Unit of Work, Repository y JWT en cookie `HttpOnly`) y **React 19 + TypeScript (Strict) + Vite + Tailwind CSS 4 + TanStack Query/Form/Table + Zustand 5** (frontend con arquitectura por features y rutas protegidas por rol).

---

## 🔗 Enlaces de Entrega (`CE-01` y `CE-07`)

- **Repositorio público de GitHub:** `https://github.com/Astrid97/food-store-fullstack`
- **Video de demostración (10 a 15 min):** `https://drive.google.com/file/d/1gkL7BHEhXRdjT-uW0OSydA_SJruZ4I93/view?usp=sharing`

---

## 📋 Requisitos Previos

- **Python** `3.11` a `3.13` *(SQLModel 0.0.24 no es compatible con Python 3.14)*
- **PostgreSQL** `15` o superior *(opcionalmente se puede usar SQLite en desarrollo cambiando `DATABASE_URL`)*
- **Node.js** `20.19` o superior
- **pnpm** `9` o superior

---

## 🏛️ Estructura del Proyecto

```text
TP_FastAPI/
├── foodstore-backend/                # API RESTful (FastAPI + SQLModel + PostgreSQL)
│   ├── app/
│   │   ├── core/                     # config, database, security, deps, unit_of_work, repository, exceptions
│   │   ├── db/
│   │   │   └── seed.py               # Seed idempotente (admin, cliente, 4 categorías, 10 productos)
│   │   ├── modules/
│   │   │   ├── auth/                 # Registro, login (cookie HttpOnly), logout y /me
│   │   │   ├── usuarios/             # Modelo Usuario + administración de cuentas (admin)
│   │   │   ├── categorias/           # CRUD de categorías con baja lógica (activo)
│   │   │   ├── productos/            # CRUD paginado con búsqueda/filtros, stock y disponibilidad
│   │   │   ├── pedidos/              # Creación transaccional (RN-01..RN-06), estados, cancelación y resumen
│   │   │   └── health/               # Health check
│   │   └── main.py                   # App FastAPI, CORS con credenciales y registro de routers (/api/v1)
│   ├── .env.example
│   └── requirements.txt              # Todas las dependencias con versiones fijadas
├── foodstore-frontend/               # SPA (React 19 + TypeScript Strict + Vite + Tailwind CSS 4)
│   ├── public/img/productos/         # Imágenes locales del catálogo
│   ├── src/
│   │   ├── features/
│   │   │   ├── auth/                 # LoginPage, RegisterPage, AdminUsersPage, authStore (persist + partialize)
│   │   │   ├── categories/           # CategoriasPage (ABM admin) y useCategories
│   │   │   ├── products/             # CatalogoPage (público paginado), ProductsPage (ABM + stock) y useProducts
│   │   │   └── orders/               # CarritoPage, CheckoutPage, MisPedidosPage, AdminPedidosPage, AdminResumenPage
│   │   ├── routes/                   # AppRouter y ProtectedRoute (con <Outlet />)
│   │   ├── shared/                   # api (Axios + interceptores 401/400/403), ui, Navbar, AdminLayout, Toast
│   │   └── store/                    # cartStore (persist), themeStore (persist), notificationStore
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## ⚙️ Variables de Entorno

### Backend (`foodstore-backend/.env`)
Copiar `foodstore-backend/.env.example` a `foodstore-backend/.env` y completar:

| Variable | Descripción | Ejemplo |
|---|---|---|
| `DATABASE_URL` | URL de conexión a PostgreSQL o SQLite *(tiene prioridad sobre `POSTGRES_*`)* | `postgresql://postgres:tu_password@localhost:5432/foodstore_db` *(o `sqlite:///./foodstore.db`)* |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` / `POSTGRES_HOST` / `POSTGRES_PORT` | Alternativa por separado a `DATABASE_URL` | `postgres` / `tu_password` / `foodstore_db` / `localhost` / `5432` |
| `SECRET_KEY` | Clave secreta para firmar JWT (mínimo 32 caracteres) | `cambiar-esta-clave-de-al-menos-32-caracteres` |
| `ALGORITHM` | Algoritmo de firma JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Expiración del token y de la cookie `HttpOnly` (minutos) | `30` |
| `FRONTEND_ORIGIN` | Origen permitido en CORS | `http://localhost:5173` |
| `COOKIE_SECURE` | `False` en HTTP local, `True` en producción HTTPS | `False` |

### Frontend (`foodstore-frontend/.env`)
Copiar `foodstore-frontend/.env.example` a `foodstore-frontend/.env`:

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API del backend | `http://localhost:8000/api/v1` |

---

## 🚀 Instalación y Ejecución

### 1. Backend (FastAPI + SQLModel)

1. Crear y activar el entorno virtual e instalar las dependencias:

**Windows (PowerShell):**
```powershell
cd foodstore-backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

**Linux / macOS (Bash):**
```bash
cd foodstore-backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

2. **Crear y configurar el archivo `.env` (obligatorio antes de ejecutar el seed):**
   Copiar (o renombrar) `foodstore-backend/.env.example` a `foodstore-backend/.env` y **reemplazar los valores de ejemplo con tus credenciales reales** (`POSTGRES_PASSWORD` o `DATABASE_URL` y una `SECRET_KEY` de al menos 32 caracteres):

```bash
# Windows (PowerShell) o Linux / macOS:
cp .env.example .env
```

3. Poblar la base de datos y levantar el servidor:

```bash
# Poblar datos iniciales (idempotente: usuarios, 4 categorías y 10 productos con stock)
python -m app.db.seed

# Levantar el servidor
uvicorn app.main:app --reload
```

- **API REST:** `http://localhost:8000/api/v1`
- **Documentación Swagger:** `http://localhost:8000/docs`
- **Documentación ReDoc:** `http://localhost:8000/redoc`

### 2. Frontend (React + TypeScript + Vite)

En otra terminal:

1. **Crear el archivo `.env`:** copiar `foodstore-frontend/.env.example` a `foodstore-frontend/.env` (verificando que `VITE_API_URL` apunte a `http://localhost:8000/api/v1`).
2. Instalar dependencias, compilar y levantar el servidor de desarrollo:

```bash
cd foodstore-frontend

cp .env.example .env
pnpm install
pnpm build
pnpm dev
```

- **Aplicación Web:** `http://localhost:5173`

---

## 👤 Credenciales iniciales del Seed (`python -m app.db.seed`)

| Rol | Usuario (`username`) | Contraseña | Email |
|---|---|---|---|
| **Administrador (`admin`)** | `admin` | `Admin1234!` | `admin@foodstore.com` |
| **Cliente (`user`)** | `cliente` | `Cliente1234!` | `cliente@foodstore.com` |

---

## ✅ Funcionalidades y Reglas de Negocio Implementadas

- **Modelo de dominio (5 entidades UML):** `Usuario`, `Categoria`, `Producto`, `Pedido` y `DetallePedido`, con relaciones 1:N, baja lógica booleana (`disabled` / `activo`) y copia inmutable de `nombre_producto` y `precio_unitario` en cada línea de pedido.
- **Arquitectura en capas con Unit of Work:** `Router -> Service -> UnitOfWork -> Repository -> Model`. El `commit()` / `rollback()` / `close()` ocurre exclusivamente en `BaseUnitOfWork.__exit__`.
- **Autenticación y roles:** registro público (`409` duplicado), login OAuth2 con JWT en cookie `HttpOnly` `access_token` (`401` credenciales incorrectas, `400` cuenta desactivada), `logout`, `/auth/me` y gestión de usuarios solo para `admin` (impidiendo auto-desactivación con `400`).
- **Catálogo:** lecturas públicas paginadas (`skip`, `limit`, `search`, `categoria_id`, `disponible`), escrituras y ajuste de stock (`PATCH /productos/{id}/stock`) solo para `admin`, baja lógica `204`.
- **Pedidos (`RN-01` a `RN-06`):**
  - Creación transaccional desde el carrito con validación y descuento de stock en la misma transacción.
  - Máquina de 4 estados (`PENDIENTE` -> `EN_PREPARACION` -> `ENTREGADO`, o `CANCELADO` desde estados no terminales).
  - Restitución automática de stock en la misma transacción al cancelar (tanto por cliente en `PENDIENTE` como por `admin`).
  - Permisos por dueño y rol (`403` ante pedido ajeno) y resumen de indicadores (`GET /api/v1/pedidos/resumen`).
- **Frontend:** catálogo público paginado en servidor con búsqueda y filtro por categoría, carrito persistido (`cartStore`), checkout con TanStack Form, `Mis pedidos` con cancelación en `PENDIENTE`, y panel de administración completo (`/admin/resumen`, `/admin/pedidos`, `/admin/productos`, `/admin/categorias`, `/admin/usuarios`).

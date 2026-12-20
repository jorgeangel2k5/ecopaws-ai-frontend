# 🐾 EcoPaws AI – Frontend

Aplicación web de **EcoPaws AI**, una plataforma orientada a facilitar la adopción responsable y el vínculo entre refugios de animales y personas interesadas en adoptar.

El frontend ofrece una interfaz intuitiva para explorar mascotas, gestionar solicitudes y acceder a las funcionalidades de la plataforma según el rol del usuario.

## ✨ Funcionalidades

- Registro e inicio de sesión de usuarios.
- Navegación por las distintas secciones de la plataforma.
- Visualización del catálogo de mascotas.
- Consulta de información y detalles de cada mascota.
- Envío y seguimiento de solicitudes de adopción o tránsito.
- Panel de administración para la gestión de mascotas y solicitudes.
- Comunicación con el backend mediante una API REST.
- Gestión del estado de autenticación y acceso según el rol del usuario.

## 🛠️ Tecnologías utilizadas

- **React 19:** construcción de interfaces.
- **TypeScript:** tipado estático.
- **Vite:** entorno de desarrollo y herramienta de compilación.
- **Tailwind CSS 4:** estilos y diseño responsive.
- **React Router:** navegación entre páginas.
- **pnpm:** gestor de paquetes.

## 📁 Estructura del proyecto

```text
src/
├── assets/       # Recursos estáticos
├── components/   # Componentes reutilizables
├── context/      # Contextos globales, como autenticación
├── pages/        # Páginas de la aplicación
├── routes/       # Configuración de rutas
├── service/      # Servicios y comunicación con la API
├── types/        # Interfaces y tipos de TypeScript
├── App.tsx       # Componente principal
└── main.tsx      # Punto de entrada
```

## 🚀 Instalación y ejecución

### Requisitos previos

- Node.js
- pnpm
- Backend de EcoPaws AI en funcionamiento.

### 1. Clonar el repositorio

```bash
git clone https://github.com/jorgeangel2k5/ecopaws-ai-frontend.git
```

### 2. Ingresar a la carpeta

```bash
cd ecopaws-ai-frontend
```

### 3. Instalar dependencias

```bash
pnpm install
```

### 4. Configurar variables de entorno

Crear un archivo `.env` en la raíz del proyecto:

```env
VITE_API_URL=http://localhost:4000/api
```

Esta variable indica la URL base del backend al que se conecta el frontend.

### 5. Ejecutar el proyecto

```bash
pnpm dev
```

La aplicación estará disponible en:

```text
http://localhost:5173
```

## 🏗️ Compilación

Para generar la versión de producción:

```bash
pnpm build
```

Para ejecutar una vista previa de la compilación:

```bash
pnpm preview
```

## 🔗 Backend

Este frontend trabaja junto con el repositorio:

[EcoPaws AI – Backend](https://github.com/lautarolunaa00/ecopaws-ai-backend)

## 👥 Proyecto

EcoPaws AI es un proyecto colaborativo desarrollado como parte de una formación Full Stack.

# TCC Enterprise Hub - Frontend

Frontend desarrollado con Angular 17+ para el sistema de gestión empresarial TCC Enterprise Hub.

## 🚀 Características

- **Angular 17+** con arquitectura modular
- **NgRx** para gestión de estado
- **Angular Material** para componentes UI
- **Arquitectura de micro-frontends** modular
- **Diseño responsive** para desktop, tablet y móvil
- **Interceptores** para autenticación y manejo de errores
- **Guards** para protección de rutas

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── core/              # Servicios core, guards, interceptores
│   ├── shared/            # Componentes y modelos compartidos
│   ├── layout/            # Componentes de layout (header, sidebar, footer)
│   ├── store/             # NgRx store (actions, reducers, effects)
│   └── micro-frontends/   # Micro-frontends independientes
│       ├── auth-mf/       # Módulo de autenticación
│       ├── project-mf/    # Módulo de proyectos
│       └── analytics-mf/  # Módulo de analíticas
├── environments/          # Configuraciones de ambiente
└── assets/               # Recursos estáticos
```

## 🛠️ Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Iniciar servidor de desarrollo:
```bash
npm start
```

3. Abrir en el navegador:
```
http://localhost:4200
```

## 🏗️ Arquitectura

### Módulos Core
- **CoreModule**: Servicios singleton, guards, interceptores
- **SharedModule**: Componentes y módulos compartidos
- **LayoutModule**: Layout principal de la aplicación

### Micro-Frontends
Cada micro-frontend es un módulo independiente que puede ser deployado por separado:

- **Auth MF**: Autenticación y registro de usuarios
- **Project MF**: Gestión de proyectos y tareas
- **Analytics MF**: Dashboard y métricas

### Estado Global (NgRx)
- **Auth State**: Estado de autenticación del usuario
- **Project State**: Estado de proyectos y tareas

## 🔧 Configuración

Las configuraciones de ambiente están en `src/environments/`:

- `environment.ts`: Desarrollo
- `environment.prod.ts`: Producción

Ajusta las URLs de los servicios según tu entorno.

## 📦 Build

```bash
# Desarrollo
npm run build

# Producción
npm run build --configuration production
```

## 🧪 Testing

```bash
npm test
```

## 📝 Notas

- El proyecto utiliza lazy loading para optimizar el rendimiento
- Los interceptores manejan automáticamente la autenticación JWT
- El diseño es completamente responsive usando Angular Material


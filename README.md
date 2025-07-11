# 🎯 Sistema de Gestión de Indicadores

## 📋 Descripción del Proyecto

Sistema web para la gestión integral de indicadores empresariales, usuarios y áreas organizacionales. Permite el registro, seguimiento y análisis de métricas clave para la toma de decisiones estratégicas.

### 🎯 Objetivos Principales

- **Gestión de Usuarios**: Registro, activación y administración de usuarios del sistema
- **Gestión de Áreas**: Creación y administración de áreas organizacionales
- **Gestión de Indicadores**: Definición y seguimiento de indicadores clave
- **Registro de Datos**: Captura y almacenamiento de registros de indicadores
- **Dashboard**: Visualización de métricas y reportes en tiempo real
- **Sistema de Autenticación**: Control de acceso seguro con roles y permisos

## 🏗️ Arquitectura del Sistema

### Frontend (Angular 19)
```
indicator-front/
├── src/
│   ├── app/
│   │   ├── core/           # Servicios, modelos, guards
│   │   ├── business/       # Componentes de negocio
│   │   ├── modules/        # Módulos funcionales
│   │   └── shared/         # Componentes compartidos
│   ├── assets/             # Recursos estáticos
│   └── environments/       # Configuraciones por entorno
```

### Backend (API REST)
- **URL Base**: `http://localhost:5125`
- **Arquitectura**: API REST con autenticación JWT
- **Endpoints Principales**:
  - `/auth` - Autenticación y autorización
  - `/users` - Gestión de usuarios
  - `/areas` - Gestión de áreas
  - `/indicators` - Gestión de indicadores
  - `/indicator-records` - Registros de indicadores
  - `/roles` - Gestión de roles

## 🛠️ Tecnologías Utilizadas

### Frontend
- **Framework**: Angular 19.1.0
- **Lenguaje**: TypeScript 5.7.2
- **UI Framework**: Bootstrap 5.3.6
- **Componentes**: ng-bootstrap 18.0.0
- **Gráficos**: Chart.js 4.4.9
- **PDF**: jsPDF 3.0.1
- **Paginación**: ngx-pagination 6.0.3
- **Iconos**: Bootstrap Icons 1.13.1

### Backend
- **Framework**: .NET Core (inferido por puerto 5125)
- **Autenticación**: JWT Bearer Token
- **Base de Datos**: SQL Server (inferido por arquitectura .NET)

### Herramientas de Desarrollo
- **CLI**: Angular CLI 19.1.6
- **Testing**: Jasmine + Karma
- **Package Manager**: npm
- **Version Control**: Git

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js 18+ 
- npm 9+
- Angular CLI 19+
- .NET Core 8+ (para backend)

### Instalación del Frontend

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd tesis-indicators-front/indicator-front
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
# Editar src/environments/environment.ts
export const environment = {
  production: false,
  indicatorApiUrl: 'http://localhost:5125'  # URL del backend
};
```

4. **Ejecutar en modo desarrollo**
```bash
npm start
# o
ng serve
```

5. **Abrir en navegador**
```
http://localhost:4200
```

### Configuración del Backend

1. **Asegurar que el backend esté ejecutándose en el puerto 5125**
2. **Verificar que la API esté disponible en**: `http://localhost:5125`

## 📦 Scripts Disponibles

```bash
# Desarrollo
npm start          # Inicia servidor de desarrollo
npm run watch      # Build en modo watch

# Build
npm run build      # Build para producción

# Testing
npm test           # Ejecuta tests unitarios
```

## 🏛️ Estructura del Proyecto

### Core (Núcleo)
```
core/
├── guards/           # Guards de autenticación
├── models/           # DTOs y modelos de datos
├── services/         # Servicios de comunicación con API
└── interceptors/     # Interceptores HTTP
```

### Business (Negocio)
```
business/
├── areas/            # Gestión de áreas
├── dashboard/        # Dashboard principal
├── indicadores/      # Gestión de indicadores
├── registros/        # Registro de usuarios
├── registrosIndicadores/ # Registros de indicadores
└── usuarios/         # Gestión de usuarios
```

### Modules (Módulos)
```
modules/
└── auth/            # Autenticación y autorización
```

### Shared (Compartido)
```
shared/
└── components/      # Componentes reutilizables
    ├── header/      # Header de la aplicación
    ├── layout/      # Layout principal
    └── sidebar/     # Barra lateral
```

## 🔐 Autenticación y Autorización

### Flujo de Autenticación
1. **Login**: Usuario ingresa credenciales
2. **Validación**: Backend valida y retorna JWT token
3. **Almacenamiento**: Token se guarda en localStorage
4. **Interceptores**: Token se incluye automáticamente en requests
5. **Guards**: Protegen rutas que requieren autenticación

### Roles y Permisos
- **Admin**: Acceso completo al sistema
- **Usuario**: Acceso limitado según área asignada
- **Gestor**: Gestión de indicadores y registros

## 📊 Funcionalidades Principales

### 👥 Gestión de Usuarios
- ✅ Registro de nuevos usuarios
- ✅ Activación de cuentas
- ✅ Asignación de roles y áreas
- ✅ Actualización de perfiles
- ✅ Listado con paginación

### 🏢 Gestión de Áreas
- ✅ Creación de áreas organizacionales
- ✅ Asignación de usuarios a áreas
- ✅ Actualización de información
- ✅ Listado con paginación

### 📈 Gestión de Indicadores
- ✅ Definición de indicadores
- ✅ Asignación a áreas
- ✅ Actualización de métricas
- ✅ Seguimiento histórico

### 📝 Registros de Indicadores
- ✅ Captura de datos de indicadores
- ✅ Historial de registros
- ✅ Exportación a PDF
- ✅ Filtros y búsquedas

### 📊 Dashboard
- ✅ Visualización de métricas clave
- ✅ Gráficos interactivos
- ✅ Reportes en tiempo real
- ✅ Exportación de datos

## 🔧 Configuración de Entornos

### Desarrollo
```typescript
// environment.ts
export const environment = {
  production: false,
  indicatorApiUrl: 'http://localhost:5125'
};
```

### Producción
```typescript
// environment.prod.ts
export const environment = {
  production: true,
  indicatorApiUrl: 'https://api.tudominio.com'
};
```

## 🧪 Testing

### Tests Unitarios
```bash
npm test
```

### Tests E2E
```bash
ng e2e
```

## 📦 Despliegue

### Build de Producción
```bash
npm run build
```

### Despliegue en Servidor Web
1. Copiar archivos de `dist/indicator-front/` al servidor web
2. Configurar servidor para servir Angular (SPA)
3. Configurar variables de entorno para producción

### Docker (Recomendado)
```dockerfile
# Dockerfile
FROM nginx:alpine
COPY dist/indicator-front /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
```

## 🐛 Troubleshooting

### Problemas Comunes

**Error de CORS**
- Verificar que el backend permita requests desde `localhost:4200`
- Configurar CORS en el backend

**Error de Autenticación**
- Verificar que el token JWT sea válido
- Revisar configuración de expiración de tokens

**Error de API**
- Verificar que el backend esté ejecutándose en puerto 5125
- Revisar logs del backend

## 📝 Tareas Pendientes

- [ ] Implementar validación de expiración de tokens
- [ ] Encriptar IDs para mayor seguridad
- [ ] Implementar subida de fotos de perfil
- [ ] Completar funcionalidades del dashboard
- [ ] Implementar notificaciones en tiempo real
- [ ] Agregar tests unitarios y e2e
- [ ] Optimizar performance del bundle
- [ ] Implementar PWA capabilities

## 🤝 Contribución

1. Fork el proyecto
2. Crear una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abrir un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 📞 Contacto

- **Desarrollador**: [Tu Nombre]
- **Email**: [tu.email@ejemplo.com]
- **Proyecto**: [URL del repositorio]

---

**Versión**: 1.0.0  
**Última actualización**: Diciembre 2024 
 
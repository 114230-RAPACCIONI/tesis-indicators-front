# API Endpoints - Sistema de Indicadores Hospitalarios

## Base URL
```
http://localhost:5000
https://localhost:5001
```

## Autenticación
La mayoría de endpoints requieren autenticación JWT. Incluye el token en el header:
```
Authorization: Bearer <token>
```

---

## 🔐 AccessController - Autenticación

### POST /auth/register
**Descripción:** Registrar un nuevo usuario
**Body:** `RegisterDto`
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "firstName": "string",
  "lastName": "string",
  "documentNumber": "string",
  "documentType": "string",
  "gender": "string",
  "shift": "string",
  "roleId": 1,
  "areaIds": [1, 2]
}
```

### POST /auth/login
**Descripción:** Iniciar sesión
**Body:** `LoginDto`
```json
{
  "email": "string",
  "password": "string"
}
```

### POST /auth/forgot-password
**Descripción:** Solicitar restablecimiento de contraseña
**Body:** `ForgotPasswordDto`
```json
{
  "email": "string"
}
```

### PUT /auth/change-password
**Descripción:** Cambiar contraseña
**Body:** `ChangePasswordDto`
```json
{
  "email": "string",
  "token": "string",
  "newPassword": "string"
}
```

---

## 🏢 AreaController - Gestión de Áreas

**Base Route:** `api/area`
**Autenticación:** Requerida
**Autorización:** Basada en roles y áreas asignadas

### GET api/area
**Descripción:** Obtener áreas visibles para el usuario actual
- **Admin:** Ve todas las áreas
- **Usuario:** Ve solo sus áreas asignadas

### GET api/area/get-area-by-id/{idArea}
**Descripción:** Obtener área específica por ID
**Parámetros:** `idArea` (long)
**Autorización:** Verifica permisos de acceso al área

### POST api/area
**Descripción:** Crear nueva área
**Autorización:** Solo Administradores
**Body:** `AreaCreateDto`
```json
{
  "name": "string",
  "description": "string"
}
```

### PUT api/area/{idArea}
**Descripción:** Actualizar área existente
**Autorización:** Solo Administradores
**Parámetros:** `idArea` (long)
**Body:** `AreaUpdateDto`

### DELETE api/area/{idArea}
**Descripción:** Eliminar área
**Autorización:** Solo Administradores
**Parámetros:** `idArea` (long)

### GET api/area/paged
**Descripción:** Obtener áreas paginadas
**Query Parameters:** 
- `pageNumber` (int, default: 1)
- `pageSize` (int, default: 10)
**Autorización:** Basada en roles (admin ve todas, usuario ve sus áreas)

---

## 📊 IndicadorController - Gestión de Indicadores

**Base Route:** `api/indicador`
**Autenticación:** Requerida
**Autorización:** Basada en roles y áreas asignadas

### GET api/indicador/get-all-indicators
**Descripción:** Obtener todos los indicadores visibles para el usuario
- **Admin:** Ve todos los indicadores
- **Usuario:** Ve solo indicadores de sus áreas asignadas

### GET api/indicador/get-indicator-by-id/{idIndicator}
**Descripción:** Obtener indicador específico por ID
**Parámetros:** `idIndicator` (long)
**Autorización:** Verifica permisos de acceso al indicador

### POST api/indicador
**Descripción:** Crear nuevo indicador
**Autorización:** Solo Administradores
**Body:** `IndicatorCreateDto`
```json
{
  "name": "string",
  "description": "string",
  "areaId": 1,
  "target": 100.0,
  "unit": "string"
}
```

### PUT api/indicador/{idIndicator}
**Descripción:** Actualizar indicador existente
**Autorización:** Solo Administradores
**Parámetros:** `idIndicator` (long)
**Body:** `IndicatorUpdateDto`

### DELETE api/indicador/{idIndicator}
**Descripción:** Eliminar indicador
**Autorización:** Solo Administradores
**Parámetros:** `idIndicator` (long)

### GET api/indicador/paged
**Descripción:** Obtener indicadores paginados
**Query Parameters:** 
- `pageNumber` (int, default: 1)
- `pageSize` (int, default: 10)
**Autorización:** Basada en roles (admin ve todos, usuario ve sus indicadores)

---

## 👥 UserController - Gestión de Usuarios

**Base Route:** `api/user`
**Autenticación:** Requerida
**Autorización:** Basada en roles y permisos

### GET api/user/get-all-users
**Descripción:** Obtener todos los usuarios
**Autorización:** Solo Administradores

### GET api/user/get-user-by-id/{idUser}
**Descripción:** Obtener usuario específico por ID
**Parámetros:** `idUser` (long)
**Autorización:** Verifica permisos de acceso al usuario

### GET api/user/get-user-by-email/{email}
**Descripción:** Obtener usuario por email
**Parámetros:** `email` (string)
**Autorización:** Solo Administradores

### PUT api/user/{idUser}
**Descripción:** Actualizar usuario
**Autorización:** Solo Administradores
**Parámetros:** `idUser` (int)
**Body:** `UserUpdateDto`

### DELETE api/user/{idUser}
**Descripción:** Eliminar usuario
**Autorización:** Solo Administradores
**Parámetros:** `idUser` (int)

### PATCH api/user/{id}/status
**Descripción:** Actualizar estado del usuario (activo/inactivo)
**Autorización:** Solo Administradores
**Parámetros:** `id` (int)
**Query Parameters:** `isActive` (bool)

### GET api/user/paged
**Descripción:** Obtener usuarios paginados
**Autorización:** Solo Administradores
**Query Parameters:** 
- `pageNumber` (int, default: 1)
- `pageSize` (int, default: 10)

### GET api/user/profile
**Descripción:** Obtener perfil del usuario actual
**Autorización:** Usuario autenticado

### POST api/user/{id}/upload-photo
**Descripción:** Subir foto de perfil
**Parámetros:** `id` (int)
**Autorización:** Verifica permisos de acceso al usuario
**Body:** `UploadPhotoRequest` (multipart/form-data)

### POST api/user/{id}/assign-areas
**Descripción:** Asignar áreas a usuario
**Autorización:** Solo Administradores
**Parámetros:** `id` (long)
**Body:** `AssignUserAreasRequest`
```json
{
  "areaIds": [1, 2, 3]
}
```

---

## 🤖 AssistantController - Asistente IA

### POST /assistant/ask
**Descripción:** Hacer pregunta al asistente IA
**Body:** `AskRequest`
```json
{
  "question": "string"
}
```

### POST /assistant/report
**Descripción:** Generar reporte con IA
**Body:** `ReportRequest`
```json
{
  "context": "string"
}
```

### GET /assistant/test
**Descripción:** Probar conexión con el asistente IA

---

## 📧 UserActivationController - Activación de Usuarios

### POST admin/register-user
**Descripción:** Registrar usuario (solo admin)
**Body:** `CreateActivationRequestDto`
```json
{
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "roleId": 1,
  "areaIds": [1, 2]
}
```

### POST complete-registration
**Descripción:** Completar registro de usuario
**Body:** `CompleteActivationRequestDto`
```json
{
  "username": "string",
  "password": "string",
  "token": "string"
}
```

### GET inactive
**Descripción:** Obtener usuarios inactivos

### POST resend-activation
**Descripción:** Reenviar email de activación
**Body:** `string` (email)

### GET /users/inactive-paged
**Descripción:** Obtener usuarios inactivos paginados
**Query Parameters:** 
- `pageNumber` (int, default: 1)
- `pageSize` (int, default: 10)

---

## 📝 IndicatorRecordController - Registros de Indicadores

### GET /indicator-records/get-all-indicator-records
**Descripción:** Obtener todos los registros de indicadores

### GET /indicator-records/indicator-records-by-id/{idIndicator}
**Descripción:** Obtener registro de indicador por ID
**Parámetros:** `idIndicator` (long)

### POST /indicator-records
**Descripción:** Crear nuevo registro de indicador
**Body:** `IndicatorRecordCreateDto`
```json
{
  "indicatorId": 1,
  "value": 100.0,
  "date": "2024-01-01T00:00:00Z",
  "notes": "string"
}
```

### DELETE /indicator-records/{id}
**Descripción:** Eliminar registro de indicador
**Parámetros:** `id` (long)

### GET /indicator-records/area/{areaId}
**Descripción:** Obtener registros por área
**Parámetros:** `areaId` (long)

### GET /indicator-records/area/{areaId}/range
**Descripción:** Obtener registros por área y rango de fechas
**Parámetros:** `areaId` (long)
**Query Parameters:** 
- `from` (DateTime)
- `to` (DateTime)

### GET /indicator-records/indicator/{indicatorId}/range
**Descripción:** Obtener registros por indicador y rango de fechas
**Parámetros:** `indicatorId` (long)
**Query Parameters:** 
- `from` (DateTime)
- `to` (DateTime)

### GET /indicator-records/paged
**Descripción:** Obtener registros paginados
**Query Parameters:** 
- `pageNumber` (int, default: 1)
- `pageSize` (int, default: 10)

---

## 📊 ReportController - Reportes

### GET report/area/{areaId}/summary
**Descripción:** Obtener resumen de indicadores por área
**Parámetros:** `areaId` (long)
**Query Parameters:** 
- `from` (DateTime)
- `to` (DateTime)

---

## 👤 RoleController - Gestión de Roles

### GET /roles/get-all-roles
**Descripción:** Obtener todos los roles

### GET /roles/get-role-by-Id/{idRole}
**Descripción:** Obtener rol por ID
**Parámetros:** `idRole` (long)

### POST /roles
**Descripción:** Crear nuevo rol
**Body:** `RoleCreateDto`
```json
{
  "name": "string",
  "description": "string"
}
```

### PUT /roles/{idRole}
**Descripción:** Actualizar rol existente
**Parámetros:** `idRole` (long)
**Body:** `RoleUpdateDto`

### DELETE /roles/{idRole}
**Descripción:** Eliminar rol
**Parámetros:** `idRole` (long)

---

## 🔐 Roles y Permisos

### Roles Disponibles:
- **Administrador:** Acceso completo a todas las funcionalidades
- **Usuario:** Acceso limitado a sus áreas asignadas

### Autorización por Endpoint:
- **Sin autenticación:** `/auth/*`, `/assistant/*`
- **Solo Administradores:** Endpoints marcados con `[Authorize(Roles = "Administrador")]`
- **Usuarios autenticados:** Resto de endpoints con verificación de permisos por área

### Verificaciones de Seguridad:
- **CanAccessArea:** Verifica si el usuario puede acceder a un área específica
- **CanAccessUser:** Verifica si el usuario puede acceder a otro usuario
- **CanAccessIndicator:** Verifica si el usuario puede acceder a un indicador específico

---

## 📝 Notas Importantes

1. **Autenticación:** Todos los endpoints (excepto auth y assistant) requieren token JWT válido
2. **Autorización:** Los usuarios solo pueden acceder a datos de sus áreas asignadas
3. **Paginación:** Los endpoints paginados usan `pageNumber` y `pageSize` como query parameters
4. **Respuestas:** Todas las respuestas siguen el formato `ApiResponse<T>` con campos: `Success`, `Message`, `StatusCode`, `Data`
5. **Errores:** Los códigos de estado HTTP indican el resultado de la operación
6. **CORS:** Configurado para permitir requests desde el frontend
7. **Validación:** Todos los DTOs incluyen validaciones automáticas
8. **Logging:** Errores y operaciones importantes son registradas 
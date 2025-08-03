# 🔄 Guía de Refactorización - Sistema de Diseño

## 📋 Objetivo

Esta guía explica cómo migrar los componentes existentes al nuevo sistema de diseño unificado para mantener coherencia visual y profesionalismo en toda la aplicación.

## 🎨 Cambios Principales

### 1. Paleta de Colores Unificada

**Antes:**
- Colores inconsistentes (azules, violetas, morados)
- Variables CSS dispersas
- Diferentes tonos para el mismo propósito

**Después:**
- Paleta unificada con azul profesional como primario
- Variables CSS centralizadas en `styles.css`
- Colores consistentes en toda la aplicación

### 2. Modelos Estandarizados

#### Tabla Estandarizada
```html
<!-- ANTES -->
<div class="card border-0 shadow-sm rounded-3">
  <div class="card-body p-4">
    <table class="table table-sm table-hover">
      <!-- contenido -->
    </table>
  </div>
</div>

<!-- DESPUÉS -->
<div class="table-container">
  <div class="table-header">
    <h2 class="table-title">Título</h2>
    <div class="table-actions">
      <button class="btn btn-primary">Nuevo</button>
    </div>
  </div>
  <table class="table">
    <!-- contenido -->
  </table>
</div>
```

#### Formulario Estandarizado
```html
<!-- ANTES -->
<div class="card border-0 shadow-sm rounded-3">
  <div class="card-body p-4">
    <form>
      <div class="row g-4">
        <!-- campos -->
      </div>
    </form>
  </div>
</div>

<!-- DESPUÉS -->
<div class="form-container">
  <div class="form-header">
    <h2 class="form-title">Título</h2>
  </div>
  <div class="form-body">
    <div class="form-section">
      <h3 class="form-section-title">Sección</h3>
      <div class="form-row">
        <div class="form-group">
          <!-- campos -->
        </div>
      </div>
    </div>
  </div>
</div>
```

## 🔧 Pasos para Refactorizar

### Paso 1: Actualizar HTML

1. **Reemplazar estructura de tabla:**
   - Cambiar `card` por `table-container`
   - Usar `table-header` con `table-title` y `table-actions`
   - Usar `table-actions-cell` para botones de acción

2. **Reemplazar estructura de formulario:**
   - Cambiar `card` por `form-container`
   - Usar `form-header` con `form-title`
   - Usar `form-body` con `form-section` y `form-row`

3. **Actualizar botones:**
   - Usar clases estandarizadas: `btn-primary`, `btn-success`, etc.
   - Usar `btn-action` para botones de acción en tablas
   - Eliminar estilos inline de botones

### Paso 2: Simplificar CSS

1. **Eliminar estilos duplicados:**
   - Remover estilos de cards, botones, inputs que ya están en el sistema global
   - Mantener solo estilos específicos del componente

2. **Usar variables CSS:**
   - Reemplazar valores hardcodeados por variables
   - Usar `var(--espaciado-md)`, `var(--color-primario)`, etc.

3. **Ejemplo de CSS simplificado:**
```css
/* ANTES */
.card {
  border-radius: 18px !important;
  box-shadow: 0 4px 24px rgba(0,0,0,0.07);
  border: none;
  background: #fff;
}

.btn-primary {
  background: #a16e83;
  border: none;
  color: #fff;
}

/* DESPUÉS */
.component-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--espaciado-lg) var(--espaciado-md);
}

/* Solo estilos específicos del componente */
```

### Paso 3: Actualizar Badges

```html
<!-- ANTES -->
<span class="badge bg-success">Activo</span>

<!-- DESPUÉS -->
<span class="badge badge--success">Activo</span>
```

## 📋 Checklist de Refactorización

### Para Tablas:
- [ ] Cambiar `card` por `table-container`
- [ ] Agregar `table-header` con título y acciones
- [ ] Usar `table-actions-cell` para botones
- [ ] Simplificar CSS eliminando estilos de tabla
- [ ] Usar `empty-state` para estado vacío

### Para Formularios:
- [ ] Cambiar `card` por `form-container`
- [ ] Agregar `form-header` con título
- [ ] Usar `form-section` y `form-row`
- [ ] Simplificar CSS eliminando estilos de formulario
- [ ] Usar variables CSS para espaciado

### Para Botones:
- [ ] Usar clases estandarizadas (`btn-primary`, `btn-success`, etc.)
- [ ] Usar `btn-action` para botones de acción
- [ ] Eliminar estilos inline
- [ ] Usar iconos de Bootstrap Icons

### Para Badges:
- [ ] Cambiar a clases estandarizadas (`badge--success`, etc.)
- [ ] Eliminar clases Bootstrap de badges

## 🎯 Beneficios de la Refactorización

1. **Consistencia Visual:** Todos los componentes tendrán el mismo look & feel
2. **Mantenimiento Fácil:** Cambios centralizados en `styles.css`
3. **Performance:** Menos CSS duplicado
4. **Responsive:** Sistema responsive integrado
5. **Accesibilidad:** Mejor contraste y estructura semántica

## 🚨 Consideraciones Importantes

1. **No romper funcionalidad:** Mantener toda la lógica de componentes
2. **Probar responsive:** Verificar que funcione en móviles
3. **Mantener accesibilidad:** No perder atributos ARIA
4. **Documentar cambios:** Actualizar documentación del componente

## 📝 Ejemplo Completo

### Antes:
```html
<div class="card border-0 shadow-sm rounded-3">
  <div class="card-body p-4">
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h4>Listado</h4>
      <button class="btn btn-primary">Nuevo</button>
    </div>
    <table class="table">
      <!-- contenido -->
    </table>
  </div>
</div>
```

```css
.card {
  border-radius: 18px !important;
  box-shadow: 0 4px 24px rgba(0,0,0,0.07);
  border: none;
  background: #fff;
}

.btn-primary {
  background: #a16e83;
  border: none;
  color: #fff;
}
```

### Después:
```html
<div class="table-container">
  <div class="table-header">
    <h2 class="table-title">Listado</h2>
    <div class="table-actions">
      <button class="btn btn-primary">Nuevo</button>
    </div>
  </div>
  <table class="table">
    <!-- contenido -->
  </table>
</div>
```

```css
.component-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--espaciado-lg) var(--espaciado-md);
}
```

## 🎨 Componentes Migrados

- ✅ `area-list` - Migrado al nuevo sistema
- ✅ `area-create` - Migrado al nuevo sistema
- 🔄 `indicator-list` - Pendiente de migración
- 🔄 `indicator-create` - Pendiente de migración
- 🔄 `user-list` - Pendiente de migración
- 🔄 `user-create` - Pendiente de migración

## 📞 Soporte

Si tienes dudas sobre la refactorización:
1. Revisa el archivo `DESIGN_SYSTEM.md`
2. Consulta el componente de demostración `design-system-demo`
3. Revisa los componentes ya migrados como referencia 
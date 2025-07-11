# Sistema de Badges Moderno

Este sistema de badges proporciona una forma consistente y moderna de mostrar estados, etiquetas y información en toda la aplicación.

## Uso Básico

```html
<app-badge type="success">Activo</app-badge>
<app-badge type="error">Error</app-badge>
<app-badge type="warning">Pendiente</app-badge>
<app-badge type="info">Información</app-badge>
```

## Propiedades Disponibles

### type
Define el color y estilo del badge:
- `success` - Verde (éxito, activo)
- `warning` - Amarillo (advertencia, pendiente)
- `error` - Rojo (error, inactivo)
- `info` - Azul (información)
- `inactive` - Gris (inactivo)
- `primary` - Azul primario
- `secondary` - Púrpura
- `accent` - Verde acento

### size
Define el tamaño del badge:
- `small` - Tamaño pequeño
- `normal` - Tamaño normal (por defecto)
- `large` - Tamaño grande

### variant
Define la variante del badge:
- `filled` - Relleno sólido (por defecto)
- `outline` - Solo borde

### animated
Si es `true`, el badge tendrá una animación de entrada suave.

### icon
Permite agregar un icono SVG al badge.

### ariaLabel
Para accesibilidad, define una etiqueta ARIA.

## Ejemplos de Uso

### Badge con estado dinámico
```html
<app-badge 
  [type]="user.isActive ? 'success' : 'error'" 
  size="small"
  animated="true">
  {{ user.isActive ? 'Activo' : 'Inactivo' }}
</app-badge>
```

### Badge con icono
```html
<app-badge type="info" icon="check-circle">
  Completado
</app-badge>
```

### Badge outline
```html
<app-badge type="warning" variant="outline" size="large">
  Requiere atención
</app-badge>
```

### Badge en tablas
```html
<td>
  <app-badge type="primary" size="small">
    {{ user.role.name }}
  </app-badge>
</td>
```

### Badge en cards
```html
<div class="card">
  <div class="card-body">
    <div class="d-flex justify-content-between align-items-start">
      <h5>Indicador</h5>
      <app-badge type="success" size="small" animated="true">
        +15%
      </app-badge>
    </div>
  </div>
</div>
```

## Estilos CSS

Los estilos están definidos globalmente en `styles.css` y también en el componente específico. Los badges tienen:

- Bordes redondeados (border-radius: 999px)
- Sombras sutiles
- Transiciones suaves
- Colores pastel para mejor legibilidad
- Responsive design
- Animaciones opcionales

## Mejores Prácticas

1. **Consistencia**: Usa los mismos tipos de badges para los mismos estados en toda la aplicación
2. **Accesibilidad**: Siempre proporciona `ariaLabel` para badges importantes
3. **Tamaños**: Usa `small` para tablas y `normal` para contenido general
4. **Animaciones**: Usa `animated="true"` para badges que aparecen dinámicamente
5. **Colores**: Los colores están diseñados para ser accesibles y legibles

## Integración con Componentes

El sistema está integrado en:
- Tabla de usuarios
- Tabla de áreas  
- Dashboard (KPIs)
- Registros de indicadores
- Componentes futuros

Para agregar el sistema a un nuevo componente:

1. Importa `BadgeComponent`
2. Agrega `BadgeComponent` a los imports del componente
3. Usa `<app-badge>` en el template 
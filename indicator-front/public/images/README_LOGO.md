# Logo SGHI - Guía de Uso

## Archivos Disponibles

### 1. `sghi-logo.svg` (400x120px)
**Logo completo horizontal** - Versión principal con símbolo y texto completo.
- **Uso:** Presentaciones, documentos oficiales, video pitch, landing pages
- **Incluye:** Símbolo + "SGHI" + "Sistema de Gestión de Indicadores Hospitalarios"

### 2. `sghi-logo-icon-only.svg` (120x120px)
**Solo símbolo** - Versión sin texto, solo el icono.
- **Uso:** Favicon, iconos de aplicación, avatares, botones pequeños
- **Incluye:** Solo el símbolo (cruz médica con gráfico de barras)

### 3. `sghi-logo-horizontal.svg` (300x80px)
**Logo horizontal compacto** - Versión reducida para headers y navegación.
- **Uso:** Header de la aplicación, navegación, menús
- **Incluye:** Símbolo pequeño + "SGHI" + "Indicadores Hospitalarios"

## Características del Diseño

### Elementos Visuales
- **Cruz médica estilizada:** Representa el sector salud/hospitalario
- **Gráfico de barras integrado:** Simboliza los indicadores y datos
- **Gradiente azul:** Colores profesionales (#2563EB, #3B82F6, #1D4ED8)
- **Diseño moderno:** Limpio, profesional, escalable

### Colores
- **Azul principal:** #2563EB (Blue 600)
- **Azul medio:** #3B82F6 (Blue 500)
- **Azul oscuro:** #1D4ED8 (Blue 700)
- **Gris texto:** #64748B (Slate 500)
- **Blanco:** #FFFFFF (para elementos internos)

## Cómo Usar en el Proyecto

### En Angular (HTML)
```html
<!-- Logo completo -->
<img src="/images/sghi-logo.svg" alt="SGHI Logo" class="logo-full">

<!-- Solo icono -->
<img src="/images/sghi-logo-icon-only.svg" alt="SGHI" class="logo-icon">

<!-- Logo compacto para header -->
<img src="/images/sghi-logo-horizontal.svg" alt="SGHI" class="logo-compact">
```

### En CSS
```css
.logo-full {
  width: 300px;
  height: auto;
}

.logo-icon {
  width: 48px;
  height: 48px;
}

.logo-compact {
  height: 40px;
  width: auto;
}
```

### Como Favicon
1. Convertir `sghi-logo-icon-only.svg` a PNG (32x32, 64x64, 128x128)
2. Usar herramientas como: https://realfavicongenerator.net/
3. Colocar en `/public/favicon.ico`

## Para el Video Pitch

Usar `sghi-logo.svg` en alta resolución:
- Exportar a PNG 2000x600px mínimo
- Fondo transparente
- Usar en la Escena 7 (Call to Action)

## Personalización

Los archivos SVG pueden editarse con:
- Adobe Illustrator
- Inkscape (gratis)
- Figma
- Cualquier editor de SVG

## Versiones Futuras

Considerar crear:
- Versión en blanco y negro
- Versión monocromática (un solo color)
- Versión con fondo oscuro (para dark mode)
- Versión con tagline "Smart Decisions. Better Care."


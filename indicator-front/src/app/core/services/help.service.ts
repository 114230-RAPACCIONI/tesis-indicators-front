import { Injectable } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

export interface HelpContent {
  title: string;
  icon: string;
  color: string;
  html: string;
}

@Injectable({
  providedIn: 'root'
})
export class HelpService {
  private helpContentMap: { [key: string]: HelpContent } = {
    '/dashboard': {
      title: 'Dashboard de KPIs',
      icon: 'bi-bar-chart-fill',
      color: '#A8DAEE',
      html: `
        <h5>¿Qué puedes hacer en el Dashboard?</h5>
        <p>El Dashboard es tu centro de control principal donde puedes visualizar y analizar todos los indicadores de tu organización.</p>
        
        <h6><strong>📊 Resumen Ejecutivo</strong></h6>
        <ul>
          <li><strong>Indicadores Totales:</strong> Ve cuántos KPIs tienes configurados en el sistema</li>
          <li><strong>Indicadores Críticos:</strong> Identifica rápidamente los KPIs que requieren atención inmediata</li>
          <li><strong>Rendimiento Global:</strong> Observa el porcentaje de cumplimiento general de tus objetivos</li>
          <li><strong>Mejores Áreas:</strong> Descubre qué departamentos están sobresaliendo</li>
          <li><strong>Áreas con Problemas:</strong> Identifica secciones que necesitan apoyo</li>
        </ul>

        <h6><strong>🎯 Filtros y Personalización</strong></h6>
        <ul>
          <li><strong>Seleccionar Área:</strong> Filtra los datos por departamento específico</li>
          <li><strong>Cambiar Período:</strong> Visualiza datos por mes, trimestre o año</li>
          <li><strong>Vista Personalizada:</strong> Define rangos de fechas específicos</li>
        </ul>

        <h6><strong>📈 Gráficos Interactivos</strong></h6>
        <ul>
          <li><strong>Tendencias:</strong> Observa la evolución de tus indicadores en el tiempo</li>
          <li><strong>Comparaciones:</strong> Compara el rendimiento entre diferentes áreas</li>
          <li><strong>Alertas Visuales:</strong> Recibe notificaciones cuando los KPIs están fuera de rango</li>
        </ul>

        <h6><strong>💡 Consejos de Uso</strong></h6>
        <ul>
          <li>Haz clic en cualquier KPI para ver detalles completos</li>
          <li>Usa los filtros para enfocarte en áreas específicas</li>
          <li>Revisa las alertas diariamente para mantener el control</li>
          <li>Exporta los datos para presentaciones ejecutivas</li>
        </ul>
      `
    },
    '/indicators': {
      title: 'Gestión de Indicadores',
      icon: 'bi-graph-up',
      color: '#FFD970',
      html: `
        <h5>¿Qué puedes hacer con los Indicadores?</h5>
        <p>Aquí puedes crear, configurar y gestionar todos los indicadores clave de rendimiento (KPIs) de tu organización.</p>
        
        <h6><strong>➕ Crear Nuevo Indicador</strong></h6>
        <ul>
          <li><strong>Nombre y Descripción:</strong> Define claramente qué mide el indicador</li>
          <li><strong>Área Responsable:</strong> Asigna el departamento que gestionará el KPI</li>
          <li><strong>Tipo de Medición:</strong> Define si es porcentual, numérico, monetario, etc.</li>
          <li><strong>Meta Objetivo:</strong> Establece el valor objetivo que quieres alcanzar</li>
          <li><strong>Frecuencia de Medición:</strong> Define si se mide diario, semanal, mensual</li>
          <li><strong>Rangos de Alerta:</strong> Configura cuándo el sistema debe alertar</li>
        </ul>

        <h6><strong>✏️ Editar Indicadores</strong></h6>
        <ul>
          <li><strong>Modificar Metas:</strong> Actualiza objetivos según cambien las circunstancias</li>
          <li><strong>Cambiar Configuración:</strong> Ajusta rangos de alerta y frecuencia</li>
          <li><strong>Reasignar Áreas:</strong> Mueve indicadores entre departamentos</li>
          <li><strong>Actualizar Descripción:</strong> Mejora la claridad del indicador</li>
        </ul>

        <h6><strong>👁️ Ver Detalles</strong></h6>
        <ul>
          <li><strong>Historial Completo:</strong> Revisa todos los registros del indicador</li>
          <li><strong>Análisis de Tendencias:</strong> Observa la evolución del KPI</li>
          <li><strong>Responsable Actual:</strong> Ve quién está a cargo del indicador</li>
          <li><strong>Configuración Detallada:</strong> Revisa todos los parámetros del KPI</li>
        </ul>

        <h6><strong>🗑️ Eliminar Indicadores</strong></h6>
        <ul>
          <li><strong>Indicadores Obsoletos:</strong> Remueve KPIs que ya no son relevantes</li>
          <li><strong>Limpieza del Sistema:</strong> Mantén solo indicadores activos</li>
          <li><strong>Confirmación Requerida:</strong> El sistema te pedirá confirmación antes de eliminar</li>
        </ul>

        <h6><strong>💡 Consejos de Gestión</strong></h6>
        <ul>
          <li>Revisa regularmente los indicadores para asegurar que siguen siendo relevantes</li>
          <li>Establece metas realistas pero desafiantes</li>
          <li>Configura alertas apropiadas para cada tipo de indicador</li>
          <li>Documenta bien la descripción para que otros entiendan el KPI</li>
        </ul>
      `
    },
    '/records': {
      title: 'Registros de Indicadores',
      icon: 'bi-clipboard-data',
      color: '#D8D8FF',
      html: `
        <h5>¿Qué puedes hacer con los Registros?</h5>
        <p>Aquí registras los valores actuales de tus indicadores y mantienes un historial completo de todos los KPIs.</p>
        
        <h6><strong>📝 Crear Nuevo Registro</strong></h6>
        <ul>
          <li><strong>Seleccionar Indicador:</strong> Elige el KPI que vas a registrar</li>
          <li><strong>Ingresar Valor:</strong> Introduce el valor actual del indicador</li>
          <li><strong>Fecha de Medición:</strong> Especifica cuándo se tomó la medición</li>
          <li><strong>Observaciones:</strong> Agrega comentarios sobre el contexto o circunstancias</li>
          <li><strong>Responsable:</strong> Indica quién realizó la medición</li>
        </ul>

        <h6><strong>🔍 Buscar y Filtrar</strong></h6>
        <ul>
          <li><strong>Por Indicador:</strong> Filtra registros de un KPI específico</li>
          <li><strong>Por Área:</strong> Ve registros de un departamento en particular</li>
          <li><strong>Por Fecha:</strong> Busca registros en un período específico</li>
          <li><strong>Por Responsable:</strong> Filtra por quién realizó la medición</li>
          <li><strong>Combinar Filtros:</strong> Usa múltiples filtros para búsquedas precisas</li>
        </ul>

        <h6><strong>📊 Visualizar Historial</strong></h6>
        <ul>
          <li><strong>Evolución Temporal:</strong> Observa cómo ha cambiado el indicador</li>
          <li><strong>Comparaciones:</strong> Compara valores entre diferentes períodos</li>
          <li><strong>Gráficos Automáticos:</strong> El sistema genera visualizaciones</li>
          <li><strong>Análisis de Tendencias:</strong> Identifica patrones y tendencias</li>
        </ul>

        <h6><strong>✏️ Editar Registros</strong></h6>
        <ul>
          <li><strong>Corregir Errores:</strong> Modifica valores incorrectos</li>
          <li><strong>Actualizar Observaciones:</strong> Agrega información adicional</li>
          <li><strong>Cambiar Responsable:</strong> Actualiza quién realizó la medición</li>
          <li><strong>Modificar Fecha:</strong> Corrige fechas de medición</li>
        </ul>

        <h6><strong>📤 Exportar Datos</strong></h6>
        <ul>
          <li><strong>Reportes PDF:</strong> Genera informes para presentaciones</li>
          <li><strong>Datos Excel:</strong> Exporta para análisis avanzado</li>
          <li><strong>Gráficos Imágenes:</strong> Guarda visualizaciones</li>
          <li><strong>Datos CSV:</strong> Para análisis en otras herramientas</li>
        </ul>

        <h6><strong>💡 Mejores Prácticas</strong></h6>
        <ul>
          <li>Registra valores con regularidad para mantener datos actualizados</li>
          <li>Agrega observaciones que expliquen el contexto de la medición</li>
          <li>Revisa el historial antes de registrar para detectar anomalías</li>
          <li>Usa los filtros para enfocarte en períodos relevantes</li>
        </ul>
      `
    },
    '/areas': {
      title: 'Gestión de Áreas',
      icon: 'bi-building',
      color: '#B6E0FE',
      html: `
        <h5>¿Qué puedes hacer con las Áreas?</h5>
        <p>Aquí organizas tu empresa en departamentos o secciones y gestionas cómo se distribuyen los indicadores y usuarios.</p>
        
        <h6><strong>🏢 Crear Nueva Área</strong></h6>
        <ul>
          <li><strong>Nombre del Área:</strong> Define el nombre del departamento o sección</li>
          <li><strong>Descripción:</strong> Explica qué hace y qué responsabilidades tiene</li>
          <li><strong>Responsable Principal:</strong> Asigna un líder del área</li>
          <li><strong>Ubicación:</strong> Indica dónde se encuentra físicamente</li>
          <li><strong>Presupuesto:</strong> Establece el presupuesto asignado (opcional)</li>
        </ul>

        <h6><strong>👥 Asignar Usuarios</strong></h6>
        <ul>
          <li><strong>Buscar Usuarios:</strong> Encuentra empleados por nombre o email</li>
          <li><strong>Asignación Múltiple:</strong> Asigna varios usuarios a la vez</li>
          <li><strong>Roles Específicos:</strong> Define qué puede hacer cada usuario en el área</li>
          <li><strong>Responsabilidades:</strong> Especifica qué indicadores gestiona cada persona</li>
          <li><strong>Fechas de Asignación:</strong> Establece desde cuándo y hasta cuándo</li>
        </ul>

        <h6><strong>📊 Gestionar Indicadores</strong></h6>
        <ul>
          <li><strong>Asignar KPIs:</strong> Vincula indicadores específicos al área</li>
          <li><strong>Configurar Metas:</strong> Establece objetivos por área</li>
          <li><strong>Monitorear Rendimiento:</strong> Observa cómo le va a cada departamento</li>
          <li><strong>Comparar Áreas:</strong> Analiza el rendimiento entre departamentos</li>
        </ul>

        <h6><strong>✏️ Editar Información</strong></h6>
        <ul>
          <li><strong>Actualizar Datos:</strong> Modifica información básica del área</li>
          <li><strong>Cambiar Responsable:</strong> Reasigna el líder del departamento</li>
          <li><strong>Actualizar Descripción:</strong> Refina la explicación de funciones</li>
          <li><strong>Modificar Presupuesto:</strong> Ajusta recursos asignados</li>
        </ul>

        <h6><strong>📈 Reportes por Área</strong></h6>
        <ul>
          <li><strong>Rendimiento Individual:</strong> Ve cómo le va a cada departamento</li>
          <li><strong>Comparaciones:</strong> Compara el rendimiento entre áreas</li>
          <li><strong>Indicadores Asignados:</strong> Revisa qué KPIs tiene cada área</li>
          <li><strong>Personal Asignado:</strong> Ve quién trabaja en cada departamento</li>
        </ul>

        <h6><strong>💡 Consejos de Organización</strong></h6>
        <ul>
          <li>Organiza las áreas de manera lógica según tu estructura empresarial</li>
          <li>Asigna indicadores relevantes a cada área</li>
          <li>Mantén actualizada la información de responsables</li>
          <li>Revisa regularmente la distribución de personal</li>
        </ul>
      `
    },
    '/usuarios': {
      title: 'Gestión de Usuarios',
      icon: 'bi-people',
      color: '#E6F9F2',
      html: `
        <h5>¿Qué puedes hacer con los Usuarios?</h5>
        <p>Aquí administras todos los usuarios del sistema, controlas sus accesos, permisos y asignaciones a áreas.</p>
        
        <h6><strong>👤 Crear Nuevo Usuario</strong></h6>
        <ul>
          <li><strong>Información Personal:</strong> Nombre completo, email, teléfono</li>
          <li><strong>Credenciales:</strong> Usuario y contraseña inicial</li>
          <li><strong>Rol del Sistema:</strong> Admin, Gestor, Usuario, etc.</li>
          <li><strong>Estado de Actividad:</strong> Activo, Inactivo, Pendiente de activación</li>
          <li><strong>Información Adicional:</strong> Departamento, cargo, fecha de ingreso</li>
        </ul>

        <h6><strong>🔍 Buscar Usuarios</strong></h6>
        <ul>
          <li><strong>Por Nombre:</strong> Encuentra usuarios por nombre completo</li>
          <li><strong>Por Email:</strong> Busca por dirección de correo</li>
          <li><strong>Por Rol:</strong> Filtra por tipo de usuario</li>
          <li><strong>Por Área:</strong> Ve usuarios de un departamento específico</li>
          <li><strong>Por Estado:</strong> Filtra por usuarios activos, inactivos, etc.</li>
        </ul>

        <h6><strong>✏️ Editar Información</strong></h6>
        <ul>
          <li><strong>Datos Personales:</strong> Actualiza nombre, email, teléfono</li>
          <li><strong>Cambiar Contraseña:</strong> Resetea credenciales de acceso</li>
          <li><strong>Modificar Rol:</strong> Cambia los permisos del usuario</li>
          <li><strong>Actualizar Estado:</strong> Activa o desactiva cuentas</li>
          <li><strong>Información Laboral:</strong> Actualiza cargo, departamento</li>
        </ul>

        <h6><strong>🏢 Asignar a Áreas</strong></h6>
        <ul>
          <li><strong>Seleccionar Área:</strong> Asigna usuario a departamento específico</li>
          <li><strong>Múltiples Áreas:</strong> Un usuario puede estar en varios departamentos</li>
          <li><strong>Responsabilidades:</strong> Define qué indicadores gestiona</li>
          <li><strong>Fechas de Asignación:</strong> Establece períodos de trabajo</li>
          <li><strong>Roles Específicos:</strong> Define permisos por área</li>
        </ul>

        <h6><strong>🔐 Gestionar Permisos</strong></h6>
        <ul>
          <li><strong>Roles del Sistema:</strong> Admin, Gestor, Usuario, etc.</li>
          <li><strong>Permisos Específicos:</strong> Ver, crear, editar, eliminar</li>
          <li><strong>Acceso por Área:</strong> Qué departamentos puede ver</li>
          <li><strong>Funciones Especiales:</strong> Reportes, configuración, etc.</li>
        </ul>

        <h6><strong>📊 Reportes de Usuarios</strong></h6>
        <ul>
          <li><strong>Actividad Reciente:</strong> Ve qué han hecho los usuarios</li>
          <li><strong>Áreas Asignadas:</strong> Revisa distribución de personal</li>
          <li><strong>Rendimiento:</strong> Analiza contribución de cada usuario</li>
          <li><strong>Estadísticas:</strong> Número de usuarios por rol, área, etc.</li>
        </ul>

        <h6><strong>💡 Mejores Prácticas</strong></h6>
        <ul>
          <li>Asigna roles apropiados según las responsabilidades</li>
          <li>Mantén actualizada la información de contacto</li>
          <li>Revisa regularmente las asignaciones de áreas</li>
          <li>Desactiva cuentas de usuarios que ya no trabajan</li>
        </ul>
      `
    },
    '/roles': {
      title: 'Gestión de Roles',
      icon: 'bi-shield-check',
      color: '#F3E8FF',
      html: `
        <h5>¿Qué puedes hacer con los Roles?</h5>
        <p>Aquí defines los perfiles de usuario del sistema y controlas qué puede hacer cada persona en la aplicación.</p>
        
        <h6><strong>🛡️ Crear Nuevo Rol</strong></h6>
        <ul>
          <li><strong>Nombre del Rol:</strong> Define un nombre descriptivo (ej: "Analista de Datos")</li>
          <li><strong>Descripción:</strong> Explica qué hace este tipo de usuario</li>
          <li><strong>Permisos Básicos:</strong> Acceso a dashboard, reportes, etc.</li>
          <li><strong>Permisos Avanzados:</strong> Gestión de usuarios, configuración del sistema</li>
          <li><strong>Áreas Permitidas:</strong> Qué departamentos puede ver y gestionar</li>
        </ul>

        <h6><strong>🔧 Configurar Permisos</strong></h6>
        <ul>
          <li><strong>Ver Dashboard:</strong> Acceso al panel principal</li>
          <li><strong>Gestionar Indicadores:</strong> Crear, editar, eliminar KPIs</li>
          <li><strong>Registrar Valores:</strong> Ingresar datos de indicadores</li>
          <li><strong>Gestionar Áreas:</strong> Crear y modificar departamentos</li>
          <li><strong>Administrar Usuarios:</strong> Crear, editar, eliminar usuarios</li>
          <li><strong>Ver Reportes:</strong> Acceso a informes y análisis</li>
          <li><strong>Configuración del Sistema:</strong> Cambiar configuraciones globales</li>
        </ul>

        <h6><strong>👥 Asignar a Usuarios</strong></h6>
        <ul>
          <li><strong>Seleccionar Usuario:</strong> Elige a quién asignar el rol</li>
          <li><strong>Múltiples Roles:</strong> Un usuario puede tener varios roles</li>
          <li><strong>Roles por Área:</strong> Diferentes permisos según el departamento</li>
          <li><strong>Fechas de Vigencia:</strong> Establece cuándo es válido el rol</li>
        </ul>

        <h6><strong>✏️ Editar Roles</strong></h6>
        <ul>
          <li><strong>Modificar Permisos:</strong> Agregar o quitar capacidades</li>
          <li><strong>Actualizar Descripción:</strong> Refinar la explicación del rol</li>
          <li><strong>Cambiar Áreas:</strong> Modificar qué departamentos puede gestionar</li>
          <li><strong>Renombrar:</strong> Cambiar el nombre del rol</li>
        </ul>

        <h6><strong>📋 Roles Predefinidos</strong></h6>
        <ul>
          <li><strong>Administrador:</strong> Acceso completo al sistema</li>
          <li><strong>Gestor:</strong> Puede gestionar usuarios y áreas</li>
          <li><strong>Analista:</strong> Ve reportes y registra datos</li>
          <li><strong>Usuario:</strong> Acceso básico a dashboard y registros</li>
        </ul>

        <h6><strong>🔍 Auditoría de Roles</strong></h6>
        <ul>
          <li><strong>Usuarios por Rol:</strong> Ve cuántas personas tienen cada rol</li>
          <li><strong>Actividad Reciente:</strong> Qué han hecho los usuarios con cada rol</li>
          <li><strong>Permisos Utilizados:</strong> Qué funciones se usan más</li>
          <li><strong>Reportes de Seguridad:</strong> Análisis de accesos y permisos</li>
        </ul>

        <h6><strong>💡 Consejos de Seguridad</strong></h6>
        <ul>
          <li>Sigue el principio de menor privilegio: da solo los permisos necesarios</li>
          <li>Revisa regularmente qué usuarios tienen cada rol</li>
          <li>Documenta bien qué hace cada rol</li>
          <li>Elimina roles obsoletos para mantener el sistema limpio</li>
        </ul>
      `
    },
    '/asistente': {
      title: 'Asistente Virtual',
      icon: 'bi-robot',
      color: '#FFE5B4',
      html: `
        <h5>¿Qué puedes hacer con el Asistente Virtual?</h5>
        <p>Tu asistente inteligente que te ayuda a navegar por el sistema y obtener información rápidamente.</p>
        
        <h6><strong>💬 Hacer Preguntas</strong></h6>
        <ul>
          <li><strong>Consultas Generales:</strong> "¿Cómo crear un nuevo indicador?"</li>
          <li><strong>Búsqueda de Datos:</strong> "¿Cuál es el rendimiento del área de ventas?"</li>
          <li><strong>Ayuda Técnica:</strong> "¿Cómo exportar un reporte?"</li>
          <li><strong>Análisis Rápido:</strong> "¿Qué indicadores están críticos?"</li>
          <li><strong>Navegación:</strong> "¿Dónde puedo ver los usuarios?"</li>
        </ul>

        <h6><strong>📚 Guías Interactivas</strong></h6>
        <ul>
          <li><strong>Tutoriales Paso a Paso:</strong> Aprende a usar cada función</li>
          <li><strong>Mejores Prácticas:</strong> Consejos para usar el sistema eficientemente</li>
          <li><strong>Videos Explicativos:</strong> Contenido multimedia de ayuda</li>
          <li><strong>FAQ Dinámico:</strong> Preguntas frecuentes actualizadas</li>
        </ul>

        <h6><strong>📊 Reportes Automáticos</strong></h6>
        <ul>
          <li><strong>Análisis de Tendencias:</strong> "Muéstrame la evolución de ventas"</li>
          <li><strong>Comparaciones:</strong> "Compara el rendimiento entre áreas"</li>
          <li><strong>Alertas Inteligentes:</strong> "¿Qué indicadores necesitan atención?"</li>
          <li><strong>Resúmenes Ejecutivos:</strong> "Genera un reporte del mes"</li>
        </ul>

        <h6><strong>🧭 Navegación Inteligente</strong></h6>
        <ul>
          <li><strong>Búsqueda Rápida:</strong> Encuentra funciones específicas</li>
          <li><strong>Accesos Directos:</strong> Ve a pantallas comunes rápidamente</li>
          <li><strong>Historial de Acciones:</strong> Revisa qué has hecho recientemente</li>
          <li><strong>Sugerencias Personalizadas:</strong> Basadas en tu uso del sistema</li>
        </ul>

        <h6><strong>🔧 Configuración</strong></h6>
        <ul>
          <li><strong>Preferencias:</strong> Personaliza cómo te ayuda el asistente</li>
          <li><strong>Notificaciones:</strong> Configura alertas automáticas</li>
          <li><strong>Idioma:</strong> Cambia el idioma del asistente</li>
          <li><strong>Nivel de Detalle:</strong> Ajusta qué tan específico quieres que sea</li>
        </ul>

        <h6><strong>💡 Consejos de Uso</strong></h6>
        <ul>
          <li>Sé específico en tus preguntas para obtener mejores respuestas</li>
          <li>Usa el asistente para aprender nuevas funciones</li>
          <li>Pide reportes automáticos para ahorrar tiempo</li>
          <li>Explora las guías para mejorar tu productividad</li>
        </ul>
      `
    },
    '/profile': {
      title: 'Mi Perfil',
      icon: 'bi-person-circle',
      color: '#FFD6E0',
      html: `
        <h5>¿Qué puedes hacer en tu Perfil?</h5>
        <p>Gestiona tu información personal, configuración de cuenta y revisa tu actividad en el sistema.</p>
        
        <h6><strong>👤 Información Personal</strong></h6>
        <ul>
          <li><strong>Datos Básicos:</strong> Actualiza nombre, email, teléfono</li>
          <li><strong>Información Laboral:</strong> Cargo, departamento, fecha de ingreso</li>
          <li><strong>Preferencias:</strong> Idioma, zona horaria, formato de fechas</li>
          <li><strong>Foto de Perfil:</strong> Sube una imagen personal</li>
          <li><strong>Biografía:</strong> Agrega información sobre ti</li>
        </ul>

        <h6><strong>🔐 Seguridad de Cuenta</strong></h6>
        <ul>
          <li><strong>Cambiar Contraseña:</strong> Actualiza tu contraseña regularmente</li>
          <li><strong>Verificar Email:</strong> Confirma tu dirección de correo</li>
          <li><strong>Autenticación de Dos Factores:</strong> Activa seguridad adicional</li>
          <li><strong>Sesiones Activas:</strong> Ve dónde has iniciado sesión</li>
          <li><strong>Cerrar Sesiones:</strong> Termina sesiones en otros dispositivos</li>
        </ul>

        <h6><strong>🏢 Áreas Asignadas</strong></h6>
        <ul>
          <li><strong>Departamentos:</strong> Ve en qué áreas trabajas</li>
          <li><strong>Responsabilidades:</strong> Revisa qué indicadores gestionas</li>
          <li><strong>Roles Específicos:</strong> Permisos en cada área</li>
          <li><strong>Fechas de Asignación:</strong> Desde cuándo y hasta cuándo</li>
          <li><strong>Cambios Recientes:</strong> Historial de modificaciones</li>
        </ul>

        <h6><strong>📊 Actividad Reciente</strong></h6>
        <ul>
          <li><strong>Últimas Acciones:</strong> Qué has hecho recientemente</li>
          <li><strong>Registros Creados:</strong> Datos que has ingresado</li>
          <li><strong>Indicadores Gestionados:</strong> KPIs que has modificado</li>
          <li><strong>Reportes Generados:</strong> Informes que has creado</li>
          <li><strong>Accesos al Sistema:</strong> Cuándo y desde dónde te conectaste</li>
        </ul>

        <h6><strong>⚙️ Configuración</strong></h6>
        <ul>
          <li><strong>Notificaciones:</strong> Configura qué alertas recibes</li>
          <li><strong>Dashboard Personalizado:</strong> Organiza tu vista principal</li>
          <li><strong>Exportación Automática:</strong> Reportes que se generan solos</li>
          <li><strong>Preferencias de Visualización:</strong> Cómo quieres ver los datos</li>
        </ul>

        <h6><strong>📈 Estadísticas Personales</strong></h6>
        <ul>
          <li><strong>Indicadores Gestionados:</strong> Cuántos KPIs tienes a cargo</li>
          <li><strong>Registros Realizados:</strong> Datos que has ingresado</li>
          <li><strong>Reportes Generados:</strong> Informes que has creado</li>
          <li><strong>Tiempo en el Sistema:</strong> Actividad general</li>
        </ul>

        <h6><strong>💡 Consejos de Seguridad</strong></h6>
        <ul>
          <li>Cambia tu contraseña regularmente</li>
          <li>Revisa tus sesiones activas periódicamente</li>
          <li>Mantén actualizada tu información de contacto</li>
          <li>Configura notificaciones de seguridad</li>
        </ul>
      `
    }
  };

  private defaultHelpContent: HelpContent = {
    title: 'Ayuda Contextual',
    icon: 'bi-info-circle',
    color: '#0d6efd',
    html: `
      <h5>¿Cómo usar el Sistema de Indicadores?</h5>
      <p>Bienvenido al sistema de gestión de indicadores clave de rendimiento (KPIs). Aquí puedes administrar, monitorear y analizar todos los indicadores de tu organización.</p>
      
      <h6><strong>🧭 Navegación Principal</strong></h6>
      <ul>
        <li><strong>Menú Lateral:</strong> Accede a todas las secciones del sistema</li>
        <li><strong>Header Superior:</strong> Notificaciones, ayuda y perfil de usuario</li>
        <li><strong>Breadcrumbs:</strong> Ve dónde te encuentras en el sistema</li>
      </ul>

      <h6><strong>🔔 Notificaciones</strong></h6>
      <ul>
        <li><strong>Alertas de Indicadores:</strong> Cuando los KPIs están fuera de rango</li>
        <li><strong>Notificaciones del Sistema:</strong> Actualizaciones y cambios importantes</li>
        <li><strong>Mensajes de Usuario:</strong> Comunicaciones del equipo</li>
      </ul>

      <h6><strong>👤 Perfil de Usuario</strong></h6>
      <ul>
        <li><strong>Información Personal:</strong> Gestiona tus datos</li>
        <li><strong>Cambiar Contraseña:</strong> Mantén tu cuenta segura</li>
        <li><strong>Cerrar Sesión:</strong> Sal del sistema de forma segura</li>
      </ul>

      <h6><strong>💡 Consejos Generales</strong></h6>
      <ul>
        <li>Usa el botón de ayuda en cada pantalla para información específica</li>
        <li>Mantén actualizados los datos de los indicadores</li>
        <li>Revisa regularmente las alertas y notificaciones</li>
        <li>Exporta reportes para presentaciones ejecutivas</li>
      </ul>
    `
  };

  constructor(private router: Router) {
    // Suscribirse a cambios de ruta para actualizar la ayuda
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      // La ayuda se actualizará automáticamente cuando cambie la ruta
    });
  }

  getHelpContent(): HelpContent {
    const currentRoute = this.router.url;
    return this.helpContentMap[currentRoute] || this.defaultHelpContent;
  }

  getHelpContentForRoute(route: string): HelpContent {
    return this.helpContentMap[route] || this.defaultHelpContent;
  }
} 
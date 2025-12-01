import { Component } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

interface FaqItem {
  question: string;
  answer: string;
  category: string;
}

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './faq.component.html',
  styleUrls: ['./faq.component.css']
})
export class FaqComponent {
  selectedCategory: string = 'todas';
  searchQuery: string = '';
  expandedItems: Set<number> = new Set();

  constructor(private location: Location, private router: Router) {}

  faqItems: FaqItem[] = [
    {
      question: '¿Cómo creo mi clave de acceso?',
      answer: 'Para crear tu clave de acceso, debes ser registrado por un administrador del sistema. Una vez registrado, recibirás un correo electrónico con las instrucciones para activar tu cuenta y establecer tu contraseña inicial. Luego podrás cambiarla desde la sección "Mi Perfil" > "Cambiar Contraseña".',
      category: 'acceso'
    },
    {
      question: '¿Cómo desbloqueo mi usuario?',
      answer: 'Si tu usuario ha sido bloqueado por intentos fallidos de inicio de sesión, puedes utilizar la opción "Olvidé mi contraseña" en la página de login. Recibirás un correo con instrucciones para restablecer tu contraseña y desbloquear tu cuenta. Si el problema persiste, contacta al administrador del sistema.',
      category: 'acceso'
    },
    {
      question: '¿A qué dirección de correo me puedo contactar para hacer una sugerencia o reclamo?',
      answer: 'Para sugerencias, reclamos o consultas técnicas, puedes contactar al equipo de soporte a través del formulario de contacto disponible en la sección "Contáctanos" o enviando un correo electrónico a probandoindicadores@gmail.com. Nuestro equipo responderá en un plazo máximo de 48 horas hábiles.',
      category: 'contacto'
    },
    {
      question: '¿Cómo puedo gestionar la eliminación de mis datos personales?',
      answer: 'Para gestionar la eliminación de tus datos personales, debes contactar al administrador del sistema o enviar una solicitud formal a privacidad@indicadoreshospitalarios.com. Todos los usuarios tienen derecho a solicitar la eliminación de sus datos personales según las políticas de privacidad y protección de datos vigentes.',
      category: 'privacidad'
    },
    {
      question: '¿Cómo funciona el sistema de indicadores hospitalarios?',
      answer: 'El sistema permite registrar, monitorear y analizar indicadores de calidad y eficiencia hospitalaria. Los usuarios pueden ingresar datos de indicadores asignados a su área, visualizar métricas en tiempo real, generar reportes y recibir alertas cuando los indicadores estén por debajo de los objetivos establecidos.',
      category: 'funcionamiento'
    },
    {
      question: '¿Qué necesito para comenzar a usar el sistema?',
      answer: 'Para usar el sistema necesitas: 1) Una cuenta de usuario activa (solicitada por el administrador), 2) Acceso a internet, 3) Un navegador web actualizado (Chrome, Firefox, Safari o Edge), 4) Credenciales de acceso válidas. Una vez que tengas acceso, podrás comenzar a registrar y consultar indicadores según los permisos asignados a tu rol.',
      category: 'funcionamiento'
    },
    {
      question: '¿Cómo funciona el asistente virtual inteligente?',
      answer: 'El asistente virtual es una herramienta de inteligencia artificial que te ayuda a navegar por el sistema, entender los indicadores, generar consultas y obtener información rápida. Puedes acceder desde el menú principal y hacer preguntas en lenguaje natural sobre el funcionamiento del sistema, los indicadores, o cualquier duda que tengas.',
      category: 'funcionamiento'
    },
    {
      question: '¿Cómo puedo exportar reportes?',
      answer: 'Puedes exportar reportes desde las diferentes secciones del sistema (Dashboard, Indicadores, Análisis). Busca el botón de "Exportar" o "Descargar" en cada sección. Los reportes están disponibles en formatos PDF y Excel. Los usuarios con permisos de gestión también pueden generar reportes personalizados.',
      category: 'funcionamiento'
    },
    {
      question: '¿Qué hacer si un indicador está en estado crítico?',
      answer: 'Cuando un indicador está en estado crítico, el sistema enviará una alerta automática. Debes revisar los datos ingresados, verificar que sean correctos y, si es necesario, implementar medidas correctivas. También puedes consultar el historial del indicador para entender la tendencia y contactar al área responsable si necesitas asistencia.',
      category: 'alertas'
    },
    {
      question: '¿Cómo se actualizan los datos en tiempo real?',
      answer: 'Los datos se actualizan automáticamente cuando los usuarios registran nuevos valores de indicadores. El dashboard y los gráficos se refrescan periódicamente. Si necesitas ver datos actualizados de inmediato, puedes usar el botón de "Actualizar" disponible en cada sección.',
      category: 'funcionamiento'
    }
  ];

  get filteredFaqItems(): FaqItem[] {
    let filtered = this.faqItems;

    // Filtrar por categoría
    if (this.selectedCategory !== 'todas') {
      filtered = filtered.filter(item => item.category === this.selectedCategory);
    }

    // Filtrar por búsqueda
    if (this.searchQuery.trim() !== '') {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.question.toLowerCase().includes(query) ||
        item.answer.toLowerCase().includes(query)
      );
    }

    return filtered;
  }

  get categories(): string[] {
    const cats = Array.from(new Set(this.faqItems.map(item => item.category)));
    return ['todas', ...cats];
  }

  getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      'todas': 'Todas las Categorías',
      'acceso': 'Acceso y Autenticación',
      'contacto': 'Contacto y Soporte',
      'privacidad': 'Privacidad y Datos',
      'funcionamiento': 'Funcionamiento del Sistema',
      'alertas': 'Alertas y Notificaciones'
    };
    return labels[category] || category;
  }

  toggleItem(index: number): void {
    if (this.expandedItems.has(index)) {
      this.expandedItems.delete(index);
    } else {
      this.expandedItems.add(index);
    }
  }

  isExpanded(index: number): boolean {
    return this.expandedItems.has(index);
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  goToTerms(): void {
    this.router.navigate(['/terms']);
  }

  goBack(): void {
    this.location.back();
  }
}

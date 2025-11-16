// Modelos para Benchmarking con APIs Externas

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface BenchmarkComparison {
  indicatorName: string;
  internalValue: number;
  internationalAverage: number;
  internationalSource: string;
  internationalYear: number;
  internationalYearsOld?: number; // Años de antigüedad del dato internacional
  nationalAverage: number;
  nationalSource: string;
  nationalYear?: number; // Año del dato nacional
  nationalYearsOld?: number; // Años de antigüedad del dato nacional
  regionalAverage: number;
  regionalScope: string;
  regionalYear?: number; // Año del dato regional
  regionalYearsOld?: number; // Años de antigüedad del dato regional
  variationVsInternational?: number;
  variationVsNational?: number;
  variationVsRegional?: number;
  status: string;
  lastUpdated: Date | string;
  hasOutdatedData?: boolean; // Flag para indicar si algún dato es antiguo (>3 años)
  outdatedDataWarning?: string; // Mensaje de advertencia si hay datos antiguos
}

export interface HealthIndicatorComparison {
  indicatorName: string;
  country: string;
  year: number;
  value: number;
  unit: string;
  lowerBound?: number;
  upperBound?: number;
  source: string;
}

export interface WhoBenchmarkData {
  [key: string]: HealthIndicatorComparison[];
}

export interface PromediosNacionales {
  [key: string]: number;
}

export interface ConsultasAmbulatorias {
  id: number;
  anio: number;
  mes?: number;
  provincia: string;
  tipoConsulta: string;
  cantidad: number;
}

export interface ProfesionalesSalud {
  id: number;
  anio: number;
  jurisdiccion: string;
  especialidad: string;
  cantidad: number;
}

// DTO para requests
export interface BenchmarkRequest {
  indicatorType: string;
  internalValue: number;
  provincia?: string;
}

// Opciones de indicadores para el selector
export interface IndicatorOption {
  value: string;
  label: string;
  description: string;
  unit: string;
}

// Constantes
export const AVAILABLE_INDICATORS: IndicatorOption[] = [
  {
    value: 'camas_hospitalarias',
    label: 'Camas Hospitalarias',
    description: 'Número de camas disponibles por hospital',
    unit: 'camas'
  },
  {
    value: 'medicos',
    label: 'Médicos',
    description: 'Personal médico disponible',
    unit: 'profesionales'
  },
  {
    value: 'consultas_ambulatorias',
    label: 'Consultas Ambulatorias',
    description: 'Cantidad de consultas ambulatorias',
    unit: 'consultas'
  }
];

export const PROVINCIAS_ARGENTINA: string[] = [
  'Buenos Aires',
  'CABA',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán'
];


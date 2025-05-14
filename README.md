# tesis-indicators-front


src/
├── app/
│   ├── core/                # Servicios globales, guardias, interceptores
│   │   ├── auth/            # Servicios de autenticación y guardias de ruta
│   │   ├── interceptors/
│   │   └── core.module.ts
│
│   ├── shared/              # Componentes, pipes y módulos reutilizables
│   │   ├── components/
│   │   ├── pipes/
│   │   └── shared.module.ts
│
│   ├── auth/                # Módulo de autenticación (login, register)
│   │   ├── login/
│   │   ├── register/
│   │   └── auth.module.ts
│
│   ├── dashboard/           # Dashboard principal
│   │   ├── admin/           # Vistas para rol ADMIN
│   │   ├── user/            # Vistas para rol USER
│   │   └── dashboard.module.ts
│
│   ├── app-routing.module.ts
│   └── app.module.ts
│
├── assets/
├── environments/
└── main.ts

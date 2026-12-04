# Les fleurs de Nicole — Proyecto EV02

Proyecto frontend refactorizado desde una base nativa (HTML, CSS y JS) hacia una arquitectura moderna basada en **React 19**, empaquetada con **Vite**, estilizada con **Bootstrap 5** y validada mediante pruebas unitarias exhaustivas con **Vitest** y **React Testing Library**.

---

## 🌸 Características Principales

1. **Arquitectura Modular por Componentes:**
   * Separación limpia entre vistas (`src/views/`), componentes comunes y modales (`src/components/`), datos desacoplados (`src/data/`) y utilidades con lógica pura (`src/utils/`).
2. **Navegación Fluida (SPA):**
   * Transición reactiva entre vistas: *Inicio*, *Catálogo de Arreglos*, *Inspiración*, *Quiénes Somos* y *Contáctenos*.
3. **Cesta de Compras Reactiva:**
   * Almacenamiento y sincronización automática en `localStorage` (`fleurs_basket`).
   * Contador reactivo en tiempo real en la cabecera (badge).
   * Visualización detallada de artículos, cantidades, cálculo de totales en pesos chilenos (`$ CLP`) y eliminación interactiva.
4. **Formularios Controlados y Validaciones:**
   * Validación estricta con expresión regular para correos institucionales `@duocuc.cl`.
   * Formulario de contacto con reset automático y confirmación.
   * Alternancia accesible entre Inicio de Sesión y Creación de Cuenta.
5. **Estilos y Responsividad:**
   * Integración con **Bootstrap 5** respetando la identidad visual original: paleta café/crema (`#422813`, `#f7efe4`), tipografía *Georgia*, header *sticky* con reducción animada al scroll y tarjetas de productos responsivas.
   * Video hero de alta definición (`video_inicio.mp4`) en `public/` con autoplay silenciado y fallback.

---

## 🛠️ Tecnologías y Dependencias

* **Framework:** React 19 + ReactDOM 19
* **Bundler & Tooling:** Vite 8
* **Estilos:** Bootstrap 5.3 + CSS personalizado (`custom.css`)
* **Testing:**
  * [Vitest](https://vitest.dev/) (Entorno de pruebas unitarias)
  * [@testing-library/react](https://testing-library.com/docs/react-testing-library/intro/)
  * [@testing-library/jest-dom](https://github.com/testing-library/jest-dom)
  * [@testing-library/user-event](https://testing-library.com/docs/user-event/intro/)
  * [jsdom](https://github.com/jsdom/jsdom)
* **Linter:** ESLint 10

---

## 📂 Estructura del Proyecto

```
proyecto-ev02/
├── public/
│   ├── favicon.png
│   ├── video_inicio.mp4
│   └── imagenes/              # Fotografías de arreglos, inspiración, logos y texturas
├── src/
│   ├── assets/
│   │   └── styles/
│   │       └── custom.css     # Estilos y variables de diseño del proyecto
│   ├── components/
│   │   ├── catalog/
│   │   │   └── ProductCard.jsx# Tarjeta individual con feedback visual "¡Añadido!"
│   │   ├── common/
│   │   │   ├── Header.jsx     # Header sticky con scroll listener, navegación y badge
│   │   │   └── Footer.jsx     # Pie de página
│   │   └── modals/
│   │       ├── AuthModal.jsx  # Modal Login/Registro con validación @duocuc.cl
│   │       └── CartModal.jsx  # Modal de la cesta de compras y cálculo de totales
│   ├── data/
│   │   └── products.js        # Catálogo desacoplado de arreglos florales
│   ├── utils/
│   │   ├── cartUtils.js       # Lógica pura de la cesta (totales, cantidades, formato CLP)
│   │   └── validation.js      # Validador de correo regex Duoc UC
│   ├── views/
│   │   ├── HomeView.jsx       # Portada con video hero y llamada a la acción
│   │   ├── CatalogView.jsx    # Catálogo en grilla responsiva Bootstrap
│   │   ├── InspirationView.jsx# Historias de novios, talleres y procesos
│   │   ├── AboutView.jsx      # Historia de Nicole y Sebastián
│   │   └── ContactView.jsx    # Formulario de contacto
│   ├── tests/
│   │   ├── setup.js           # Configuración de Vitest + jest-dom
│   │   ├── validation.test.js # Pruebas unitarias de validación de correos
│   │   ├── cartUtils.test.js  # Pruebas de lógica de la cesta
│   │   ├── ProductCard.test.jsx
│   │   ├── CartModal.test.jsx
│   │   ├── Header.test.jsx
│   │   ├── AuthModal.test.jsx
│   │   └── ContactView.test.jsx
│   ├── App.jsx                # Orquestador del estado global
│   ├── main.jsx               # Entry point con Bootstrap y estilos
│   └── index.css              # Reset base
├── index.html
├── vite.config.js             # Configuración de Vite y Vitest (jsdom)
└── package.json
```

---

## 🚀 Comandos de Ejecución

### 1. Iniciar servidor de desarrollo
```bash
npm run dev
```

### 2. Ejecutar suite de pruebas unitarias (Vitest)
```bash
npm test
```

Para mantener las pruebas en modo observador (*watch*):
```bash
npm run test:watch
```

### 3. Compilación para producción (Build)
```bash
npm run build
```

### 4. Análisis estático de código (Linter)
```bash
npm run lint
```

import { defineConfig } from '@playwright/test';

// La CI no define DATABASE_URL: el servidor e2e necesita un valor por defecto
// que apunte a la BD de tests que crea el servicio de PostgreSQL.
let databaseUrl = 'postgres://agency:agency@localhost:5432/agency_test';
if (typeof process.env.DATABASE_URL === 'string' && process.env.DATABASE_URL.length > 0) {
  databaseUrl = process.env.DATABASE_URL;
}

export default defineConfig({
  testDir: './tests/e2e',
  // Los tests comparten una sola BD de pruebas y limpian sus filas al terminar:
  // con workers en paralelo un test borra proyectos/conversas que otro está usando.
  workers: 1,
  use: {
    baseURL: 'http://localhost:3000',
  },
  webServer: {
    // La CI no ejecuta `npm run build`: el build se hace antes de arrancar Express,
    // que es quien sirve dist/client en el puerto que usa Playwright.
    command: 'npm run build && npm run start',
    url: 'http://localhost:3000',
    timeout: 120000,
    reuseExistingServer: !process.env.CI,
    // El objeto env sustituye al entorno del proceso: conservamos el resto.
    env: Object.assign({}, process.env, { DATABASE_URL: databaseUrl }),
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
  ],
});

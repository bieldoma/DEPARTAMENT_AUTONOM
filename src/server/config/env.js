try {
  process.loadEnvFile();
} catch (error) {
  // En CI las variables llegan por entorno; el archivo .env es opcional en local.
}

const portFromEnv = Number(process.env.PORT);
let port = 3000;
if (Number.isInteger(portFromEnv) && portFromEnv > 0) {
  port = portFromEnv;
}

let databaseUrl = '';
if (typeof process.env.DATABASE_URL === 'string') {
  databaseUrl = process.env.DATABASE_URL;
}

export const env = { port, databaseUrl };

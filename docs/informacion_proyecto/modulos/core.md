# Módulo core

## Responsabilidad

Base del servidor: configuración, conexión a PostgreSQL, migraciones, errores HTTP y arranque de Express.

## Especificación

- Un único proceso Node sirve la API REST (`/api/...`), el WebSocket y los archivos estáticos de la interfaz.
- Configuración por variables de entorno (`.env`), nunca en código.
- PostgreSQL obligatorio desde el sprint 1; migraciones SQL versionadas en `src/server/migrations/`.
- Errores HTTP con mensaje visible en catalán y código estable en inglés.
- Sin login: uso local, un solo usuario.

## Flujo

1. Arranque: lee configuración.
2. Conecta a PostgreSQL y aplica migraciones.
3. Levanta HTTP y WebSocket.

## Permisos

- Propietario: nada directo (solo a través de la API).
- Agentes: sin acceso al servidor.

## Estado actual

Sin implementar. Documentación base creada el 2026-12-19.

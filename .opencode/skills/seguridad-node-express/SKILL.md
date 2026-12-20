---
name: seguridad-node-express
description: Protege el backend Node.js 24 con Express 5, PostgreSQL 17 y WebSocket validando toda entrada, evitando inyección y XSS, resguardando secretos y sin filtrar errores internos; úsala al implementar o auditar rutas, middleware y configuración del servidor.
---

# Seguridad en Node.js y Express

## Objetivo

Mantener la superficie de ataque bajo control en el backend: entradas no confiables, consultas SQL, autenticación, cabeceras, errores, dependencias y secretos. Los fallos de seguridad son bloqueantes de cualquier tarea.

## Cuándo usar

- Al crear o modificar rutas, controladores, servicios, middleware, WebSocket, configuración o acceso a datos en `src/server`.
- Al revisar una tarea que toca autenticación, formularios, ficheros, terceros o variables de entorno.
- Al auditar respuestas de error, cabeceras, CORS o dependencias antes de cerrar un plan.

## Referencias

- [validacion-secretos.md](references/validacion-secretos.md) — validación de entradas, consultas parametrizadas, autorización básica y gestión de secretos. Consultar al escribir cualquier ruta o acceso a datos.
- [errores-dependencias.md](references/errores-dependencias.md) — errores seguros en catalán, cabeceras, CORS, CSP, límites, dependencias y permisos. Consultar al configurar middleware, manejar fallos o revisar paquetes.

## Reglas generales

- Tratar como no confiable todo lo que llega del cliente, de terceros o de un mensaje WebSocket: body, query, params, cabeceras, cookies, ficheros y eventos.
- Validar con listas permitidas de tipo, longitud, rango, formato y valores antes de usar el dato; rechazar lo inválido con 400 y mensaje claro en catalán.
- No aceptar `id`, `role`, `userId` ni permisos desde el cuerpo si deben salir de la sesión; evitar asignación masiva de campos.
- Toda consulta usa parámetros `$1`, `$2`; nunca concatenar valores. Tablas, columnas, orden o direcciones dinámicas salen de una lista blanca.
- Autenticar y autorizar cada ruta, recurso y mensaje WebSocket; comprobar propiedad del recurso y denegar por defecto.
- Escapar salida por contexto: Vue ya escapa texto; no usar `v-html` con datos no confiables y aplicar una CSP estricta.
- Cabeceras de seguridad activas: CSP, `X-Content-Type-Options: nosniff`, `frame-ancestors`, `Referrer-Policy` y HSTS en producción.
- CORS con orígenes permitidos explícitos; nunca `*` junto a credenciales. Limitar tamaño del cuerpo y aplicar rate limiting a login, escrituras y conexiones WS.
- Cookies de sesión `HttpOnly`, `Secure` en producción y `SameSite` adecuado; si la sesión va en cookie, proteger escrituras con token CSRF y validación de origen.
- Errores visibles en catalán, sin stack, SQL, rutas internas ni nombres de tablas. El detalle se registra en servidor con id de petición y sin secretos.
- Secretos solo en variables de entorno; `.env` fuera de git, plantilla `.env.example` con marcadores y ningún secreto en código, logs, frontend (`VITE_*` es público) ni `opencode.jsonc`.
- No añadir dependencias sin necesidad; revisar `npm audit --omit=dev`, lockfile y scripts de instalación.
- Probar los casos de abuso: entrada inválida, acceso sin sesión, recurso ajeno, intento de inyección, error interno sin fuga.

## Flujo de trabajo

1. Dibujar la frontera de confianza de cada flujo (HTTP, WS, terceros, ficheros, variables de entorno).
2. Validar la entrada; resolver identidad y permisos; ejecutar lógica y consultas parametrizadas.
3. Definir respuestas de éxito y error con estados correctos y textos catalanes.
4. Configurar cabeceras, CORS, límites y rate limiting en el middleware o servidor.
5. Revisar que logs y respuestas no contengan secretos ni trazas internas.
6. Escribir o revisar tests de seguridad y ejecutar `npm run test:backend`.
7. Si se ha expuesto un secreto, retirarlo, rotarlo y documentar el incidente sin copiar el valor.

## Errores típicos

- Confiar en validaciones del navegador o en tipos declarados en el cliente.
- Construir SQL con plantillas de texto usando valores de la petición.
- Devolver `error.stack` o `error.message` de excepciones no controladas.
- Usar CORS abierto con cookies o desactivar CSP con `unsafe-inline` sin necesidad.
- Registrar cuerpos completos, contraseñas, tokens o cabeceras de autorización.
- Guardar claves en `opencode.jsonc`, `.env` versionado o variables `VITE_*`.
- Proteger el botón en la interfaz pero dejar la ruta o el evento WS sin autorización.

## Criterios de calidad

- Cada entrada tiene validación explícita y cada recurso, autorización comprobada.
- Las pruebas incluyen al menos un caso inválido/no autorizado por flujo sensible.
- Las respuestas de error no revelan detalles internos y los logs permiten correlacionar con id.
- No hay secretos ni datos personales innecesarios en repositorio, respuestas, logs o informes.
- Dependencias y permisos están justificados y revisados antes de cerrar la tarea.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).

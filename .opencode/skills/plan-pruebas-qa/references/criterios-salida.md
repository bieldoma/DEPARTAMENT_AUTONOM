# Criterios de entrada y salida

## 1. Criterios de entrada (antes de ejecutar pruebas)

- [ ] El plan está aprobado en el checkpoint (`en curso`).
- [ ] La spec de la tarea está disponible y es la versión aprobada.
- [ ] El entorno de pruebas está listo: PostgreSQL accesible, dependencias instaladas, base de datos de test.
- [ ] El código a probar está en la rama del plan (`plan/NNN-nombre`).
- [ ] Si la tarea es de interfaz, la app arranca y la URL de prueba es conocida.
- [ ] Los datos de prueba se pueden sembrar/limpiar sin tocar datos reales.

Si falta un criterio de entrada, no se empieza a probar: se anota en el log y se avisa al orquestador.

## 2. Criterios de salida (para cerrar la tarea o el plan)

- [ ] Todos los casos de la matriz para los criterios de la tarea se han ejecutado.
- [ ] Los tests nuevos y la suite existente pasan en verde (`npm run test:backend` y `npm run test:e2e` cuando aplique).
- [ ] Todos los requisitos Must/Should de la matriz están verificados (o marcados Won't si el propietario lo aprobó).
- [ ] Cada bug corregido tiene su test de regresión.
- [ ] La CI de la rama está en verde.
- [ ] Existe log del tester con evidencias y, si hubo revisión, veredicto favorable del revisor.
- [ ] No hay fallos conocidos sin registrar en "Problemas y pendientes".

**Regla dura:** un plan no se marca `completado` ni se fusiona en `main` con la CI en rojo.

## 3. Evidencias en el log

En `logs_tester` (y en `logs_revisor` cuando corresponda) registra de forma breve:

```markdown
## Qué se hizo
- Backend: `npm run test:backend` — 18 tests, 18 en verde (incluye `T003-...` y `T001-...`).
- Cliente: Playwright MCP en `http://localhost:5173/projects`: enviado un encargo con nombre
  vacío y comprobado el error "El nom és obligatori"; sin errores de consola.

## Resultado
Criterio de aceptación: cumplido — `T003` pasa de extremo a extremo y la batería backend sigue en verde.
```

- Indica el comando exacto o la URL y los pasos dados en Playwright MCP.
- Resume el recuento (casos ejecutados / en verde / fallidos), no pegues la salida entera.
- Si algo falla: qué pasó, mensaje real, pasos para reproducirlo y número de intento.

## 4. Si falla una prueba

1. Registra en el log del intento: caso, datos usados, resultado esperado, resultado obtenido y pasos para reproducir.
2. `Resultado: Criterio de aceptación: no cumplido — <motivo>`.
3. Informa al orquestador; el implementador corrige o, si la tarea es de test, el tester ajusta el test si estaba mal escrito (explicándolo).
4. Un segundo fallo de la misma tarea activa al analista (ver gestión de delegación y bloqueos).
5. Si la prueba falla por un bug de la app: no se marca `hecha`; se corrige y se deja el test que lo cubre.

## 5. CI en rojo

- **Antes del merge:** no se fusiona; el orquestador reabre la tarea responsable y la rama del plan acumula la corrección con un commit nuevo.
- **Después del merge:** se informa al propietario; se corrige en un plan nuevo (el plan completado no se edita).
- La causa del rojo debe quedar en el log (test que falla, log del test o enlace al job de la CI).

## Errores típicos

- Ejecutar solo los tests nuevos y no la suite completa.
- Dar por bueno un fallo intermitente sin investigarlo ni anotarlo.
- Pasar a cierre con filas de la matriz "Pendiente".
- Testear "a mano" sin dejar evidencia de pasos y resultado.
- Interpretar "CI pasó antes del último push" como válido sin comprobar el commit actual.

## Criterios de calidad

- Entrada y salida comprobadas explícitamente.
- Evidencias breves, con comando/URL y recuento de resultados.
- Fallos con reproducción y número de intento.
- Cierre solo con CI verde en el commit de la rama y en `main`.

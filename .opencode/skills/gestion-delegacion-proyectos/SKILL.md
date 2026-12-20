---
name: gestion-delegacion-proyectos
description: Delega encargos verificables del CEO a los jefes de departamento (y del orquestador a los subagentes), hace seguimiento por evidencia, escala a los dos intentos fallidos y para en los bloqueos que decide el usuario; úsala al asignar o supervisar trabajo de un encargo.
---

# Gestión de delegación de proyectos

## Objetivo

Que cada encargo tenga un responsable claro, instrucciones completas y comprobables, seguimiento sin microgestión y una salida definida cuando algo falla: dos intentos → analista, bloqueo → decide el usuario.

## Referencias

| Archivo | Cuándo consultarlo |
| --- | --- |
| [references/delegacion-seguimiento.md](references/delegacion-seguimiento.md) | Al redactar un encargo, elegir departamento y registrar el seguimiento del progreso. |
| [references/escalado-bloqueos.md](references/escalado-bloqueos.md) | Tras un intento fallido, al escalar al analista o al gestionar un bloqueo o una aprobación pendiente. |

## Reglas generales

1. **El CEO delega en los jefes de departamento; cada jefe organiza y delega en sus subagentes.** El propietario encarga al CEO y decide; no distribuye tareas manualmente.
2. **Todo encargo lleva:** id, objetivo, spec (o referencia exacta), criterio de aceptación y nota previa (del analista o del intento anterior) si la hay. Sin estos campos no se delega.
3. **Un encargo, un responsable.** No se asigna el mismo trabajo a dos departamentos a la vez.
4. **Se delega en quien tiene la capacidad y el permiso:** análisis de mercado → Análisis; ideación e identidad → Creativo; código, BD e integraciones → Desarrollo; pruebas y revisión → Calidad; documentación y entregables → Entregas; Blender/Three.js/escenas → Diseño 3D. En el flujo opencode, el orquestador delega en el subagente que fija la spec (implementador, tester, revisor, analista, agente-phaser, agente-comfy).
5. **Seguimiento por evidencia**, no por suposiciones: se comprueba el estado, el log y el criterio de aceptación, no las promesas del delegado.
6. **No se salta ninguna aprobación:** gastos/pagos, credenciales sensibles, publicaciones externas, despliegues importantes, eliminaciones irreversibles y acciones que comprometan información o sistemas de clientes requieren autorización del propietario. Se registran como pendientes y se espera; no se delegan ni se simulan.
7. **No se cambia el alcance, la spec ni el criterio de aceptación** de un encargo en curso sin el ok del usuario; si hace falta, se para y se pregunta.
8. **No hacer el trabajo del delegado:** el CEO/orquestador planifica, asigna, verifica y cierra; no implementa ni revisa código por su cuenta.
9. **Cada delegado deja log** de su intervención según el formato del proyecto.

## Errores típicos

- Enviar "haz la landing" sin id, spec, criterio ni límites.
- Repartir el mismo archivo o tarea a dos departamentos.
- Aceptar "terminado" sin leer el log ni comprobar el criterio.
- Reintentar más de dos veces la misma tarea sin pasar por el analista.
- Decidir un bloqueo por el usuario en lugar de escalarlo.
- Ejecutar una acción sensible porque "el delegado ya lo hizo" o "urgía".
- Cambiar el criterio de aceptación a mitad de tarea para que cuadre.

## Criterios de calidad

- Todo encargo tiene id, objetivo, spec, criterio de aceptación y nota previa cuando corresponde.
- El responsable pertenece al departamento adecuado y tiene herramienta y permiso.
- La tabla de seguimiento refleja estado y última evidencia actualizada.
- Los fallos siguen la regla de dos intentos y los bloqueos llegan al usuario con opciones concretas.
- Ninguna acción sujeta a aprobación se ejecuta sin la autorización expresa del propietario.

## Reglas de código

- Todo el JavaScript que se escriba, revise o muestre como ejemplo (backend, frontend, scripts de Vue, tests o scripts auxiliares) debe cumplir `codigo-biel`: `"type": "module"`, imports de Node con prefijo `node:`, bucles `for`, funciones `function nombre() {}` y prohibición de `.find`, spread (`...`), `forEach`, arrow functions y operadores ternarios (`? :`).
- Antes de producir o revisar código, consulta [modulos-imports.md](../codigo-biel/references/modulos-imports.md), [bucles-funciones.md](../codigo-biel/references/bucles-funciones.md) y [prohibiciones-ejemplos.md](../codigo-biel/references/prohibiciones-ejemplos.md).

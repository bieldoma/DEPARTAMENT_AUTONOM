# Proyecto — AI Agency Office

## Objetivo

Agencia digital autónoma operada por agentes de IA con funciones empresariales reales. El propietario hace un encargo al CEO y la organización lo planifica, reparte, ejecuta, revisa y entrega. Combina una plataforma de gestión con una oficina virtual 2D pixel-art que refleja la actividad real. No es un chatbot con agentes.

## Usuarios

- **Propietario**: único usuario. Uso local en su máquina, sin login. Define objetivos, encarga, supervisa, aprueba acciones sensibles y decide.

## Niveles de la organización

| Nivel | Quién | Hace |
| --- | --- | --- |
| 1 | Propietario | Encarga, supervisa y decide. No distribuye tareas manualmente. |
| 2 | CEO / Director General | Interlocutor principal. Comprende el encargo, planifica, asigna a los jefes, supervisa, convoca reuniones, resuelve bloqueos y presenta entregables. |
| 3 | Departamentos (6) | Cada uno con un jefe que organiza y delega en subagentes. |

Departamentos: **Análisis** (mercado, competencia, requisitos, análisis funcional/técnico, documentación), **Creativo** (ideación, dirección creativa, identidad y brandbook, propuestas visuales), **Desarrollo** (frontend, backend, arquitectura, BD, integraciones, webs/apps, bugs), **Calidad** (pruebas, revisión de código, validación funcional y visual, verificación de entregables), **Entregas** (documentación, presentaciones, organización de archivos y de la entrega), **Diseño 3D** (modelado, escenas y objetos, experiencias interactivas, optimización/exportación con Blender y Three.js).

## Funcionalidades (MVP final)

- **Oficina virtual 2D pixel-art** (Phaser 3): despacho del CEO, espacios por departamento, puestos, salas de reuniones, mobiliario y personajes. Jefes siempre presentes; subagentes aparecen al ser asignados. Al seleccionar un agente se ve su identidad, departamento, especialidad, estado, proyecto, tarea, progreso, último mensaje, historial, resultados y comunicaciones.
- **Estados reales del agente**: disponible, trabajando, investigando, programando, diseñando, revisando, en reunión, esperando instrucciones, bloqueado, finalizado, error. Derivados de eventos del backend; sin animaciones aleatorias.
- **Reuniones internas**: objetivo, motivo, participantes, departamento, contexto, conversaciones, decisiones, conclusiones y tareas resultantes; visibles en la oficina y consultables.
- **Proyectos**: cliente, objetivos, requisitos, plan, tareas y subtareas, dependencias, prioridades, estados, progreso, reuniones, decisiones, documentos, resultados, entregables e historial.
- **Comunicación**: chat principal con el CEO (puerta de entrada) e inspección de mensajes entre agentes, informes, notificaciones e historial.
- **Clientes y servicios**: webs corporativas, landing pages, frontend, backend, formularios, integraciones, automatizaciones sencillas, identidad y propuestas creativas, recursos y experiencias 3D. Extensible a nuevos servicios.
- **Progreso por departamento**: mientras se detalla un encargo (p. ej. una web), el propietario ve lo que va produciendo cada departamento y el estado de cada uno. Puede pedir un cambio por prompt al CEO; el departamento afectado lo implementa.
- **Autonomía con límites**: autorización del propietario para gastos/pagos, credenciales sensibles, publicaciones externas, despliegues importantes, eliminaciones irreversibles y acciones que comprometan información o sistemas de clientes. Lista de acciones pendientes de aprobación.
- **Interfaz de gestión** (Vue 3, independiente de Phaser): dashboard, oficina virtual, chat CEO, proyectos, clientes, departamentos, agentes, tareas y planificación, reuniones, historial y actividad, notificaciones, documentación y entregables, configuración y autorizaciones.
- **Recursos visuales**: personajes, spritesheets, animaciones, tilesets, habitaciones, mobiliario, objetos y escenarios con ComfyUI local. Los agentes del departamento de Diseño usan el MCP Google Stitch para el brandbook y el diseño de la web.

## Idiomas

- Documentación: **español**.
- Interfaz de la app y errores visibles: **catalán**.
- Código e identificadores: **inglés**, con comentarios en español.

## Alcance de la primera iteración (sprint 1)

- Se declaran los agentes y se prueba el flujo completo de extremo a extremo, en backend y frontend.
- Flujo declarado: un prompt de empresa → landing page con 3D. En el sprint 1 no se ejecuta; su implementación real va en el sprint 2.
- La oficina virtual no se monta en el sprint 1, pero se documenta al 100%: departamentos, personajes y animaciones (reposo, mover, correr, hablar, typing, saludar, celebrar, dormir, interacción). En la primera versión construida solo se implementa el reposo de los 6 jefes; el resto queda para versiones posteriores.
- PostgreSQL y las autorizaciones se modelan e implementan desde el sprint 1.
- El MVP final se documenta al 100% y se trocea en sprints; cada sprint tiene su plan de cambio en `docs/planes/NNN-nombre/`.

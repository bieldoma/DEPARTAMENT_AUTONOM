<script setup>
// La versió ve del package.json: així no es desincronitza amb el build.
import packageInfo from '../../../package.json';

const repositoryUrl = 'https://github.com/bieldoma/DEPARTAMENT_AUTONOM';
// Només la ruta lògica: les credencials de connexió no es mostren a la interfícia.
const databasePath = 'localhost:5432 / agency';

const mcp = [
  { id: 'comfy-mcp', detail: 'Generació d’imatges amb ComfyUI local', status: 'Configurat' },
  { id: 'blender', detail: 'Modelatge i escenes 3D', status: 'Configurat' },
  { id: 'open-design', detail: 'Disseny i brandbook', status: 'Configurat' },
  { id: 'playwright', detail: 'Proves d’interfícia', status: 'Configurat' },
];
</script>

<template>
  <section class="vista" aria-labelledby="configuracio-titol">
    <h1 id="configuracio-titol">Configuració</h1>

    <section aria-labelledby="aplicacio-titol" class="targeta">
      <h2 id="aplicacio-titol">Aplicació</h2>
      <dl>
        <dt>Versió</dt>
        <dd>{{ packageInfo.version }}</dd>
        <dt>Repositori</dt>
        <dd><a :href="repositoryUrl" target="_blank" rel="noopener noreferrer">{{ repositoryUrl }}</a></dd>
      </dl>
      <p>Les credencials de connexió no es mostren per seguretat.</p>
    </section>

    <section aria-labelledby="mcp-titol" class="targeta">
      <h2 id="mcp-titol">Estat dels MCP</h2>
      <ul class="llista">
        <li v-for="servei in mcp" :key="servei.id">
          <strong>{{ servei.id }}</strong> — {{ servei.detail }}
          <span class="badge">{{ servei.status }}</span>
        </li>
      </ul>
      <p>Aquests MCP són eines dels agents d’IA; la interfícia no hi accedeix directament.</p>
    </section>

    <section aria-labelledby="bd-titol" class="targeta">
      <h2 id="bd-titol">Base de dades</h2>
      <dl>
        <dt>Ruta de PostgreSQL</dt>
        <dd>{{ databasePath }}</dd>
      </dl>
    </section>
  </section>
</template>

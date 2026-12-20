import express from 'express';

// shortcut: puerto fijo hasta que T002 conecte config/env.js
const port = 3000;
const app = express();

app.get('/', function onRoot(req, res) {
  res.send('AI Agency Office');
});

app.listen(port, function onListen() {
  console.log(`Servidor Express en http://localhost:${port}`);
});

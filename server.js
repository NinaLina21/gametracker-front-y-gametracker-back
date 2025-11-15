// server.js
const express = require('express' );
const cors = require('cors' );
const bodyParser = require('body-parser' );
const gamesRouter = require('./routes/games' );
const proxyRouter = require('./routes/proxy');
const sqlite3 = require('sqlite3').verbose();

const app = express ();
app.use(cors ());
app.use(bodyParser.json ());

// Rutas API
app.use('/api/games' , gamesRouter);
app.use('/api', proxyRouter);

// Ruta para comprobar servidor
app.get('/', (req,res) => res.json({ ok:true, msg:'GameTracker API corriendo'  }));

const PORT = process.env.PORT || 3000 ;
// migración segura: agregar columna image si falta
const migdb = new sqlite3.Database('./data.sqlite');
migdb.all('PRAGMA table_info(games)', [], (err, cols) => {
  if (!err) {
    const hasImage = Array.isArray(cols) && cols.some(c => c.name === 'image');
    if (!hasImage) {
      migdb.run('ALTER TABLE games ADD COLUMN image TEXT', [], () => {});
    }
  }
  migdb.close();
  app.listen(PORT, ()=> console.log(`API en http://localhost:${PORT} `));
});
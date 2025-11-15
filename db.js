// db.js - crea data.sqlite y tabla 'games' si no existe
const sqlite3 = require('sqlite3').verbose (); 
const db = new sqlite3.Database('./data.sqlite' ); 

db.serialize(() =>  { 
  db.run( `CREATE TABLE IF NOT EXISTS games ( 
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    title TEXT NOT NULL, 
    platform TEXT, 
    status TEXT,       -- e.g. "playing","to-play","played" 
    progress INTEGER,  -- 0-100 
    notes TEXT 
  )` ); 
  console.log('DB inicializada: data.sqlite (tabla games)' ); 
  db.all('PRAGMA table_info(games)', [], (err, cols) => { 
    if (err) return; 
    const hasImage = Array.isArray(cols) && cols.some(c => c.name === 'image'); 
    if (!hasImage) { 
      db.run('ALTER TABLE games ADD COLUMN image TEXT', [], (e) => { 
        if (!e) console.log('Columna image agregada a games'); 
      }); 
    } 
  }); 
}); 

db.close ();
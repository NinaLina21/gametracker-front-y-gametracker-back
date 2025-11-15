// routes/games.js
const express = require('express' ); 
const router = express.Router (); 
const sqlite3 = require('sqlite3').verbose (); 
const DBPATH = './data.sqlite' ; 

function withDB(fn ){ 
  const db = new sqlite3.Database(DBPATH ); 
  fn (db); 
  db.close (); 
} 

// GET /api/games  -> listar todos 
router.get('/', (req,res ) => { 
  withDB(db  => { 
    db.all('SELECT * FROM games ORDER BY id DESC', [], (err, rows ) => { 
      if (err) return res.status(500).json({error: err.message }); 
      res.json (rows); 
    }); 
  }); 
}); 

// GET /api/games/:id -> obtener 1 
router.get('/:id', (req,res ) => { 
  const id = req.params.id ; 
  withDB(db  => { 
    db.get('SELECT * FROM games WHERE id = ?', [id], (err,row ) => { 
      if (err) return res.status(500).json({error: err.message }); 
      if (!row) return res.status(404).json({error: 'No encontrado' }); 
      res.json (row); 
    }); 
  }); 
}); 

// POST /api/games -> crear 
router.post('/', (req,res ) => { 
  const { title, platform, status='to-play', progress=0, notes='', image='' } = req.body ; 
  withDB(db  => { 
    const sql = 'INSERT INTO games (title, platform, status, progress, notes, image) VALUES (?,?,?,?,?,?)' ; 
    db.run(sql, [title, platform, status, progress, notes, image], function(err ){ 
      if (err) return res.status(500).json({error: err.message }); 
      res.status(201).json({ id: this.lastID , title, platform, status, progress, notes, image }); 
    }); 
  }); 
}); 

// PUT /api/games/:id -> actualizar 
router.put('/:id', (req,res ) => { 
  const id = req.params.id ; 
  const { title, platform, status, progress, notes, image } = req.body ; 
  withDB(db  => { 
    const sql = `UPDATE games SET title=?, platform=?, status=?, progress=?, notes=?, image=? WHERE id=?` ; 
    db.run(sql, [title, platform, status, progress, notes, image, id], function(err ){ 
      if (err) return res.status(500).json({error: err.message }); 
      if (this.changes === 0) return res.status(404).json({error:'No encontrado' }); 
      res.json({ updated: true  }); 
    }); 
  }); 
}); 

// DELETE /api/games/:id -> borrar 
router.delete('/:id', (req,res ) => { 
  const id = req.params.id ; 
  withDB(db  => { 
    db.run('DELETE FROM games WHERE id = ?', [id], function(err ){ 
      if (err) return res.status(500).json({error: err.message }); 
      if (this.changes === 0) return res.status(404).json({error: 'No encontrado' }); 
      res.json({ deleted: true  }); 
    }); 
  }); 
}); 

module.exports  = router;
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'educando.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        
        // Estructurar modelo de datos para Solicitud
        db.run(`CREATE TABLE IF NOT EXISTS solicitudes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            centro_costos TEXT NOT NULL,
            item TEXT NOT NULL,
            cantidad INTEGER NOT NULL,
            monto_estimado REAL NOT NULL,
            estado TEXT DEFAULT 'PENDIENTE',
            fecha TEXT DEFAULT CURRENT_TIMESTAMP,
            justificacion_rechazo TEXT
        )`);
    }
});

module.exports = db;

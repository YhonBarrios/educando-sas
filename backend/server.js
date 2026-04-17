const express = require('express');
const cors = require('cors');
const app = express();
const db = require('./db');
app.use(cors());
app.use(express.json());

// Obtener todas las solicitudes
app.get('/solicitudes', (req, res) => {
    db.all("SELECT * FROM solicitudes ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({error: err.message});
        res.json(rows);
    });
});

// Crear una nueva solicitud (HU-COM-001)
app.post('/solicitudes', (req, res) => {
    const { centro_costos, item, cantidad, monto_estimado } = req.body;
    if (!centro_costos || !item || !cantidad || !monto_estimado) {
        return res.status(400).json({error: "Campos faltantes: centro_costos, item, cantidad, monto_estimado obligatorios"});
    }
    
    db.run(
        `INSERT INTO solicitudes (centro_costos, item, cantidad, monto_estimado) VALUES (?, ?, ?, ?)`,
        [centro_costos, item, cantidad, monto_estimado],
        function (err) {
            if (err) return res.status(500).json({error: err.message});
            res.status(201).json({id: this.lastID, message: "Solicitud de compra creada exitosamente"});
        }
    );
});

// Aprobar o Rechazar Solicitud (HU-COM-002)
app.patch('/solicitudes/:id', (req, res) => {
    const { id } = req.params;
    const { estado, justificacion_rechazo } = req.body;
    
    if (estado === 'REJECTED' && !justificacion_rechazo) {
        return res.status(400).json({error: "La justificación es obligatoria para rechazar."});
    }

    // Trigger de escalamiento
    db.get("SELECT monto_estimado FROM solicitudes WHERE id = ?", [id], (err, row) => {
        if (err || !row) return res.status(404).json({error: "Solicitud no encontrada"});
        
        let finalStatus = estado;
        if (estado === 'APPROVED' && row.monto_estimado > 5000000) {
            finalStatus = 'REQUIRES_FINANCES';
        }

        db.run(
            `UPDATE solicitudes SET estado = ?, justificacion_rechazo = ? WHERE id = ?`,
            [finalStatus, justificacion_rechazo || null, id],
            function (err) {
                if (err) return res.status(500).json({error: err.message});
                res.json({ message: "Estado de la solicitud actualizado." });
            }
        );
    });
});

app.listen(3001, () => console.log('Backend on 3001'));

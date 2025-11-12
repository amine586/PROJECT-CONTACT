const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const pdfkit = require('pdfkit');
const fs = require('fs');
const app = express();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const json2csv = require('json2csv').parse;
const excel = require('exceljs');
const path = require('path');
require('dotenv').config();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'contact_form'
});

db.connect(err => {
    if (err) {
        console.error('Erreur de connexion à la base de données:', err);
        return;
    }
    console.log('Connecté à la base de données MySQL');
});

// Middleware d'authentification
const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Accès refusé' });
    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified;
        next();
    } catch (err) {
        res.status(400).json({ error: 'Token invalide' });
    }
};

// Routes de gestion des utilisateurs
app.post('/api/register', async (req, res) => {
    const { username, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = 'INSERT INTO users (username, password, role) VALUES (?, ?, ?)';
    db.query(sql, [username, hashedPassword, role], (err, result) => {
        if (err) {
            console.error('Erreur lors de l\'inscription:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
        res.status(201).json({ message: 'Utilisateur créé avec succès' });
    });
});

app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    const sql = 'SELECT * FROM users WHERE username = ?';
    db.query(sql, [username], async (err, results) => {
        if (err) {
            console.error('Erreur lors de la connexion:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
        if (results.length === 0) return res.status(401).json({ error: 'Identifiants incorrects' });

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: 'Identifiants incorrects' });

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET);
        res.json({ token });
    });
});

app.get('/api/users', authMiddleware, (req, res) => {
    const sql = 'SELECT id, username, role FROM users';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Erreur lors de la récupération des utilisateurs:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
        res.status(200).json(results);
    });
});

app.put('/api/users/:id', authMiddleware, (req, res) => {
    const { id } = req.params;
    const { username, role } = req.body;
    const sql = 'UPDATE users SET username = ?, role = ? WHERE id = ?';
    db.query(sql, [username, role, id], (err, result) => {
        if (err) {
            console.error('Erreur lors de la modification de l\'utilisateur:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
        res.status(200).json({ message: 'Utilisateur modifié avec succès' });
    });
});

app.delete('/api/users/:id', authMiddleware, (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM users WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Erreur lors de la suppression de l\'utilisateur:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
        res.status(200).json({ message: 'Utilisateur supprimé avec succès' });
    });
});

// Routes pour les messages
app.post('/api/contact', (req, res) => {
    const { nom, prenom, email, message, telephone } = req.body;
    const sql = 'INSERT INTO messages (nom, prenom, email, message, telephone) VALUES (?, ?, ?, ?, ?)';
    db.query(sql, [nom, prenom, email, message, telephone], (err, result) => {
        if (err) {
            console.error('Erreur lors de l\'insertion du message:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
        res.status(201).json({ message: 'Message envoyé avec succès' });
    });
});

app.get('/api/messages', (req, res) => {
    const searchTerm = req.query.searchTerm || '';
    const sql = `SELECT * FROM messages 
                 WHERE nom LIKE ? 
                    OR prenom LIKE ? 
                    OR email LIKE ? 
                    OR message LIKE ? 
                    OR telephone LIKE ? 
                 ORDER BY id DESC`;

    const searchPattern = `%${searchTerm}%`;

    db.query(sql, [searchPattern, searchPattern, searchPattern, searchPattern, searchPattern], (err, results) => {
        if (err) {
            console.error('Erreur lors de la récupération des messages:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
        res.status(200).json(results);
    });
});

app.delete('/api/messages/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM messages WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Erreur lors de la suppression du message:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
        res.status(200).json({ message: 'Message supprimé avec succès' });
    });
});

app.put('/api/messages/:id', (req, res) => {
    const { id } = req.params;
    const { nom, prenom, email, message, telephone } = req.body;
    const sql = 'UPDATE messages SET nom = ?, prenom = ?, email = ?, message = ?, telephone = ? WHERE id = ?';
    db.query(sql, [nom, prenom, email, message, telephone, id], (err, result) => {
        if (err) {
            console.error('Erreur lors de la modification du message:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
        res.status(200).json({ message: 'Message modifié avec succès' });
    });
});

app.get('/api/messages/pdf', authMiddleware, (req, res) => {
    const doc = new pdfkit();
    doc.fontSize(18).text('Liste des Messages', { align: 'center' });
    doc.moveDown();

    const sql = 'SELECT * FROM messages ORDER BY id DESC';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Erreur lors de la récupération des messages:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
        results.forEach(message => {
            doc.fontSize(12).text(`ID: ${message.id}`, { continued: true });
            doc.fontSize(12).text(`Nom: ${message.nom}`, { continued: true });
            doc.fontSize(12).text(`Prénom: ${message.prenom}`, { continued: true });
            doc.fontSize(12).text(`Email: ${message.email}`, { continued: true });
            doc.fontSize(12).text(`Téléphone: ${message.telephone}`, { continued: true });
            doc.fontSize(12).text(`Message: ${message.message}`);
            doc.moveDown();
        });
        doc.end();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=messages.pdf');
        doc.pipe(res);
    });
});

// Exportation CSV
app.get('/api/messages/export/csv', (req, res) => {
    const sql = 'SELECT * FROM messages';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Erreur lors de l\'exportation CSV:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
        const csv = json2csv(results);
        res.header('Content-Type', 'text/csv');
        res.attachment('messages.csv');
        res.send(csv);
    });
});

// Exportation Excel
app.get('/api/messages/export/excel', (req, res) => {
    const sql = 'SELECT * FROM messages';
    db.query(sql, async (err, results) => {
        if (err) {
            console.error('Erreur lors de l\'exportation Excel:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
        const workbook = new excel.Workbook();
        const worksheet = workbook.addWorksheet('Messages');
        worksheet.columns = [
            { header: 'ID', key: 'id' },
            { header: 'Nom', key: 'nom' },
            { header: 'Prénom', key: 'prenom' },
            { header: 'Email', key: 'email' },
            { header: 'Téléphone', key: 'telephone' },
            { header: 'Message', key: 'message' }
        ];
        worksheet.addRows(results);
        const filePath = path.join(__dirname, 'messages.xlsx');
        await workbook.xlsx.writeFile(filePath);
        res.download(filePath, 'messages.xlsx', () => {
            fs.unlinkSync(filePath);
        });
    });
});

// Port d'écoute
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Serveur en cours d'exécution sur le port ${PORT}`);
});

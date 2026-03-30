// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { analyseerGesprek } = require('./aiService');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// De primaire analyse-route
app.post('/api/analyse', async (req, res) => {
    try {
        const { transcriptie } = req.body;

        if (!transcriptie || transcriptie.trim() === '') {
            return res.status(400).json({ error: 'Geen transcriptie aangeleverd voor analyse.' });
        }

        console.log('Nieuwe analyse-aanvraag ontvangen. Lengte transcriptie:', transcriptie.length, 'karakters.');

        const analyseResultaat = await analyseerGesprek(transcriptie);
        res.json(analyseResultaat);

    } catch (error) {
        console.error('❌ Fout in /api/analyse:', error);
        res.status(500).json({ error: 'Er is een serverfout opgetreden bij het analyseren van het gesprek.' });
    }
});

// Start de server
app.listen(PORT, () => {
    console.log(`✅ Care+ Backend is succesvol gestart en luistert op http://localhost:${PORT}`);
});
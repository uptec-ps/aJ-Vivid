import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRoutes from './routes/api.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Statische Dateien aus Frontend-Dist servieren
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// API Routes
app.use('/api', apiRoutes);

// SPA-Fallback für Vue Router
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  }
});

app.listen(PORT, () => {
  console.log(`🚀 appleJuice Vivid läuft auf http://localhost:${PORT}`);
});

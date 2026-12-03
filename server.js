import express from 'express';
import pool from './models/database.js';
import jobsRouter from './routes/jobs.js';
import authRouter from './routes/auth.js';
import { requireLogin } from './middleware/auth.js';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

const publicFolder = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    'public'
);

// Require login before serving the dashboard
app.get('/dashboard.html', requireLogin, (req, res) => {
    res.sendFile(path.join(publicFolder, 'dashboard.html'));
});

app.use(express.static(publicFolder));

try{
    await pool.query('SELECT NOW()');
    console.log('Database connected successfully!')

}
catch(error){
    console.error('Database connection failed: ', error.message);
}


app.use('/api/jobs', requireLogin, jobsRouter);
app.use('/api/auth', authRouter);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
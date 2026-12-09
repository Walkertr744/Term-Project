import express from 'express';
import pool from './models/database.js';
import jobsRouter from './routes/jobs.js';
import authRouter from './routes/auth.js';
import employeesRouter from './routes/employees.js';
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


app.get('/employees.html', requireLogin, (req, res) => {

    if (req.user.can_add_employees !== true) {
        return res.status(403).send(
            'Access denied. You do not have permission to manage employees.'
        );
    }

    res.sendFile(path.join(publicFolder, 'employees.html'));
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
app.use('/api/employees', employeesRouter);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
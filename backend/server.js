const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const app = express();



app.use(cors({
    origin: [
        'http://localhost:3000',
        'https://cosmic-cobbler-c9c65d.netlify.app',  // We'll update this later with YOUR Netlify URL
        process.env.FRONTEND_URL  // Allow dynamic frontend URL
    ].filter(Boolean),  // Remove undefined values
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ===================== DATABASE ===================== */

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,  // ← Add this line
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

/* ===================== ROUTES ===================== */

// Health check
app.get('/', (req, res) => {
    res.json({ message: 'Authentication API is running' });
});

/* ---------- SIGN UP ---------- */
app.post('/api/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters'
            });
        }

        const checkQuery = 'SELECT id FROM users WHERE email = ?';
        db.query(checkQuery, [email], async (err, result) => {
            if (err) return res.status(500).json({ success: false });

            if (result.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Email already exists'
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const insertQuery =
                'INSERT INTO users (name, email, password) VALUES (?, ?, ?)';

            db.query(
                insertQuery,
                [name, email, hashedPassword],
                (err, data) => {
                    if (err) {
                        return res.status(500).json({
                            success: false,
                            message: 'Signup failed'
                        });
                    }

                    const token = jwt.sign(
                        { id: data.insertId, email },
                        process.env.JWT_SECRET,
                        { expiresIn: '24h' }
                    );

                    res.status(201).json({
                        success: true,
                        token,
                        user: { id: data.insertId, name, email }
                    });
                }
            );
        });
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

/* ---------- LOGIN ---------- */
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false });
    }

    const query = 'SELECT * FROM users WHERE email = ?';

    db.query(query, [email], async (err, result) => {
        if (err || result.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const user = result[0];
        const validPassword = await bcrypt.compare(password, user.password);

        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        });
    });
});

/* ---------- AUTH MIDDLEWARE ---------- */
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(403).json({ success: false });
    }

    const token = authHeader.split(' ')[1];

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).json({ success: false });
        }

        req.userId = decoded.id;
        next();
    });
};

/* ---------- PROFILE ---------- */
app.get('/api/profile', verifyToken, (req, res) => {
    const query =
        'SELECT id, name, email, created_at FROM users WHERE id = ?';

    db.query(query, [req.userId], (err, result) => {
        if (err || result.length === 0) {
            return res.status(404).json({ success: false });
        }

        res.json({ success: true, user: result[0] });
    });
});

/* ===================== SERVER ===================== */

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
    console.log(`Server running on port ${PORT}`)
);

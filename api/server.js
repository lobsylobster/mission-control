const express = require('express');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

const pool = new Pool({
  host: process.env.DB_HOST || '192.168.178.23',
  port: process.env.DB_PORT || 49158,
  database: process.env.DB_NAME || 'missioncontrol',
  user: process.env.DB_USER || 'lobsy_user',
  password: process.env.DB_PASSWORD || 'L0bsyUser4u!',
});

// GET all tasks
app.get('/api/tasks', async (req, res) => {
  try {
    const { status, agent_id, priority } = req.query;
    let query = 'SELECT * FROM tasks WHERE 1=1';
    const params = [];
    if (status) {
      query += ' AND status = $' + (params.length + 1);
      params.push(status);
    }
    if (agent_id) {
      query += ' AND agent_id = $' + (params.length + 1);
      params.push(agent_id);
    }
    if (priority) {
      query += ' AND priority = $' + (params.length + 1);
      params.push(priority);
    }
    query += ' ORDER BY created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST new task
app.post('/api/tasks', async (req, res) => {
  try {
    const { title, description, agent_id, priority, tags } = req.body;
    const result = await pool.query(
      'INSERT INTO tasks (title, description, agent_id, priority, tags) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [title, description || '', agent_id || 'unassigned', priority || 'medium', JSON.stringify(tags || [])]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH task status
app.patch('/api/tasks/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await pool.query(
      'UPDATE tasks SET status = $1 WHERE task_id = $2 RETURNING *',
      [status, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET agents
app.get('/api/agents', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM agents');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));

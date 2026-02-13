const express = require('express');
const { Pool } = require('pg');
const { execFile } = require('child_process');
const { promisify } = require('util');
require('dotenv').config();

const execFileAsync = promisify(execFile);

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

// Himalaya CLI path
const HIMALAYA_BIN = process.env.HIMALAYA_BIN || `${process.env.HOME}/.local/bin/himalaya`;

// ===== TASK API =====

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

// ===== EMAIL API =====

// GET email list
app.get('/api/emails', async (req, res) => {
  try {
    const { stdout } = await execFileAsync(HIMALAYA_BIN, [
      'envelope', 
      'list',
      '--output', 'json',
      '--max-width', '9999'
    ], {
      env: {
        ...process.env,
        HOME: process.env.HOME
      },
      maxBuffer: 10 * 1024 * 1024 // 10MB buffer
    });
    
    const emails = JSON.parse(stdout);
    
    // Transform Himalaya format to our format
    const transformedEmails = emails.map(email => ({
      id: email.id,
      from: email.from || 'Unknown',
      subject: email.subject || '(no subject)',
      date: email.date || new Date().toISOString(),
      flags: email.flags || []
    }));
    
    res.json({ emails: transformedEmails });
  } catch (err) {
    console.error('Himalaya list error:', err);
    res.status(500).json({ 
      error: 'Failed to fetch emails',
      details: err.message 
    });
  }
});

// GET single email
app.get('/api/emails/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { stdout } = await execFileAsync(HIMALAYA_BIN, [
      'message',
      'read',
      id,
      '--output', 'json'
    ], {
      env: {
        ...process.env,
        HOME: process.env.HOME
      },
      maxBuffer: 10 * 1024 * 1024 // 10MB buffer
    });
    
    // Himalaya returns the email as a plain text string, not JSON
    const rawEmail = JSON.parse(stdout);
    
    // Parse the email headers and body
    const lines = rawEmail.split('\n');
    let from = '';
    let to = '';
    let cc = '';
    let subject = '';
    let bodyStart = 0;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.startsWith('From: ')) {
        from = line.substring(6);
      } else if (line.startsWith('To: ')) {
        to = line.substring(4);
      } else if (line.startsWith('Cc: ')) {
        cc = line.substring(4);
      } else if (line.startsWith('Subject: ')) {
        subject = line.substring(9);
      } else if (line.trim() === '') {
        // Empty line marks end of headers
        bodyStart = i + 1;
        break;
      }
    }
    
    const body = lines.slice(bodyStart).join('\n').trim();
    
    const email = {
      id: id,
      from: from || 'Unknown',
      to: to || '',
      cc: cc || '',
      subject: subject || '(no subject)',
      date: new Date().toISOString(), // We don't have date in the raw format
      body: body
    };
    
    res.json(email);
  } catch (err) {
    console.error('Himalaya read error:', err);
    res.status(500).json({ 
      error: 'Failed to fetch email',
      details: err.message 
    });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));

const express = require('express');
const cors = require('cors');
const Imap = require('node-imap');
const { simpleParser } = require('mailparser');
const crypto = require('crypto');
const fs = require('fs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Load encryption key
let ENCRYPTION_KEY;
try {
  const envEncryption = fs.readFileSync('.env.encryption', 'utf8');
  ENCRYPTION_KEY = envEncryption.match(/ENCRYPTION_KEY=(.+)/)[1];
} catch (error) {
  console.error('❌ Failed to load encryption key:', error.message);
  process.exit(1);
}

// Middleware
app.use(cors());
app.use(express.json());

// ===== ENCRYPTION HELPERS =====

function decryptPassword(encryptedData) {
  const key = Buffer.from(ENCRYPTION_KEY, 'hex');
  const parts = encryptedData.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const encrypted = parts[1];
  
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

async function getEmailCredentials(emailAddress) {
  const result = await db.query(
    'SELECT * FROM email_credentials WHERE email_address = $1',
    [emailAddress]
  );
  
  if (result.rows.length === 0) {
    throw new Error('Email credentials not found');
  }
  
  const creds = result.rows[0];
  
  return {
    email: creds.email_address,
    password: decryptPassword(creds.encrypted_password),
    imap_host: creds.imap_host,
    imap_port: creds.imap_port,
    imap_secure: creds.imap_secure,
    smtp_host: creds.smtp_host,
    smtp_port: creds.smtp_port,
    smtp_secure: creds.smtp_secure
  };
}

// ===== IMAP HELPERS =====

function createImapConnection(credentials) {
  return new Imap({
    user: credentials.email,
    password: credentials.password,
    host: credentials.imap_host,
    port: credentials.imap_port,
    tls: credentials.imap_secure,
    tlsOptions: { rejectUnauthorized: false }
  });
}

function openInbox(imap) {
  return new Promise((resolve, reject) => {
    imap.openBox('INBOX', true, (err, box) => {
      if (err) reject(err);
      else resolve(box);
    });
  });
}

function fetchEmails(imap, limit = 50) {
  return new Promise((resolve, reject) => {
    imap.search(['ALL'], (err, results) => {
      if (err) {
        reject(err);
        return;
      }
      
      if (!results || results.length === 0) {
        resolve([]);
        return;
      }
      
      // Get last N emails
      const emailIds = results.slice(-limit);
      
      const fetch = imap.fetch(emailIds, {
        bodies: 'HEADER.FIELDS (FROM TO SUBJECT DATE)',
        struct: true
      });
      
      const emails = [];
      
      fetch.on('message', (msg, seqno) => {
        let header = '';
        let uid = null;
        
        msg.on('body', (stream) => {
          stream.on('data', (chunk) => {
            header += chunk.toString('utf8');
          });
        });
        
        msg.once('attributes', (attrs) => {
          uid = attrs.uid;
        });
        
        msg.once('end', () => {
          const parsed = Imap.parseHeader(header);
          emails.push({
            id: uid,
            seqno: seqno,
            from: parsed.from ? parsed.from[0] : '',
            to: parsed.to ? parsed.to[0] : '',
            subject: parsed.subject ? parsed.subject[0] : '',
            date: parsed.date ? parsed.date[0] : ''
          });
        });
      });
      
      fetch.once('error', reject);
      
      fetch.once('end', () => {
        resolve(emails.sort((a, b) => b.id - a.id));
      });
    });
  });
}

function fetchEmailById(imap, uid) {
  return new Promise((resolve, reject) => {
    const fetch = imap.fetch([uid], {
      bodies: '',
      struct: true
    });
    
    let emailData = '';
    
    fetch.on('message', (msg) => {
      msg.on('body', (stream) => {
        stream.on('data', (chunk) => {
          emailData += chunk.toString('utf8');
        });
      });
      
      msg.once('end', async () => {
        try {
          const parsed = await simpleParser(emailData);
          resolve({
            id: uid,
            from: parsed.from?.text || '',
            to: parsed.to?.text || '',
            subject: parsed.subject || '',
            date: parsed.date || '',
            text: parsed.text || '',
            html: parsed.html || '',
            headers: parsed.headers
          });
        } catch (error) {
          reject(error);
        }
      });
    });
    
    fetch.once('error', reject);
  });
}

// ===== API ENDPOINTS =====

// GET /api/emails - List emails
app.get('/api/emails', async (req, res) => {
  let imap;
  
  try {
    console.log('Fetching emails...');
    
    const credentials = await getEmailCredentials('lobsy@gruuf.de');
    imap = createImapConnection(credentials);
    
    imap.once('ready', async () => {
      try {
        await openInbox(imap);
        const emails = await fetchEmails(imap, 50);
        
        imap.end();
        res.json(emails);
      } catch (error) {
        console.error('Error fetching emails:', error);
        imap.end();
        res.status(500).json({ 
          error: 'Failed to fetch emails', 
          details: error.message 
        });
      }
    });
    
    imap.once('error', (err) => {
      console.error('IMAP connection error:', err);
      res.status(500).json({ 
        error: 'IMAP connection failed', 
        details: err.message 
      });
    });
    
    imap.connect();
  } catch (error) {
    console.error('Error:', error);
    if (imap) imap.end();
    res.status(500).json({ 
      error: 'Failed to connect to email server', 
      details: error.message 
    });
  }
});

// GET /api/emails/:id - Get single email
app.get('/api/emails/:id', async (req, res) => {
  let imap;
  
  try {
    const emailId = parseInt(req.params.id);
    console.log('Fetching email:', emailId);
    
    const credentials = await getEmailCredentials('lobsy@gruuf.de');
    imap = createImapConnection(credentials);
    
    imap.once('ready', async () => {
      try {
        await openInbox(imap);
        const email = await fetchEmailById(imap, emailId);
        
        imap.end();
        res.json(email);
      } catch (error) {
        console.error('Error fetching email:', error);
        imap.end();
        res.status(500).json({ 
          error: 'Failed to fetch email', 
          details: error.message 
        });
      }
    });
    
    imap.once('error', (err) => {
      console.error('IMAP connection error:', err);
      res.status(500).json({ 
        error: 'IMAP connection failed', 
        details: err.message 
      });
    });
    
    imap.connect();
  } catch (error) {
    console.error('Error:', error);
    if (imap) imap.end();
    res.status(500).json({ 
      error: 'Failed to connect to email server', 
      details: error.message 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Mission Control API server running on port ${PORT}`);
  console.log(`Email endpoints available at /api/emails`);
  console.log(`Using encrypted IMAP credentials from database`);
});

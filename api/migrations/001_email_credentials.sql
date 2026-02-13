-- Email credentials table with encrypted passwords
CREATE TABLE IF NOT EXISTS email_credentials (
  id SERIAL PRIMARY KEY,
  email_address VARCHAR(255) UNIQUE NOT NULL,
  encrypted_password TEXT NOT NULL,
  imap_host VARCHAR(255) NOT NULL,
  imap_port INTEGER NOT NULL,
  imap_secure BOOLEAN NOT NULL,
  smtp_host VARCHAR(255) NOT NULL,
  smtp_port INTEGER NOT NULL,
  smtp_secure BOOLEAN NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_email_address ON email_credentials(email_address);

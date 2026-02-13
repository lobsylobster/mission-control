# Mission Control Deployment Guide

## Prerequisites

1. **Node.js** (v14 or higher)
2. **PostgreSQL** database
3. **Himalaya CLI** (for email integration)

## Initial Setup

### 1. Environment Configuration

Copy the example environment file and configure it:

```bash
cp .env.example .env
```

Edit `.env` and set your actual values:
- `DB_PASSWORD`: Your PostgreSQL password
- Other variables are pre-configured for the current setup

### 2. Himalaya Email Configuration

Himalaya requires a configuration file at `~/.config/himalaya/config.toml`.

**Create the config file:**

```bash
mkdir -p ~/.config/himalaya
nano ~/.config/himalaya/config.toml
```

**Add the following configuration:**

```toml
[accounts.lobsy]
default = true
email = "lobsy@gruuf.de"

[accounts.lobsy.imap]
host = "mail.manitu.de"
port = 993
login = "lobsy@gruuf.de"
passwd.cmd = "echo 'YOUR_EMAIL_PASSWORD_HERE'"

[accounts.lobsy.smtp]
host = "mail.manitu.de"
port = 465
login = "lobsy@gruuf.de"
passwd.cmd = "echo 'YOUR_EMAIL_PASSWORD_HERE'"
```

**Important:** Replace `YOUR_EMAIL_PASSWORD_HERE` with the actual password.

**Alternative (more secure):** Use a password manager or encrypted storage:

```toml
passwd.cmd = "pass show email/lobsy@gruuf.de"
```

### 3. Install Dependencies

```bash
cd /home/node/mission-control/api
npm install
```

### 4. Test Himalaya

Verify email access works:

```bash
~/.local/bin/himalaya envelope list
```

## Deployment

### 1. Copy Files

Frontend files:
```bash
cp /home/node/mission-control/html/* /home/node/mission-control/html/
```

Backend files:
```bash
cp /home/node/mission-control/api/* /home/node/mission-control/api/
```

### 2. Restart API Server

```bash
# If using systemd service
sudo systemctl restart mission-control

# If running manually
cd /home/node/mission-control/api
pkill -f "node server.js"
nohup node server.js > ../logs/api.log 2>&1 &
```

### 3. Verify

Check API is running:
```bash
curl http://localhost:3001/api/emails
```

Check logs:
```bash
tail -f /home/node/mission-control/logs/api.log
```

## Git Repository

The project is hosted at: https://github.com/lobsylobster/agent-dashboard

### Committing Changes

**NEVER commit sensitive files:**
- `.env` (contains database passwords)
- `~/.config/himalaya/config.toml` (contains email passwords)

These are excluded via `.gitignore`.

**To commit and push:**

```bash
cd /home/node/mission-control
git add .
git commit -m "Add navigation sidebar and LobsyMail integration"
git push origin main
```

## Security Notes

1. **Credential Storage:**
   - Database passwords → `.env` file (not in Git)
   - Email passwords → `~/.config/himalaya/config.toml` (not in Git)
   - Both files should be readable only by the user: `chmod 600`

2. **API Access:**
   - The API currently allows all origins (CORS: *)
   - Consider restricting this in production

3. **Email Access:**
   - Himalaya stores credentials locally
   - Ensure the server has proper file permissions

## Troubleshooting

### Email Loading Fails

1. Check Himalaya config:
   ```bash
   cat ~/.config/himalaya/config.toml
   ```

2. Test Himalaya directly:
   ```bash
   ~/.local/bin/himalaya envelope list
   ```

3. Check API logs:
   ```bash
   tail -f /home/node/mission-control/logs/api.log
   ```

### API Not Starting

1. Check if port 3001 is in use:
   ```bash
   lsof -i :3001
   ```

2. Check environment variables:
   ```bash
   cd /home/node/mission-control/api
   node -e "require('dotenv').config(); console.log(process.env)"
   ```

### Database Connection Issues

1. Verify PostgreSQL is running:
   ```bash
   psql -h 192.168.178.23 -p 49158 -U lobsy_user -d missioncontrol
   ```

2. Check `.env` file has correct credentials

## Features

### Navigation

- **Dashboard**: Kanban board view for agent tasks
- **LobsyMail**: Email inbox viewer for lobsy@gruuf.de
- **OpenClaw Dashboard**: Link to OpenClaw at http://192.168.178.23:18789/

### LobsyMail View

- Lists emails from Lobsy's mailbox
- Click an email to view full content
- Shows: subject, sender, date, message body
- Split view: email list (1/3) + email detail (2/3)
- Refresh button to reload emails

## API Endpoints

### Tasks
- `GET /api/tasks` - List all tasks
- `POST /api/tasks` - Create new task
- `PATCH /api/tasks/:id/status` - Update task status
- `GET /api/agents` - List all agents

### Emails
- `GET /api/emails` - List all emails
- `GET /api/emails/:id` - Get single email with full content

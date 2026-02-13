# ⚡ START HERE ⚡

## 30-Second Start

```bash
cd /home/node/mission-control

# 1. Setup (one-time)
./setup.sh

# 2. Start API (terminal 1)
cd api && npm start

# 3. Start Frontend (terminal 2) 
cd html && python3 -m http.server 8080

# 4. Open browser
# http://localhost:8080
```

## That's it! 🎉

- **Frontend**: http://localhost:8080
- **API**: http://localhost:3000/api
- **CLI**: `./mc-cli stats`

## Quick Test

```bash
# Check everything works
./health-check.sh

# Try the CLI
./mc-cli list
./mc-cli stats

# Try Python
cd lib && python3 mission_control.py
```

## Next Steps

- 📖 Read [QUICKSTART.md](QUICKSTART.md) for details
- 📚 Read [README.md](README.md) for full docs
- 🎯 Run `cd lib/examples && python3 agent_workflow.py`

---

**Need help?** Check QUICKSTART.md or README.md

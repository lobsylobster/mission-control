# OpenClaw WebUI - Deployment auf Synology NAS

Diese WebUI zeigt den Status des OpenClaw Gateways an. Der Gateway-Container (und später Agenten) schreiben automatisch HTML-Dateien, die nginx ausliefert.

## 📋 Voraussetzungen

- Synology NAS mit Docker installiert
- DockerUI (Container Manager) geöffnet
- Host-Verzeichnis für HTML-Dateien vorbereitet

## 🏗️ Deployment-Schritte

### 1. Host-Verzeichnis erstellen

Erstelle auf deinem NAS ein Verzeichnis für die HTML-Dateien:

```
/volume1/docker/openclaw-webui/html
```

**Wichtig:** Kopiere die Datei `html/index.html` aus diesem Ordner in das Host-Verzeichnis auf dem NAS.

### 2. Image bauen

**Option A: Via DockerUI**
1. Öffne DockerUI → "Image" → "Hinzufügen"
2. Wähle "Image aus Datei erstellen"
3. Lade den `webui/`-Ordner hoch (inkl. Dockerfile)
4. Image-Name: `openclaw-webui`
5. Build starten

**Option B: Via SSH auf dem NAS**
```bash
# In den webui-Ordner wechseln (nachdem du ihn aufs NAS kopiert hast)
cd /volume1/docker/openclaw-webui

# Image bauen
docker build -t openclaw-webui .
```

### 3. Container erstellen (DockerUI)

1. Öffne DockerUI → "Container" → "Erstellen"
2. Wähle das Image `openclaw-webui`
3. Container-Name: `openclaw-webui`

#### Port-Einstellungen:
- **Lokal-Port:** `8080` (oder deine Wahl)
- **Container-Port:** `80`
- Typ: TCP

#### Volume-Einstellungen:
- **Host-Pfad:** `/volume1/docker/openclaw-webui/html`
- **Container-Pfad:** `/usr/share/nginx/html`
- **Berechtigung:** **Lesen/Schreiben** (WICHTIG!)

**⚠️ Wichtig:** Das Volume muss READ-WRITE sein, damit der Gateway-Container und Agenten die HTML-Dateien aktualisieren können!

#### Weitere Einstellungen (optional):
- Auto-Neustart: Ja
- Speicherlimit: 128 MB (reicht für nginx)

### 4. Container starten

Starte den Container über DockerUI. Nach dem Start ist die WebUI erreichbar unter:

```
http://<NAS-IP>:8080
```

## 🔧 Konfiguration

### Port ändern
Falls Port 8080 belegt ist, wähle einen anderen Lokal-Port (z.B. 8081, 8090).

### Reverse Proxy (optional)
Wenn du einen Reverse Proxy auf dem NAS nutzt:
- Erstelle eine neue Regel für `openclaw-webui`
- Ziel: `localhost:8080` (oder dein gewählter Port)
- HTTPS aktivieren (optional)

### HTML-Updates durch Gateway
Der Gateway-Container muss Zugriff auf dasselbe Host-Verzeichnis haben:

```
Volume im Gateway-Container:
/volume1/docker/openclaw-webui/html → /app/webui (oder wo auch immer)
```

So können Gateway und WebUI dieselben HTML-Dateien teilen.

## 🐛 Troubleshooting

### "403 Forbidden" nach Start
- Prüfe Berechtigungen auf `/volume1/docker/openclaw-webui/html`
- Stelle sicher, dass `index.html` existiert

### HTML-Updates funktionieren nicht
- Prüfe, ob Volume READ-WRITE gemountet ist (nicht read-only!)
- Prüfe, ob Gateway-Container auf dasselbe Host-Verzeichnis zugreift
- Logs prüfen: `docker logs openclaw-webui`

### Port-Konflikt
- Ändere den Lokal-Port in den Container-Einstellungen
- Neustart des Containers erforderlich

## 📝 Notizen

- nginx läuft im Container auf Port 80 (Standard)
- Der Lokal-Port ist frei wählbar (Standard: 8080)
- Keine Datenbank nötig - alles ist statisches HTML
- Gateway und Agenten schreiben direkt HTML-Dateien
- nginx liefert diese einfach aus (zero config!)

## 🔄 Updates

Wenn du das Dockerfile änderst:
1. Image neu bauen (siehe Schritt 2)
2. Container stoppen
3. Container löschen
4. Container neu erstellen (siehe Schritt 3)
5. Container starten

Das HTML-Verzeichnis bleibt dabei erhalten (da auf dem Host gespeichert).

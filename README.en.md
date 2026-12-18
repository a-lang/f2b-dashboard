🌐 English | [繁體中文](README.md)

# Fail2Ban Live Dashboard

![f2b-dashboard — fail2ban attack intelligence dashboard](assets/banner-en-light.png)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![GitHub stars](https://img.shields.io/github/stars/a-lang/f2b-dashboard.svg)](https://github.com/a-lang/f2b-dashboard)

Lightweight, zero-backend [Fail2Ban](https://github.com/fail2ban/fail2ban) attack intelligence dashboard. Built with Bash scripts, Cron scheduling, and a static HTML/JavaScript frontend. Parses local `fail2ban.log` into aggregated JSON data and visualizes it with interactive charts.

## 🏗️ Overview

The Live Dashboard surfaces attack sources, timing patterns, and per-service ban status directly from raw Fail2Ban logs. The architecture is intentionally simple, with just four components:

- **Bash scripts** parse and aggregate log data
- **Cron** schedules periodic data updates
- **Static HTML/JS** renders the dashboard in any modern browser
- **ECharts** powers all visualizations (loaded from CDN)

Deployment does not depend on a specific distribution: Bash 4+ and a few common tools are all it takes.

## ✨ Features

### Dashboard Panels

> Terminology: a **Jail** is a set of monitored service rules in Fail2Ban — for example, `sshd` and `nginx` are each one Jail.

1. **Stat Cards** — Key metrics at a glance: total attacks, active bans, unique IPs, active Jails
2. **Attack Timeline** — Smooth area chart showing attack frequency over time, filterable by Jail
3. **Attack Trends** — Stacked bar chart with a 7-day moving average
4. **World Map** — World map shaded by attack volume per country, with ripple-animated dots marking the locations of the Top 20 attacking IPs
5. **Top Attacking IPs** — Ranked table with geolocation, Jail assignment, and ban status
6. **Jail Statistics** — Donut chart showing attack share per Jail
7. **Attack Heatmap** — Hour × weekday matrix revealing attack time patterns
8. **Recent Logs** — Last 100 log entries with basic text filtering
9. **Per-Jail Report** — Detailed analysis for each Jail, collapsible sections

### Other Capabilities

- **Bilingual UI** — English and Traditional Chinese for all labels, hints, and messages
- **Dark/Light Theme** — One-click toggle, persisted in `localStorage`
- **Configurable Auto-Refresh** — 1 min, 5 min, 10 min, or off
- **Time Range Selector** — Filters Attack Timeline and Attack Trends: last 24h, last 7d, or all time; other panels (including the Per-Jail Report) are unaffected and always show all time
- **Mobile Responsive** — Single-column on phones, multi-column grid on tablets and desktops

### Screenshots

![Stat Cards](assets/screenshot-1.png)

![Attack Timeline & Trends](assets/screenshot-2.png)

![World Map](assets/screenshot-3.png)

![Attack Heatmap](assets/screenshot-4.png)

![Per-Jail Report](assets/screenshot-5.png)

## 📋 Requirements

- Bash 4+ (the scripts use `mapfile`, available since Bash 4.0)
- `curl`
- `awk` (gawk or mawk)
- `jq`
- Web server to serve static files (nginx, apache2, Caddy, or `python3 -m http.server`)

Install commands are provided for Debian/Ubuntu, CentOS/RHEL, Alpine, and Arch. Other Linux distributions with Bash 4+ should also work.

## 🚀 Installation

```bash
sudo git clone https://github.com/a-lang/f2b-dashboard.git /opt/f2b-dashboard
cd /opt/f2b-dashboard
chmod +x bin/f2b-parse.sh bin/f2b-geoip.sh
```

### Initial Setup

```bash
# Install cron job (every 5 minutes)
(crontab -l 2>/dev/null; echo "*/5 * * * * /opt/f2b-dashboard/bin/f2b-parse.sh /var/log/fail2ban.log /opt/f2b-dashboard/dashboard/data && /opt/f2b-dashboard/bin/f2b-geoip.sh /opt/f2b-dashboard/dashboard/data/dashboard.json /opt/f2b-dashboard/dashboard/data/geo-cache.json") | crontab -
```

The two scripts are chained with `&&`: `f2b-geoip.sh` runs only after a successful parse, so the two never overlap.

After installation, serve the dashboard as described in [Viewing the Dashboard](#viewing-the-dashboard).

### 🔄 Update

```bash
cd /opt/f2b-dashboard
sudo git pull
```

To change the cron schedule, edit the crontab with `crontab -e`; do not re-run the installation command, which would append a duplicate cron entry. After updating, press `Ctrl+F5` (or `Shift+Reload`) in the browser to force-refresh the cache and see the new features.

## 📖 Usage

### Parsing Logs

```bash
bin/f2b-parse.sh [OPTIONS] [LOG_PATH] [OUTPUT_DIR]
```

| Argument | Description | Default |
|----------|-------------|---------|
| `LOG_PATH` | Path to fail2ban.log | `/var/log/fail2ban.log` |
| `OUTPUT_DIR` | Output directory for dashboard.json | `dashboard/data` |

| Option | Description |
|--------|-------------|
| `-h`, `--help` | Show this help message |

```bash
bin/f2b-parse.sh                           # Use defaults
bin/f2b-parse.sh /var/log/fail2ban.log     # Custom log path
bin/f2b-parse.sh /var/log/fail2ban.log ./data  # Custom path and output dir
```

Reads Fail2Ban log files (including rotated logs `.1`, `.2`, etc.) and outputs `dashboard.json`. Handles all event types: Found, Ban, Unban, Restore Ban (bans restored after a Fail2Ban restart), Ignore, already banned, and DNS Lookup events. Skips `.gz` compressed logs.

### GeoIP Lookup

```bash
bin/f2b-geoip.sh [OPTIONS] [DASHBOARD_JSON] [GEO_CACHE_JSON]
```

| Argument | Description | Default |
|----------|-------------|---------|
| `DASHBOARD_JSON` | Path to dashboard.json | `dashboard/data/dashboard.json` |
| `GEO_CACHE_JSON` | Path to geo-cache.json | `dashboard/data/geo-cache.json` |

| Option | Description |
|--------|-------------|
| `--dry-run` | Preview without making API calls |
| `-h`, `--help` | Show this help message |

```bash
bin/f2b-geoip.sh                           # Use defaults
bin/f2b-geoip.sh --dry-run                 # Preview mode, no API calls
bin/f2b-geoip.sh /path/to/dashboard.json   # Custom path
```

Queries [IP-API](http://ip-api.com) for geolocation data on unique public IPs and writes it into `dashboard.json`. Maintains a local `geo-cache.json` to avoid redundant API requests. Respects the free tier limit of 45 requests per minute ([IP-API docs](https://ip-api.com/docs/api:json)). Private IPs and IPv6 addresses are skipped and marked appropriately.

### Cron Schedule

The full cron command is listed under Initial Setup. To change the interval, edit the `*/5` part with `crontab -e`.

### Viewing the Dashboard

Serve the `/opt/f2b-dashboard/dashboard/` directory and open in a browser.

#### Python (quick test only, for local/internal network use)

```bash
python3 -m http.server 8080 --directory /opt/f2b-dashboard/dashboard
# http://localhost:8080
```

> Note: Python's built-in server is not suitable for production — no security headers, no TLS.

## ⚙️ Configuration

Where each setting actually lives:

| Setting | Location | Description |
|---|---|---|
| Data path | `dataPath` in `dashboard/js/config.js` | Relative path to the data directory within `dashboard/` (the only setting read by the frontend) |
| Auto-refresh interval | Dropdown selector in the dashboard UI | 1 min, 5 min, 10 min, or off |
| Log path & output dir | Command-line arguments of the cron entry | See the script usage above |
| GeoIP API endpoint & delay | `GEO_API_URL` and `GEO_API_DELAY` at the top of `bin/f2b-geoip.sh` | API base URL and seconds to wait between requests (matches the free tier limit) |

## 📁 File Structure

```
.
├── bin/
│   ├── f2b-parse.sh      # Log parser and aggregation script
│   └── f2b-geoip.sh      # GeoIP lookup with caching
├── dashboard/
│   ├── index.html        # Single-page dashboard
│   ├── css/
│   │   ├── theme.css     # Dark/light CSS variables
│   │   └── style.css     # Layout and component styles
│   ├── js/
│   │   ├── app.js        # Application controller
│   │   ├── charts.js     # ECharts rendering logic
│   │   ├── i18n.js       # Internationalization module
│   │   ├── utils.js      # Utility functions
│   │   └── config.js     # User configuration
│   ├── i18n/
│   │   ├── en.json       # English translations
│   │   └── zh.json       # Traditional Chinese translations
│   └── data/
│       ├── dashboard.json    # Generated aggregated data
│       └── geo-cache.json    # GeoIP cache
├── website/
│   ├── index.html        # Project landing page
│   ├── css/
│   │   └── landing.css   # Landing page styles
│   ├── js/
│   │   ├── i18n.js       # Landing page i18n module
│   │   ├── hero-log-stream.js  # Hero background animation
│   │   └── landing.js    # Landing page main script
│   └── i18n/
│       ├── en.json       # English translations
│       └── zh.json       # Traditional Chinese translations
├── README.md           # This file (Chinese)
└── README.en.md        # This file (English)
```

## 🔗 Architecture

```
fail2ban.log (incl. rotated .1, .2, ...)
        │
        ▼
  f2b-parse.sh ───► dashboard.json ◄──── f2b-geoip.sh ───► IP-API (HTTP)
                        │                    │
                        │                    └──► geo-cache.json
                        ▼
                  Browser polls
```

1. **f2b-parse.sh** reads `fail2ban.log` and rotated files, aggregates events, and writes `dashboard.json` atomically (write to temp file, then rename).
2. **f2b-geoip.sh** reads unique IPs from `dashboard.json`, queries IP-API for uncached public IPs, and injects geolocation data back into `dashboard.json`.
3. **Cron** runs both scripts at the configured interval, using `flock` to prevent overlapping execution.
4. **Browser** polls `dashboard.json` at the interval set in `dashboard/js/config.js`.
5. **ECharts** renders all charts directly from the JSON data with no additional transformation.

## 🔧 Troubleshooting

<details>
<summary>Missing jq, curl, or awk</summary>
<br>

Make sure `curl`, `awk`, and `jq` are installed. Distribution-specific install commands:

- Debian/Ubuntu: `sudo apt install curl gawk jq`
- CentOS/RHEL: `sudo yum install curl gawk jq`
- Alpine: `sudo apk add curl gawk jq`
- Arch: `sudo pacman -S curl gawk jq`

</details>

<details>
<summary>Log File Permission Denied</summary>
<br>

The cron job runs as the installing user. Ensure that user has read access to `/var/log/fail2ban.log` and its rotated files. You may need to add the user to the `adm` or `log` group.

</details>

<details>
<summary>CORS Issues When Serving the Dashboard</summary>
<br>

If you see CORS errors in the browser console, make sure your web server allows same-origin `GET` requests. Most static file servers handle this by default. Opening `index.html` via the `file://` protocol may cause modern browsers to block `fetch` requests — always serve the `dashboard/` directory over HTTP.

</details>

<details>
<summary>IP-API Rate Limiting</summary>
<br>

If you see "Unknown" geolocations, wait a few minutes for the cron schedule to finish the remaining API queries; cached IPs are never re-queried (see GeoIP Lookup for the rate-limit details).

</details>

<details>
<summary>Dashboard Blank (No Log Data)</summary>
<br>

If the dashboard loads but shows "--" or "Loading data...", check:

- Fail2Ban is actually logging to the log path given in the cron command line
- The cron job is running (`crontab -l`)
- `dashboard/data/dashboard.json` exists and is valid JSON (`jq . dashboard/data/dashboard.json`)
- At least one manual parse has been run:
  ```bash
  bin/f2b-parse.sh /var/log/fail2ban.log dashboard/data
  bin/f2b-geoip.sh dashboard/data/dashboard.json dashboard/data/geo-cache.json
  ```

</details>

## 🗑️ Uninstall

```bash
# Remove cron job
crontab -l 2>/dev/null | grep -v "f2b-parse.sh" | grep -v "f2b-geoip.sh" | crontab -

# Clean up lock file
rm -f /tmp/f2b-parse.lock

# Optionally delete data files
rm -f /opt/f2b-dashboard/dashboard/data/dashboard.json
rm -f /opt/f2b-dashboard/dashboard/data/geo-cache.json
```

## ⚖️ License

MIT

## 🤝 Contributing

Contributions from the community are welcome! For suggestions or issues, please visit [GitHub Issues](https://github.com/a-lang/f2b-dashboard/issues).

## 🙏 Acknowledgments

This project is built upon the excellent work of:

- [Fail2Ban](https://github.com/fail2ban/fail2ban) — Log parsing and banning engine
- [ECharts](https://echarts.apache.org/) — Interactive chart visualization
- [IP-API](http://ip-api.com) — GeoIP geolocation service

---

**⭐ If you find this project helpful, please give it a star on GitHub.**

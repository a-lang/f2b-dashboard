// Fail2Ban Dashboard Configuration
// Other settings live elsewhere:
//   - Auto-refresh interval: dropdown in the dashboard UI (index.html)
//   - Log path & output dir: cron command-line arguments (see README)
//   - GeoIP endpoint & delay: GEO_API_URL / GEO_API_DELAY in bin/f2b-geoip.sh
const CONFIG = {
    dataPath: 'data/'  // Relative path to the data directory within dashboard/
};

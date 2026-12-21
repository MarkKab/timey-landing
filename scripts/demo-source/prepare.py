"""Run in a throwaway copy of the Timey app source, not the production checkout."""
from pathlib import Path
root=Path.cwd()
def replace(file, old, new):
    p=root/file
    s=p.read_text()
    assert old in s, (file, old)
    p.write_text(s.replace(old,new))
(root/'src/auth.js').write_text("""import {demoApi,demoUser} from '../demo-source/fixtures.mjs';
export const getUser=()=>demoUser;
export const apiFetch=demoApi,authFetch=demoApi;
export const setAuth=()=>{},setStoredUser=()=>{};
export const logout=async()=>false,finishAccountDeletion=async()=>false;
""")
(root/'src/db/offlineStore.js').write_text("""export const SYNC_ERROR_EVENT='tracker:sync-error';
export const isOnline=()=>true,isNetworkFailure=()=>false,isTempId=()=>false;
export const getQueue=async()=>[],hasPendingOps=async()=>false,hasPendingSyncOps=async()=>false;
export const getLocalActive=async()=>null,getCachedClients=()=>null,getCachedProjects=()=>null,getCachedDayEntries=()=>null,getLastSyncError=()=>null;
export const clearLocalActive=async()=>{},cacheClients=()=>{},cacheProjects=()=>{},cacheDayEntries=()=>{},startOfflineListeners=()=>{};
export const applyQueueToEntries=async entries=>entries,flushOfflineQueue=async()=>{};
export const enqueue=async()=>{throw new Error('Read-only demo')},setLocalActive=enqueue,withWorkspaceReplacement=enqueue,makeTempId=()=>{throw new Error('Read-only demo')};
""")
# Keep the duplicated read-only app independent of any real session, service worker or diagnostics.
(root/'src/pwa.js').write_text("""export const applyThemeColor=()=>{},promptPwaInstall=async()=>false;
export const subscribePwaInstall=cb=>{cb({canInstall:false,installed:false});return ()=>{};};
""")
# Real components, demo-only display properties.
replace('src/utils/currency.js',"return Object.hasOwn(currencies, value) ? value : 'USD';","return 'BYN';")
replace('src/components/TimeyTodayHero.jsx','src="/timey-widget-wheel.svg"','src="/demo/timey-widget-wheel.svg"')
replace('src/pages/Settings.jsx','src="/app-icon.svg"','src="/demo/app-icon.svg"')
replace('src/components/ProjectDetailsModal.jsx','preview = false','preview = true')
# The actual app has no global side effects here; block live API and remote forms in the static demo.
(root/'index.html').write_text("""<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="default-src 'self';script-src 'self' https://static.cloudflareinsights.com/beacon.min.js;style-src 'self' 'unsafe-inline';img-src 'self' data:;connect-src https://timey.by/cdn-cgi/rum https://cloudflareinsights.com/cdn-cgi/rum;object-src 'none';base-uri 'none';form-action 'none'"><title>Demo Timey · Без регистрации</title><link rel="icon" href="/demo/favicon.svg" type="image/svg+xml"></head><body><div id="root" class="r59-root"></div><script type="module" src="/demo-source/entry.jsx"></script></body></html>""")

# The two brand links leave the demo; the menu Home link stays inside.
replace('src/components/Layout.jsx', '<Link className="sidebar-logo r59-timey-nav-logo" to="/" aria-label={`Timey — ${t(\'nav.home\')}`}>\n          <Logo />\n        </Link>', '<a className="sidebar-logo r59-timey-nav-logo" data-demo-link href="/" aria-label="Timey: вернуться на главную сайта">\n          <Logo />\n        </a>')
replace('src/components/Layout.jsx', '<Link className="mobile-logo" to="/" aria-label={`Timey — ${t(\'nav.home\')}`}>\n            <Logo />\n          </Link>', '<a className="mobile-logo" data-demo-link href="/" aria-label="Timey: вернуться на главную сайта">\n            <Logo />\n          </a>')

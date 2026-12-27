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

# Demo localization is URL-controlled and deliberately independent from localStorage.
# These edits apply ONLY in the pinned, disposable app checkout.
def import_copy(file, depth='../../'):
    p=root/file
    p.write_text(f"import {{ demoCopy }} from '{depth}demo-source/locale.mjs';\n"+p.read_text())
replace('src/i18n/index.jsx', "import ru from", "import { demoLanguage } from '../../demo-source/locale.mjs';\nimport ru from")
replace('src/i18n/index.jsx', """  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && LOCALES[saved]) return saved;
  } catch {}
  return 'ru';""", "  return demoLanguage;")
replace('src/i18n/index.jsx', """  if (!LOCALES[id]) return;
  currentLang = id;
  try { localStorage.setItem(STORAGE_KEY, id); } catch {}
  document.documentElement.lang = id;
  listeners.forEach(fn => fn(id));""", "  // Read-only demo: the landing link sets the language. No preferences are persisted.")
replace('src/i18n/index.jsx', "const STORAGE_KEY = 'language';\n", "")
import_copy('src/components/Layout.jsx')
replace('src/components/Layout.jsx', 'data-demo-link href="/" aria-label="Timey: вернуться на главную сайта"', 'data-demo-link href={demoCopy.landing} aria-label={demoCopy.back}')
replace('src/components/Layout.jsx', "', непрочитанных: '", "' · ' + demoCopy.unread + ': '")
import_copy('src/components/ProjectDesignCard.jsx')
replace('src/components/ProjectDesignCard.jsx','Меню проекта — ${project.name}', '${demoCopy.projectMenu} — ${project.name}')
replace('src/components/ProjectDesignCard.jsx', "'Сумма не указана'", "demoCopy.priceMissing")
for title,key in [('Завершён','completed'),('Оплачен','paid')]:
    replace('src/components/ProjectDesignCard.jsx', f'title="{title}"',f'title={{demoCopy.{key}}}')
    replace('src/components/ProjectDesignCard.jsx', f'aria-label="{title}"',f'aria-label={{demoCopy.{key}}}')
for label,key in [('Архивировать','archive'),('Восстановить проект','restore'),('Редактировать','edit'),('Удалить','remove')]:
    replace('src/components/ProjectDesignCard.jsx', f'>{label}</button>',f'>{{demoCopy.{key}}}</button>')
import_copy('src/components/ProjectDetailsModal.jsx')
replace('src/components/ProjectDetailsModal.jsx', "'Демо: заметки не сохраняются'", "demoCopy.notes")
import_copy('src/pages/Home.jsx')
replace('src/pages/Home.jsx', 'aria-label="Время проекта"', 'aria-label={demoCopy.projectTime}')
import_copy('src/pages/Clients.jsx')
replace('src/pages/Clients.jsx', '>Название</label>', '>{demoCopy.name}</label>')
replace('src/pages/Clients.jsx', 'placeholder="Название клиента"', 'placeholder={demoCopy.clientName}')
replace('src/pages/Clients.jsx', '>Градиент клиента · 12 вариантов</label>', '>{demoCopy.clientGradient}</label>')
replace('src/pages/Clients.jsx', 'Градиент ${index+1}', '${demoCopy.gradient} ${index+1}')
import_copy('src/pages/Statistics.jsx')
replace('src/pages/Statistics.jsx', "toLocaleString('ru-RU')", "toLocaleString(document.documentElement.lang)")
replace('src/pages/Statistics.jsx', '> /час</span>', '> {demoCopy.perHour}</span>')
import_copy('src/pages/Settings.jsx')
replace('src/pages/Settings.jsx', 'Новости Timey <UnreadBadge', '{demoCopy.news} <UnreadBadge')
replace('src/pages/Settings.jsx', '>Валюта статистики</div>', '>{demoCopy.statsCurrency}</div>')
replace('src/pages/Settings.jsx', 'label="Валюта статистики"', 'label={demoCopy.statsCurrency}')
replace('src/pages/Settings.jsx', "'Дневная норма'", 'demoCopy.dailyQuota')
import_copy('src/components/DailyQuota.jsx')
for label,key in [('Дневная норма выполнена','quotaComplete'),('Осталось отработать','quotaRemaining'),('Успех!','quotaSuccess'),('нет данных','noData'),('норма выполнена','quotaMet'),('норма не выполнена','quotaNotMet')]:
    replace('src/components/DailyQuota.jsx', repr(label),f'demoCopy.{key}')
replace('src/components/DailyQuota.jsx', 'aria-label="Выполнение дневной нормы"', 'aria-label={demoCopy.quotaProgress}')
import_copy('src/components/GoalSetting.jsx')
replace('src/components/GoalSetting.jsx', '>Цель на день <output', '>{demoCopy.goal} <output')
replace('src/components/GoalSetting.jsx', '{draft} ч</output>', '{draft} {demoCopy.hourUnit}</output>')
replace('src/components/GoalSetting.jsx', "draft+' ч'", "draft+' '+demoCopy.hourUnit")
import_copy('src/components/TimeyNews.jsx')
replace('src/components/TimeyNews.jsx', 'Непрочитанных: ${count}', '${demoCopy.unread}: ${count}')
replace('src/components/TimeyNews.jsx', 'Что нового <UnreadBadge', '{demoCopy.whatsNew} <UnreadBadge')
replace('src/components/TimeyNews.jsx', 'aria-label="Новости Timey"', 'aria-label={demoCopy.news}')
replace('src/components/TimeyNews.jsx', 'Отметить все прочитанными</button>','{demoCopy.markRead}</button>')
replace('src/components/TimeyNews.jsx', 'Без сети. Прочтения синхронизируются после подключения.</p>','{demoCopy.newsOffline}</p>')
replace('src/components/TimeyNews.jsx', 'Повторить загрузку новостей</button>','{demoCopy.newsRetry}</button>')
for label,key in [('Загрузка…','loading'),('Пока нет новостей','newsEmpty'),('Нет сохранённых публикаций','newsNoSaved')]:
    replace('src/components/TimeyNews.jsx', repr(label),f'demoCopy.{key}')

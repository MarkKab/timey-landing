// Demo locale is chosen explicitly by the landing link. Never reuse the app's saved language.
const supported = new Set(['ru','en','be']);
export function resolveDemoLanguage(search='') {
  const requested = new URLSearchParams(search).get('lang');
  return supported.has(requested) ? requested : 'ru';
}
export const demoLanguage = resolveDemoLanguage(globalThis.location?.search);
const copy = {
  ru: {
    quotaComplete:'Дневная норма выполнена', quotaRemaining:'Осталось отработать', quotaSuccess:'Успех!', noData:'нет данных', quotaMet:'норма выполнена', quotaNotMet:'норма не выполнена', quotaProgress:'Выполнение дневной нормы', goal:'Цель на день', hourUnit:'ч', whatsNew:'Что нового', markRead:'Отметить все прочитанными', newsOffline:'Без сети. Прочтения синхронизируются после подключения.', newsRetry:'Повторить загрузку новостей', loading:'Загрузка…', newsEmpty:'Пока нет новостей', newsNoSaved:'Нет сохранённых публикаций',
    title:'Demo Timey · Без регистрации', demoName:'Демо Timey', badge:'Demo', notice:'Вымышленные данные · только просмотр',
    open:'Открыть Timey ↗', locked:'Изменения доступны в полной версии Timey.', readOnly:'Демо доступно только для просмотра.',
    unavailable:'Недоступно в демоверсии', landing:'/', back:'Timey: вернуться на главную сайта',
    close:'Закрыть', notes:'Демо: заметки не сохраняются', projectMenu:'Меню проекта', priceMissing:'Сумма не указана',
    completed:'Завершён', paid:'Оплачен', archive:'Архивировать', restore:'Восстановить проект',
    edit:'Редактировать', remove:'Удалить', clientName:'Название клиента', name:'Название',
    clientGradient:'Градиент клиента · 12 вариантов', gradient:'Градиент',
    perHour:'/час', news:'Новости Timey', statsCurrency:'Валюта статистики', dailyQuota:'Дневная норма',
    projectTime:'Время проекта', unread:'непрочитанных',
    clients:['Студия «Контур»','Бюро «Маяк»','Кофейня «Утро»','Издательство «Поля»'],
    projects:['Моушн для бренда','Лендинг для Маяка','3D-пакшот кофе','Обложка журнала','Айдентика кофейни','Заставка для подкаста','Каталог весенней серии'],
    projectNotes:['Короткий ролик для запуска новой айдентики. Сначала согласуем аниматик.','Главная, блок с кейсами и адаптация под телефон.','Три ракурса и короткая петля для соцсетей.','Два варианта композиции и подготовка обложки к печати.'],
    fallbackNote:'Демонстрационный проект.',
  },
  en: {
    quotaComplete:'Daily target reached', quotaRemaining:'Time left to work', quotaSuccess:'Success!', noData:'no data', quotaMet:'target reached', quotaNotMet:'target not reached', quotaProgress:'Daily target progress', goal:'Daily target', hourUnit:'h', whatsNew:'What’s new', markRead:'Mark all as read', newsOffline:'Offline. Read status will sync after reconnecting.', newsRetry:'Reload news', loading:'Loading…', newsEmpty:'No news yet', newsNoSaved:'No saved posts',
    title:'Timey Demo · No sign-up required', demoName:'Timey Demo', badge:'Demo', notice:'Sample data · read-only',
    open:'Open Timey ↗', locked:'Changes are available in the full version of Timey.', readOnly:'The demo is read-only.',
    unavailable:'Not available in the demo', landing:'/en/', back:'Timey: return to the website homepage',
    close:'Close', notes:'Demo: notes are not saved', projectMenu:'Project menu', priceMissing:'Amount not specified',
    completed:'Completed', paid:'Paid', archive:'Archive', restore:'Restore project',
    edit:'Edit', remove:'Delete', clientName:'Client name', name:'Name',
    clientGradient:'Client gradient · 12 options', gradient:'Gradient',
    perHour:'/hr', news:'Timey news', statsCurrency:'Statistics currency', dailyQuota:'Daily target',
    projectTime:'Project time', unread:'unread',
    clients:['Contour Studio','Lighthouse Bureau','Morning Coffee','Fields Publishing'],
    projects:['Brand motion design','Lighthouse landing page','3D coffee packshot','Magazine cover','Coffee shop identity','Podcast intro','Spring collection catalogue'],
    projectNotes:['A short launch video for the new brand identity. Approve the animatic first.','Homepage, case studies and mobile adaptation.','Three angles and a short loop for social media.','Two composition options and cover preparation for print.'],
    fallbackNote:'Sample project.',
  },
  be: {
    quotaComplete:'Дзённая норма выканана', quotaRemaining:'Засталося адпрацаваць', quotaSuccess:'Поспех!', noData:'няма даных', quotaMet:'норма выканана', quotaNotMet:'норма не выканана', quotaProgress:'Выкананне дзённай нормы', goal:'Мэта на дзень', hourUnit:'гадз', whatsNew:'Што новага', markRead:'Пазначыць усе прачытанымі', newsOffline:'Няма сеткі. Статусы прачытання сінхранізуюцца пасля падключэння.', newsRetry:'Паўтарыць загрузку навін', loading:'Загрузка…', newsEmpty:'Пакуль няма навін', newsNoSaved:'Няма захаваных публікацый',
    title:'Дэма Timey · Без рэгістрацыі', demoName:'Дэма Timey', badge:'Дэма', notice:'Выдуманыя даныя · толькі прагляд',
    open:'Адкрыць Timey ↗', locked:'Змены даступныя ў поўнай версіі Timey.', readOnly:'Дэма даступнае толькі для прагляду.',
    unavailable:'Недаступна ў дэмаверсіі', landing:'/be/', back:'Timey: вярнуцца на галоўную старонку сайта',
    close:'Закрыць', notes:'Дэма: нататкі не захоўваюцца', projectMenu:'Меню праекта', priceMissing:'Сума не пазначана',
    completed:'Завершаны', paid:'Аплачаны', archive:'Архіваваць', restore:'Аднавіць праект',
    edit:'Рэдагаваць', remove:'Выдаліць', clientName:'Назва кліента', name:'Назва',
    clientGradient:'Градыент кліента · 12 варыянтаў', gradient:'Градыент',
    perHour:'/гадз', news:'Навіны Timey', statsCurrency:'Валюта статыстыкі', dailyQuota:'Дзённая норма',
    projectTime:'Час праекта', unread:'непрачытаных',
    clients:['Студыя «Контур»','Бюро «Маяк»','Кавярня «Раніца»','Выдавецтва «Палі»'],
    projects:['Моўшн для брэнда','Лэндынг для Маяка','3D-пэкшот кавы','Вокладка часопіса','Айдэнтыка кавярні','Застаўка для падкаста','Каталог вясновай серыі'],
    projectNotes:['Кароткі ролік для запуску новай айдэнтыкі. Спачатку ўзгаднім аніматык.','Галоўная старонка, блок з кейсамі і адаптацыя пад тэлефон.','Тры ракурсы і кароткая пятля для сацыяльных сетак.','Два варыянты кампазіцыі і падрыхтоўка вокладкі да друку.'],
    fallbackNote:'Дэманстрацыйны праект.',
  }
};
export const demoCopy = Object.freeze(copy[demoLanguage]);

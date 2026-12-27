import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from '../src/i18n';
import { NewsProvider } from '../src/components/NewsContext';
import Layout from '../src/components/Layout';
import ScreenSkeleton from '../src/components/ScreenSkeleton';
import '../src/timeyStyles.js';
import './demo.css';
import { demoApi, demoUser } from './fixtures.mjs';
import { demoLanguage, demoCopy } from './locale.mjs';

const Home=lazy(()=>import('../src/pages/Home'));
const Clients=lazy(()=>import('../src/pages/Clients'));
const Projects=lazy(()=>import('../src/pages/Projects'));
const Statistics=lazy(()=>import('../src/pages/Statistics'));
const Settings=lazy(()=>import('../src/pages/Settings'));
const Archive=lazy(()=>import('../src/pages/Archive'));
const Privacy=lazy(()=>import('../src/pages/Privacy'));

window.fetch = demoApi;
document.documentElement.dataset.theme = '';
document.documentElement.lang = demoLanguage;
document.title = demoCopy.title;
const allowed = [
  'a[href^="#/"]','a[data-demo-link]','.sidebar-more-btn','.sidebar-more-item',
  '.timey-card-hit','.timey-client-hit','.r59-client-more','.r59-menu-btn',
  '[role="tab"]','.settings-select-trigger','.timey-filter-trigger',
  `button.r59-circle-button[aria-label="${demoCopy.close}"]`,'button[aria-label="Close"]',
].join(',');
const controls='button,a[href],input,textarea,select,label,[role="button"],[contenteditable]';
const allowedControl = el => el.matches(allowed);
function block(e) {
  const el = e.target instanceof Element && e.target.closest(controls);
  if(!el || allowedControl(el)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if(e.type==='click'){
    const status=document.getElementById('demo-status');
    status.textContent=demoCopy.locked;
    status.classList.add('show');
    clearTimeout(status.timer);
    status.timer=setTimeout(()=>status.classList.remove('show'),2600);
  }
}
document.addEventListener('click',block,true);
document.addEventListener('auxclick',block,true);
document.addEventListener('keydown',e=>{
  if(['Tab','Escape','Shift','Control','Alt','Meta'].includes(e.key))return;
  block(e);
},true);
document.addEventListener('submit', e=>{e.preventDefault();e.stopImmediatePropagation();},true);
for(const name of ['pointerdown','touchstart']){
  document.addEventListener(name,e=>{
    if(e.target instanceof Element&&e.target.closest('.r59-full-home-timer,.r59-full-home-wait'))e.stopPropagation();
  },true);
}
document.addEventListener('dragstart',e=>e.preventDefault(),true);
document.addEventListener('drop',e=>e.preventDefault(),true);
const styleControls = () => {
  for(const e of document.querySelectorAll(controls)){
    if(allowedControl(e))continue;
    if(e.matches('input,select,textarea')){
      if(e.matches('textarea,input[type="text"],input[type="password"],input[type="email"]'))e.readOnly=true;
      else e.disabled=true;
    } else if(e.matches('button,a[href],[role="button"]')&&!e.hasAttribute('aria-disabled'))e.setAttribute('aria-disabled','true');
  }
};
new MutationObserver(styleControls).observe(document.body,{childList:true,subtree:true});
createRoot(document.getElementById('root')).render(
  <LanguageProvider><HashRouter><NewsProvider userId={demoUser.id}>
    <Layout user={demoUser}>
      <aside className="timey-demo-notice" aria-label={demoCopy.demoName}>
        <div><strong>{demoCopy.badge}</strong><span>{demoCopy.notice}</span></div>
        <a data-demo-link href="https://app.timey.by/">{demoCopy.open}</a>
      </aside>
      <Suspense fallback={<ScreenSkeleton variant={({ '/':'home','/clients':'clients','/projects':'projects','/statistics':'statistics','/archive':'archive' })[location.hash.slice(1).split('?')[0] || '/'] || 'generic'} />}><Routes>
        <Route path="/" element={<Home/>}/><Route path="/clients" element={<Clients/>}/>
        <Route path="/projects" element={<Projects/>}/><Route path="/statistics" element={<Statistics/>}/>
        <Route path="/archive" element={<Archive/>}/><Route path="/settings" element={<Settings/>}/>
        <Route path="/privacy" element={<Privacy/>}/><Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes></Suspense>
    </Layout>
    <div id="demo-status" role="status" aria-live="polite"></div>
  </NewsProvider></HashRouter></LanguageProvider>
);

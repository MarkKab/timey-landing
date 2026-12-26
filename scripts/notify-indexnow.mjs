// Public URL notification only, run after verifying that updated production pages are live.
// Never send app, demo, preview, user or private URLs.
const host = 'timey.by';
const key = '5e83801a276e3b57cd84e3be4d502ebc';
const origin = 'https://' + host;
const permitted = new Set(['/', '/en/', '/history', '/en/history']);
const paths = process.argv.slice(2);
if (!paths.length || paths.some(p => !permitted.has(p))) throw new Error('Pass only the changed public landing paths: / /en/ /history /en/history');
const keyLocation = origin + '/' + key + '.txt';
const keyResponse = await fetch(keyLocation, {redirect:'error'});
if (!keyResponse.ok || (await keyResponse.text()).trim() !== key) throw new Error('Published IndexNow key is not available');
const urlList = [...new Set(paths)].map(p => origin + p);
for (const url of urlList) {
  const r = await fetch(url, {redirect:'error'});
  if (!r.ok || (r.headers.get('x-robots-tag') || '').includes('noindex')) throw new Error('Not a live indexable page: '+url);
  const html = await r.text();
  if (!html.includes('rel="canonical" href="' + url + '"')) throw new Error('Canonical mismatch: ' + url);
}
const response = await fetch('https://api.indexnow.org/indexnow', {
  method:'POST', headers:{'Content-Type':'application/json; charset=utf-8'},
  body: JSON.stringify({host,key,keyLocation,urlList})
});
if (![200,202].includes(response.status)) throw new Error('IndexNow returned HTTP '+response.status);
console.log('IndexNow accepted URL notification: HTTP '+response.status, urlList);

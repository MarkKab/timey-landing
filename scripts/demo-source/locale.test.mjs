// Run with node --test scripts/demo-source/locale.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveDemoLanguage } from './locale.mjs';

test('explicit language query, Russian default and invalid fallback', () => {
  assert.equal(resolveDemoLanguage(''),'ru');
  assert.equal(resolveDemoLanguage('?lang=ru'),'ru');
  assert.equal(resolveDemoLanguage('?lang=en'),'en');
  assert.equal(resolveDemoLanguage('?lang=be'),'be');
  assert.equal(resolveDemoLanguage('?lang=fr'),'ru');
  assert.equal(resolveDemoLanguage('?lang=EN'),'ru');
});
for (const [lang, firstProject, firstClient, landing] of [
 ['ru','Моушн для бренда','Студия «Контур»','/'],
 ['en','Brand motion design','Contour Studio','/en/'],
 ['be','Моўшн для брэнда','Студыя «Контур»','/be/'],
]) {
  test(lang+' fixture remains read-only and localized', async () => {
    const { spawnSync } = await import('node:child_process');
    const code = `globalThis.location={search:'?lang='+process.argv[1]};
      const {demoCopy}=await import('./scripts/demo-source/locale.mjs');
      const {demoApi}=await import('./scripts/demo-source/fixtures.mjs');
      const projects=await (await demoApi('/api/projects')).json();
      const clients=await (await demoApi('/api/clients')).json();
      const denied=await demoApi('/api/projects',{method:'POST'});
      console.log(JSON.stringify({firstProject:projects[0].name,firstClient:clients[0].name,landing:demoCopy.landing,denied:denied.status}));`;
    const result=spawnSync(process.execPath,['--input-type=module','-e',code,lang],{encoding:'utf8',cwd:new URL('../..',import.meta.url)});
    assert.equal(result.status,0,result.stderr);
    assert.deepEqual(JSON.parse(result.stdout),{firstProject,firstClient,landing,denied:403});
  });
}

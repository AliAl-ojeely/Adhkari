import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const read=(app,path)=>readFileSync(join(root,path),'utf8');
const json=(app,path)=>JSON.parse(read(app,path));

for (const name of ['Adhkari']) {
  test(`${name} is a loadable Manifest V3 folder with packaged icons`,()=>{
    const manifest=json(name,'manifest.json');
    assert.equal(manifest.manifest_version,3);
    assert.equal(manifest.version,'0.4.0');
    assert.ok(existsSync(join(root,manifest.action.default_popup)));
    assert.ok(existsSync(join(root,manifest.background.service_worker)));
    for(const size of [16,32,48,128]) {
      const icon=readFileSync(join(root,manifest.icons[size]));
      assert.equal(icon.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
      assert.equal(icon.readUInt32BE(16),size);
      assert.equal(icon.readUInt32BE(20),size);
      if(size!==128) assert.equal(manifest.action.default_icon[size],manifest.icons[size]);
    }
    assert.ok(!manifest.content_security_policy || !manifest.content_security_policy.extension_pages?.includes('unsafe-eval'));
  });
  test(`${name} has no externally loaded scripts or CDN dependencies`,()=>{
    const manifest=json(name,'manifest.json');
    assert.ok(!('web_accessible_resources' in manifest));
    const html=read(name,manifest.action.default_popup);
    assert.ok(!/<script\s+src=['"]https?:/i.test(html));
    assert.ok(!/<link\s+[^>]*href=['"]https?:/i.test(html));
  });
}
test('Adhkari cannot inject into web pages',()=>{
  const m=json('Adhkari','manifest.json');
  assert.deepEqual(m.permissions.sort(),['alarms','notifications','offscreen','storage']);
  assert.equal(m.host_permissions,undefined);
  assert.equal(m.optional_host_permissions,undefined);
  assert.equal(m.content_scripts,undefined);
});
test('Adhkari documents the reviewed source selection',()=>{
  const readme=read('Adhkari','README.md');
  assert.ok(readme.includes('Hisn al-Muslim'));
  assert.ok(readme.includes('CONTENT_REVIEW.md'));
});

for (const [name, pages] of [['Adhkari',['ui/popup.html','ui/reader.html']]]) {
  test(`${name} uses the supplied local icon in its UI and retains the source artwork`,()=>{
    assert.ok(existsSync(join(root,'icons/source.png')));
    for (const page of pages) assert.match(read(name,page),/<img[^>]*src="\.\.\/icons\/icon128\.png"/);
    const large=readFileSync(join(root,'icons/icon512.png'));
    assert.equal(large.readUInt32BE(16),512);
    assert.equal(large.readUInt32BE(20),512);
  });
}
test('Adhkari notification references the updated packaged icon',()=>{
  assert.match(read('Adhkari','worker.js'),/iconUrl:\s*'icons\/icon128\.png'/);
});

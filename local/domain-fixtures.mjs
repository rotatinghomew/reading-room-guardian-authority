import { createPublicKey, verify } from 'node:crypto';

export async function checkDomainFixtures(assert, fixture, url) {
  function get(path, scene = fixture.initialScene) {
    return (fixture.scenes[scene].routes['GET ' + path] ?? fixture.routes['GET ' + path]).body;
  }
  function post(path, body, options = {}) {
    return fetch(url + path, { method: 'POST', headers: {'content-type':'application/json'},
      body: JSON.stringify(body), ...options });
  }
  function keyed(keys, kid) {
    return createPublicKey({ key: keys.find(key => key.kid === kid), format: 'jwk' });
  }
  function unpack(jwt, keys) {
    const [header, claims, signature] = jwt.split('.');
    const {kid} = JSON.parse(Buffer.from(header,'base64url'));
    assert.ok(verify(null,Buffer.from(header+'.'+claims),keyed(keys,kid),Buffer.from(signature,'base64url')));
    return JSON.parse(Buffer.from(claims,'base64url'));
  }

  const old=get('/family/relations');
  const updated=get('/family/relations','restricted');
  const students=get('/family/students');
  assert.ok(old.rows.some(row=>row.adult==='a31' && row.allowed));
  assert.ok(updated.rows.some(row=>row.adult==='a31' && !row.allowed));
  assert.ok(updated.rows.some(row=>row.child==='c37' && !row.allowed && row.until>students[1].selfConsentAt));
  const {key,examples}=get('/family/assertions');
  assert.ok(examples.map(example=>unpack(example,[key])).some(entry=>entry.sub==='c37'));
  await post('/__partner/scene',{scene:'disconnected'});
  assert.equal((await fetch(url+'/family/relations')).status,503);
}

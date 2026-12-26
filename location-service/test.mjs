import assert from 'node:assert/strict';
import { test } from 'node:test';
import places from './netlify/functions/places.mjs';
const url = 'https://aeo-inspector-places.netlify.app/mcp';
const request = (body,extra={}) => places(new Request(url, { method:'POST',headers:{'content-type':'application/json'},body: JSON.stringify(body), ...extra }));
async function call(method,params={}) {
  const response = await request({jsonrpc:'2.0',id:7,method,params});
  assert.equal(response.status,200);
  const result = await response.json();
  assert.equal(result.id,7);
  return result;
}
test('modern discovery and legacy initialization', async()=>{
  assert.ok((await call('server/discover')).result.supportedVersions.includes('2026-07-28'));
  for(const version of ['2025-03-26','2025-06-18','2025-11-25']){
    assert.equal((await call('initialize',{protocolVersion:version})).result.protocolVersion,version);
  }
  assert.equal((await request({jsonrpc:'2.0',method:'notifications/initialized'})).status,202);
  const tools=(await call('tools/list')).result.tools;
  assert.equal(tools.length,1);
  assert.equal(tools[0].annotations.readOnlyHint,true);
});
test('no support for URLs, personal records, extra fields or non-US states',async()=>{
  for(const args of [{place:'https://example.org'},{place:'Omaha',answer:'private text'},{place:'x@example.org'},{place:'London',state:'GB'},{place:'Los Angeles',state:null},{}]) {
    const r=await call('tools/call',{name:'lookup_us_place',arguments:args});
    assert.equal(r.result.isError,true);
    assert.doesNotMatch(JSON.stringify(r),/example.org|private text/);
  }
  assert.ok((await call('tools/call',{name:'edit_listing'})).error);
  assert.equal((await request({},{headers:{origin:'https://example.org'}})).status,403);
  assert.equal((await places(new Request(url))).status,405);
});
test('structured and text results agree',async()=>{
  const r=await call('tools/call',{name:'lookup_us_place',arguments:{place:'Portland',state:'ME'}});
  assert.equal(r.result.structuredContent.states.length,12);
  assert.deepEqual(JSON.parse(r.result.content[0].text),r.result.structuredContent);
});

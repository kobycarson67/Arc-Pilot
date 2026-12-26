const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
assert.match(html,/body:has\(#modal\.show\) #app, body:has\(#modal\.show\) #app \* \{ visibility: hidden !important; \}/);
assert.match(html,/<div id="app"><\/div>/);
assert.match(html,/<div id="modal" class="modal"/);
assert(html.indexOf('id="app"') < html.indexOf('id="modal"'));
console.log('PASS: ordinary student modal retains class state while hiding class content');

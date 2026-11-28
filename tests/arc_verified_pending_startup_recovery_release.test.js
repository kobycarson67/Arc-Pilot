const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process');
const base='ef0d7e18319ba54dd2ff65e60b778e7095c6c430', suffix='-verified-pending-startup-recovery-2';
const previous=f=>cp.execFileSync('git',['show',base+':'+f],{encoding:'utf8'}), read=f=>fs.readFileSync(f,'utf8');
function build(s){const c={};vm.runInNewContext(s,c);return c.ARC_BUILD};const before=build(previous('app-build.js')),after=build(read('app-build.js'));
for(const key of ['build','shell'])assert.equal(after[key],before[key]+suffix);for(const key of Object.keys(before))if(!['build','shell'].includes(key))assert.deepEqual(after[key],before[key]);
const f='runtime/arc_authority_closure_v1.json',contract=JSON.parse(read(f)),prior=JSON.parse(previous(f));assert.equal(contract.buildIdentity,after.build);assert.deepEqual({...contract,buildIdentity:prior.buildIdentity},prior);
assert.equal(read('index.html'),previous('index.html'));const sw=read('sw.js'),transport=read('src/arc_runtime_release_transport.js');assert.match(transport,/currentPendingVerified:oneActivePending/);
assert.match(sw,/const pending=await releaseTransport.currentPendingVerified\(\)/);assert.match(sw,/if\(pending\)return verifiedPendingDocument\(pending\)/);assert.match(sw,/script-src 'nonce-/);assert.match(sw,/frame-ancestors 'none'/);assert.match(sw,/location.replace\(reg.scope\)/);assert.match(sw,/if\(routing.error&&!routing.release\)return verifiedReleaseUnavailable\(routing.error\)/);
console.log('PASS unique verified-pending recovery identity, unchanged application data and closure policy, guarded recovery response');

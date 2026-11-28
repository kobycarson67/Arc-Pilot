const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process');
const base='ef0d7e18319ba54dd2ff65e60b778e7095c6c430', suffix='-verified-pending-startup-recovery-6-codex-review-role-routing-1-activity-write-safety-1';
const previous=f=>cp.execFileSync('git',['show',base+':'+f],{encoding:'utf8'}), read=f=>cp.execFileSync('git',['show','88b7cafd5797e8c67f6f0b305387c13f386e94e8'+':'+f],{encoding:'utf8'});
function build(s){const c={};vm.runInNewContext(s,c);return c.ARC_BUILD};const before=build(previous('app-build.js')),after=build(read('app-build.js'));
for(const key of ['build','shell'])assert.equal(after[key],before[key]+suffix);for(const key of Object.keys(before))if(!['build','shell','releaseEvidenceEndpoint'].includes(key))assert.deepEqual(after[key],before[key]);
const priorPublishedApp=f=>cp.execFileSync('git',['show','1f1fed84568a39f22821d314e7c8bfba605bf9d9'+':'+f],{encoding:'utf8'});
const f='runtime/arc_authority_closure_v1.json',contract=JSON.parse(read(f)),prior=JSON.parse(previous(f));assert.equal(contract.buildIdentity,after.build);assert.deepEqual({...contract,buildIdentity:prior.buildIdentity},prior);
assert.match(after.releasePredecessorId,/^arc-release-sha256:[a-f0-9]{64}$/);assert.equal(after.releaseReviewerAuthority,"Codex - ARC independent technical release reviewer");assert.equal(after.releaseEvidenceEndpoint,before.releaseEvidenceEndpoint.replace('arc-update-channel-v1.json','arc-update-channel-codex-v1.json'));assert.equal(priorPublishedApp('index.html'),previous('index.html').replace('create({provenance:ArcRuntimeProvenance,fetch:function','create({provenance:ArcRuntimeProvenance,reviewerAuthorityExact:ARC_BUILD.releaseReviewerAuthority,fetch:function'));const currentIndex=read('index.html'), priorIndex=priorPublishedApp('index.html');
const activityHandlerLines = {"showOwnedActivityEditor":"a02c02b78488a9e2790575847b3772ccaef454c330e24bc40d9139efa61a46cc","saveOwnedActivity":"82b7b5bfb7b9283ea399967ee2f35cf530c35522e6210c3fe385b97d5d98e0d7","reviseOwnedActivity":"f9ad2f9f8911b1ff9df3faad32eb523718b9b905380416473177ace73b24a944"};
const predicate = /^(?:async )?function (showOwnedActivityEditor|saveOwnedActivity|reviseOwnedActivity)\(/;
const candidateLines = currentIndex.split('\n'), predecessorLines = priorIndex.split('\n');
for(const [name,digest] of Object.entries(activityHandlerLines)){
  const selected=candidateLines.filter(l=>predicate.exec(l)?.[1]===name), prior=predecessorLines.filter(l=>predicate.exec(l)?.[1]===name);
  assert.equal(selected.length,1,'Exactly one reviewed candidate Activity handler: '+name);
  assert.equal(prior.length,1,'Exactly one predecessor Activity handler: '+name);
  assert.equal(require('node:crypto').createHash('sha256').update(selected[0]).digest('hex'),digest,'Exact reviewed replacement for '+name);
}
assert.ok(candidateLines.filter(l=>!predicate.test(l)).join('\n')===predecessorLines.filter(l=>!predicate.test(l)).join('\n'),'All other HTML bytes equal the verified predecessor');
assert.equal(after.releasePredecessorId,'arc-release-sha256:25998df9b740bc9c46600f56fa208efd6d25852cedf532f0ee3526146318594f');
const sw=read('sw.js'),transport=read('src/arc_runtime_release_transport.js');assert.match(transport,/currentPendingVerified:oneActivePending/);
assert.match(sw,/const pending=await releaseTransport.currentPendingVerified\(\)/);assert.match(sw,/if\(pending\)return verifiedPendingDocument\(pending\)/);assert.match(sw,/script-src 'nonce-/);assert.match(sw,/frame-ancestors 'none'/);assert.match(sw,/location.replace\(reg.scope\)/);assert.match(sw,/if\(routing.error&&!routing.release\)return verifiedReleaseUnavailable\(routing.error\)/);
console.log('PASS unique verified-pending recovery identity, unchanged application data and closure policy, guarded recovery response');

const candidateRead=f=>fs.readFileSync(f,'utf8'), candidateBuild=build(candidateRead('app-build.js'));
assert.equal(candidateBuild.releasePredecessorId,'arc-release-sha256:f82a279696d07a6f08c074af73304be5211a1bcdbb1791a4e440ca5c97477a63');
assert.equal(candidateBuild.build,after.build+'-scenario-quarter-boundaries-1');
assert.equal(candidateBuild.shell,after.shell+'-scenario-quarter-boundaries-1');
assert.equal(candidateBuild.releaseEvidenceEndpoint,after.releaseEvidenceEndpoint);
assert.equal(candidateBuild.releaseReviewerAuthority,after.releaseReviewerAuthority);
const candidateContract=JSON.parse(candidateRead(f));
assert.deepEqual({...candidateContract,buildIdentity:contract.buildIdentity},contract);
assert.equal(candidateContract.buildIdentity,candidateBuild.build);
const candidateWorker=candidateRead('sw.js');
const nextQuery='arc-worker-rev=verified-pending-startup-recovery-6-codex-review-role-routing-1-activity-write-safety-1-scenario-quarter-boundaries-1';
assert.equal(candidateWorker.split('\n')[0].split(nextQuery).length-1,5);
assert.equal(candidateWorker.replaceAll(nextQuery,nextQuery.replace('-scenario-quarter-boundaries-1','')),sw,'Worker changes only exact import revision pins');
assert.equal(candidateRead('src/arc_runtime_release_transport.js'),transport,'Mature transport source stays exact');
console.log('PASS preserved historical Activity audit and exact current recovery boundaries');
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

const candidateRead=f=>cp.execFileSync('git',['show','6612579647628b0aaf92e11bc807b7159732bd8b'+':'+f],{encoding:'utf8'}), candidateBuild=build(candidateRead('app-build.js'));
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
const currentRead=f=>cp.execFileSync('git',['show','7f8f0e8cca954384cb93f45ab25bf5ce8f3b5d92'+':'+f],{encoding:'utf8'}),currentBuild=build(currentRead('app-build.js')),currentSuffix='-fictional-activity-results-1';
assert.equal(currentBuild.build,candidateBuild.build+currentSuffix);
assert.equal(currentBuild.shell,candidateBuild.shell+currentSuffix);
assert.equal(currentBuild.releasePredecessorId,'arc-release-sha256:b543f007626a26cb952aabd2a33bd41c5a6f35acbdc23fd11c5fb96a0766597d');
assert.equal(currentBuild.releaseEvidenceEndpoint,candidateBuild.releaseEvidenceEndpoint);
assert.equal(currentBuild.releaseReviewerAuthority,candidateBuild.releaseReviewerAuthority);
const currentContract=JSON.parse(currentRead(f));
assert.equal(currentContract.buildIdentity,currentBuild.build);
assert.deepEqual({...currentContract,buildIdentity:candidateContract.buildIdentity},candidateContract);
assert.equal(currentRead('sw.js').split('\n')[0].split(nextQuery+currentSuffix).length-1,5);
assert.equal(currentRead('sw.js').replaceAll(nextQuery+currentSuffix,nextQuery),candidateWorker);
assert.equal(currentRead('src/arc_runtime_release_transport.js'),transport);
console.log('PASS archived exact Scenario/Gradebook and verified fictional results update boundaries');

const repairRead=f=>cp.execFileSync('git',['show','b197f31e8f7ccdbe0b3312e668d790965829c3f0'+':'+f],{encoding:'utf8'}),repairBuild=build(repairRead('app-build.js')),repairSuffix='-scenario-work-cues-1';
assert.equal(repairBuild.build,currentBuild.build+repairSuffix);
assert.equal(repairBuild.shell,currentBuild.shell+repairSuffix);
assert.equal(repairBuild.releasePredecessorId,'arc-release-sha256:d5d99893bfde2e68503df0a852df741e02dc2f31ac338203a83e23b423233d74');
assert.equal(repairBuild.releaseEvidenceEndpoint,currentBuild.releaseEvidenceEndpoint);
assert.equal(repairBuild.releaseReviewerAuthority,currentBuild.releaseReviewerAuthority);
const repairContract=JSON.parse(repairRead(f));
assert.equal(repairContract.buildIdentity,repairBuild.build);
assert.deepEqual({...repairContract,buildIdentity:currentContract.buildIdentity},currentContract);
assert.equal(repairRead('sw.js').split('\n')[0].split(nextQuery+currentSuffix+repairSuffix).length-1,5);
assert.equal(repairRead('sw.js').replaceAll(nextQuery+currentSuffix+repairSuffix,nextQuery+currentSuffix),currentRead('sw.js'));
assert.equal(repairRead('src/arc_runtime_release_transport.js'),transport);
assert.equal(repairRead('src/simulation_foundation.js'),currentRead('src/simulation_foundation.js'));
console.log('PASS exact archived releases and scenario cues transport boundaries');

const pacingRead=f=>cp.execFileSync('git',['show','77a5209d775043e91106b0ca7cdb8a6d50d8c2e1'+':'+f],{encoding:'utf8'}),pacingBuild=build(pacingRead('app-build.js')),pacingSuffix='-pacing-partial-replay-1';
assert.equal(pacingBuild.build,repairBuild.build+pacingSuffix);
assert.equal(pacingBuild.shell,repairBuild.shell+pacingSuffix);
assert.equal(pacingBuild.releasePredecessorId,'arc-release-sha256:846fa4bdba450ab9efa009a7f0f73f4af591d0617f50668a9fc0732e5f0dbbd9');
assert.equal(pacingBuild.releaseEvidenceEndpoint,repairBuild.releaseEvidenceEndpoint);
assert.equal(pacingBuild.releaseReviewerAuthority,repairBuild.releaseReviewerAuthority);
const pacingContract=JSON.parse(pacingRead(f));
assert.equal(pacingContract.buildIdentity,pacingBuild.build);
assert.deepEqual({...pacingContract,buildIdentity:repairContract.buildIdentity},repairContract);
const repairQuery=nextQuery+currentSuffix+repairSuffix;
assert.equal(pacingRead('sw.js').split('\n')[0].split(repairQuery+pacingSuffix).length-1,5);
assert.equal(pacingRead('sw.js').replaceAll(repairQuery+pacingSuffix,repairQuery),repairRead('sw.js'));
assert.equal(pacingRead('src/arc_runtime_release_transport.js'),transport);
assert.equal(pacingRead('src/class_forecast.js'),repairRead('src/class_forecast.js'));
console.log('PASS exact archived scenario cues and pacing update boundaries');

const menuRead=f=>cp.execFileSync('git',['show','18a34d8c3a705768d365c947299df114096dec82'+':'+f],{encoding:'utf8'}),menuBuild=build(menuRead('app-build.js')),menuSuffix='-classroom-menu-cleanup-1';
assert.equal(menuBuild.build,pacingBuild.build+menuSuffix);
assert.equal(menuBuild.shell,pacingBuild.shell+menuSuffix);
assert.equal(menuBuild.currentBuildLabel,'classroom-menu-cleanup-1');
assert.equal(menuBuild.releasePredecessorId,'arc-release-sha256:b00526fefd4f5a3b92d5715a307bbf3e2883530c53c133accff37db0d74ec3db');
assert.equal(menuBuild.releaseEvidenceEndpoint,pacingBuild.releaseEvidenceEndpoint);
assert.equal(menuBuild.releaseReviewerAuthority,pacingBuild.releaseReviewerAuthority);
const menuContract=JSON.parse(menuRead(f));
assert.equal(menuContract.buildIdentity,menuBuild.build);
assert.deepEqual({...menuContract,buildIdentity:pacingContract.buildIdentity},pacingContract);
const pacingQuery=repairQuery+pacingSuffix;
assert.equal(menuRead('sw.js').split('\n')[0].split(pacingQuery+menuSuffix).length-1,5);
assert.equal(menuRead('sw.js').replaceAll(pacingQuery+menuSuffix,pacingQuery),pacingRead('sw.js'));
assert.equal(menuRead('src/arc_runtime_release_transport.js'),transport);
assert.equal(menuRead('src/class_forecast.js'),pacingRead('src/class_forecast.js'));
console.log('PASS exact archived pacing and classroom menu update boundaries');

// Keep the applied release evidence pinned; later functional candidates may change these files.
const attendanceRead=f=>cp.execFileSync('git',['show','67a5f96d01c0f3b5a189dcd9c2fba1bf4a82a3d1'+':'+f],{encoding:'utf8'}),attendanceBuild=build(attendanceRead('app-build.js')),attendanceSuffix='-attendance-workspace-continuity-1';
assert.equal(attendanceBuild.build,menuBuild.build+attendanceSuffix);
assert.equal(attendanceBuild.shell,menuBuild.shell+attendanceSuffix);
assert.equal(attendanceBuild.currentBuildLabel,'attendance-workspace-continuity-1');
assert.equal(attendanceBuild.releasePredecessorId,'arc-release-sha256:346029855db46ed1830412fece203773cb189b0adc5a4f4621e80e29ef78fe65');
assert.equal(attendanceBuild.releaseEvidenceEndpoint,menuBuild.releaseEvidenceEndpoint);
assert.equal(attendanceBuild.releaseReviewerAuthority,menuBuild.releaseReviewerAuthority);
const attendanceContract=JSON.parse(attendanceRead(f));
assert.equal(attendanceContract.buildIdentity,attendanceBuild.build);
assert.deepEqual({...attendanceContract,buildIdentity:menuContract.buildIdentity},menuContract);
const menuQuery=pacingQuery+menuSuffix;
assert.equal(attendanceRead('sw.js').split('\n')[0].split(menuQuery+attendanceSuffix).length-1,5);
assert.equal(attendanceRead('sw.js').replaceAll(menuQuery+attendanceSuffix,menuQuery),menuRead('sw.js'));
assert.equal(attendanceRead('src/arc_runtime_release_transport.js'),transport);
assert.equal(attendanceRead('src/arc_attendance_authority_adapter.js'),menuRead('src/arc_attendance_authority_adapter.js'));
assert.equal(attendanceRead('src/arc_v8_attendance.js'),menuRead('src/arc_v8_attendance.js'));
console.log('PASS exact archived menu and Attendance workspace update boundaries');

const classroomRead=f=>cp.execFileSync('git',['show','af746c6020e1f3828ae049b8d729031377a46574'+':'+f],{encoding:'utf8'}),classroomBuild=build(classroomRead('app-build.js')),classroomSuffix='-classroom-day-recovery-1';
assert.equal(classroomBuild.build,attendanceBuild.build+classroomSuffix);
assert.equal(classroomBuild.shell,attendanceBuild.shell+classroomSuffix);
assert.equal(classroomBuild.currentBuildLabel,'classroom-day-recovery-1');
assert.equal(classroomBuild.releasePredecessorId,'arc-release-sha256:c11b42e4fca91cbfc1a82a5561823a4ec9c7eea93b5cd01c36fdb9ef632e98b2');
assert.equal(classroomBuild.releaseEvidenceEndpoint,attendanceBuild.releaseEvidenceEndpoint);
assert.equal(classroomBuild.releaseReviewerAuthority,attendanceBuild.releaseReviewerAuthority);
const classroomContract=JSON.parse(classroomRead(f));
assert.equal(classroomContract.buildIdentity,classroomBuild.build);
assert.deepEqual({...classroomContract,buildIdentity:attendanceContract.buildIdentity},attendanceContract);
const attendanceQuery=menuQuery+attendanceSuffix;
assert.equal(classroomRead('sw.js').split('\n')[0].split(attendanceQuery+classroomSuffix).length-1,5);
assert.equal(classroomRead('sw.js').replaceAll(attendanceQuery+classroomSuffix,attendanceQuery),attendanceRead('sw.js'));
for (const source of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_attendance_authority_adapter.js','src/arc_v8_storage.js']) assert.equal(classroomRead(source),attendanceRead(source),source);
console.log('PASS classroom-day candidate update identity and unchanged transport/storage contracts');

const reportRead=f=>cp.execFileSync('git',['show','f75f71f149c1ae77df711c86ae8166c6ce4a7a3b'+':'+f],{encoding:'utf8'}),reportBuild=build(reportRead('app-build.js')),reportSuffix='-attendance-report-corrections-1';
assert.equal(reportBuild.build,classroomBuild.build+reportSuffix);
assert.equal(reportBuild.shell,classroomBuild.shell+reportSuffix);
assert.equal(reportBuild.currentBuildLabel,'attendance-report-corrections-1');
assert.equal(reportBuild.releasePredecessorId,'arc-release-sha256:bef86b5a1e1a4f82a4cf0f0f592f8242653546c5fbc79e2e00a0b50100201cef');
assert.equal(reportBuild.releaseEvidenceEndpoint,classroomBuild.releaseEvidenceEndpoint);
assert.equal(reportBuild.releaseReviewerAuthority,classroomBuild.releaseReviewerAuthority);
const reportContract=JSON.parse(reportRead(f));
assert.equal(reportContract.buildIdentity,reportBuild.build);
assert.deepEqual({...reportContract,buildIdentity:classroomContract.buildIdentity},classroomContract);
const classroomQuery=attendanceQuery+classroomSuffix;
assert.equal(reportRead('sw.js').split('\n')[0].split(classroomQuery+reportSuffix).length-1,5);
assert.equal(reportRead('sw.js').replaceAll(classroomQuery+reportSuffix,classroomQuery),classroomRead('sw.js'));
for (const source of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_attendance_authority_adapter.js','src/arc_v8_storage.js']) assert.equal(reportRead(source),classroomRead(source),source);
console.log('PASS attendance report candidate identity and unchanged transport/storage contracts');

const visitorRead=f=>cp.execFileSync('git',['show','5a9cc92565717e6abca31d10e3871cfdd0be5f4d:'+f],{encoding:'utf8'}),visitorBuild=build(visitorRead('app-build.js')),visitorSuffix='-prior-shop-visit-review-1';
assert.equal(visitorBuild.build,reportBuild.build+visitorSuffix);
assert.equal(visitorBuild.shell,reportBuild.shell+visitorSuffix);
assert.equal(visitorBuild.currentBuildLabel,'prior-shop-visit-review-1');
assert.equal(visitorBuild.releasePredecessorId,'arc-release-sha256:e318daf12aed977bff452c38e1564759aa35d573ee5be730c8a151d15ed39042');
assert.equal(visitorBuild.releaseEvidenceEndpoint,reportBuild.releaseEvidenceEndpoint);
assert.equal(visitorBuild.releaseReviewerAuthority,reportBuild.releaseReviewerAuthority);
const visitorContract=JSON.parse(visitorRead(f));
assert.equal(visitorContract.buildIdentity,visitorBuild.build);
assert.deepEqual({...visitorContract,buildIdentity:reportContract.buildIdentity},reportContract);
const reportQuery=classroomQuery+reportSuffix;
assert.equal(visitorRead('sw.js').split('\n')[0].split(reportQuery+visitorSuffix).length-1,5);
assert.equal(visitorRead('sw.js').replaceAll(reportQuery+visitorSuffix,reportQuery),reportRead('sw.js'));
for(const source of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(visitorRead(source),reportRead(source),source);
console.log('PASS prior shop visitor candidate identity and unchanged transport/storage schemas');

const checkoutRead=f=>cp.execFileSync('git',['show','871f28f8725992dfd706687c8b08c63bfc6c04d7:'+f],{encoding:'utf8'}),checkoutBuild=build(checkoutRead('app-build.js')),checkoutSuffix='-same-day-shop-checkout-atomic-1';
assert.equal(checkoutBuild.build,visitorBuild.build+checkoutSuffix);
assert.equal(checkoutBuild.shell,visitorBuild.shell+checkoutSuffix);
assert.equal(checkoutBuild.currentBuildLabel,'same-day-shop-checkout-atomic-1');
assert.equal(checkoutBuild.releasePredecessorId,'arc-release-sha256:52537efeacc5a8e751b0be60f0f5ba647df26b530d97bfbbd85090c3a28e0a06');
assert.equal(checkoutBuild.releaseEvidenceEndpoint,visitorBuild.releaseEvidenceEndpoint);
assert.equal(checkoutBuild.releaseReviewerAuthority,visitorBuild.releaseReviewerAuthority);
const checkoutContract=JSON.parse(checkoutRead(f));
assert.equal(checkoutContract.buildIdentity,checkoutBuild.build);
assert.deepEqual({...checkoutContract,buildIdentity:visitorContract.buildIdentity},visitorContract);
const visitorQuery=reportQuery+visitorSuffix;
assert.equal(checkoutRead('sw.js').split('\n')[0].split(visitorQuery+checkoutSuffix).length-1,5);
assert.equal(checkoutRead('sw.js').replaceAll(visitorQuery+checkoutSuffix,visitorQuery),visitorRead('sw.js'));
for(const source of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(checkoutRead(source),visitorRead(source),source);
console.log('PASS same-day shop checkout candidate identity and unchanged transport/storage schemas');

{
const frozenRead=f=>cp.execFileSync('git',['show','ef314f40610369d400ecdfca97d8e9c02071669d:'+f],{encoding:'utf8'}),frozenBuild=build(frozenRead('app-build.js')),currentRead=f=>cp.execFileSync('git',['show','39f62b654666b8dccabbab618de0892fbf547931:'+f],{encoding:'utf8'}),candidateBuild=build(currentRead('app-build.js')),candidateSuffix='-january-startup-recovery-1';
assert.equal(candidateBuild.build,frozenBuild.build+candidateSuffix);
assert.equal(candidateBuild.shell,frozenBuild.shell+candidateSuffix);
assert.equal(candidateBuild.currentBuildLabel,'january-startup-recovery-1');
assert.equal(candidateBuild.releasePredecessorId,'arc-release-sha256:1db93cddb04a47def1a28e6d849b1c017d393588ceff471017733e16e3ef3111');
assert.deepEqual(Array.from(candidateBuild.releaseCompatibleBaseIds),['arc-release-sha256:52537efeacc5a8e751b0be60f0f5ba647df26b530d97bfbbd85090c3a28e0a06']);
assert.equal(candidateBuild.releaseReviewerAuthority,frozenBuild.releaseReviewerAuthority);
assert.equal(candidateBuild.releaseEvidenceEndpoint,frozenBuild.releaseEvidenceEndpoint);
const candidateContract=JSON.parse(currentRead(f)),frozenContract=JSON.parse(frozenRead(f));assert.equal(candidateContract.buildIdentity,candidateBuild.build);
assert.deepEqual({...candidateContract,buildIdentity:frozenContract.buildIdentity},frozenContract);
assert.equal(currentRead('sw.js').split(candidateSuffix).length-1,5);
assert.equal(currentRead('sw.js').replaceAll(candidateSuffix,''),frozenRead('sw.js'));
for(const path of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(currentRead(path),frozenRead(path),path);
console.log('PASS January startup candidate preserves independently reviewed exact updater transport, rollback bases and storage.');
}

{
const priorRead=f=>cp.execFileSync('git',['show','39f62b654666b8dccabbab618de0892fbf547931:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>cp.execFileSync('git',['show','2fcc3f7ccf2d52c2043d26ea08bfd55cfe8edd09:'+f],{encoding:'utf8'}),nextBuild=build(nextRead('app-build.js')),suffix='-january-classroom-workflow-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'january-classroom-workflow-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:d2259c9b83fc954e62a28823a27a9210f99dcc24fcf13f6f5481dcbe87b3a784');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(nextRead(file),priorRead(file),file);console.log('PASS January classroom workflow direct release identity and unchanged transport/storage');
}

{
const priorRead=f=>cp.execFileSync('git',['show','2fcc3f7ccf2d52c2043d26ea08bfd55cfe8edd09:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>cp.execFileSync('git',['show','177904e57a06cb9d4dd67a0f9a707357d250b219:'+f],{encoding:'utf8'}),nextBuild=build(nextRead('app-build.js')),suffix='-january-semester-setup-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'january-semester-setup-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:afc64534a8a805ad70064a04060e30f18bcebe5e3addc8125d873a2d75f1ca5a');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(nextRead(file),priorRead(file),file);console.log('PASS January semester setup direct release identity and unchanged transport/storage');
}

{
const priorRead=f=>cp.execFileSync('git',['show','177904e57a06cb9d4dd67a0f9a707357d250b219:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>cp.execFileSync('git',['show','bf67dc760479446b92d7640bba2298a3743cd4a8:'+f],{encoding:'utf8'}),nextBuild=build(nextRead('app-build.js')),suffix='-january-repeat-worksheet-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'january-repeat-worksheet-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:7466cfeb5aed4455aa3de90509dd3c31b5707a1c767f79a5f88e0dac25fbc612');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(nextRead(file),priorRead(file),file);console.log('PASS January repeated worksheet direct release identity and unchanged transport/storage');
}

{
const priorRead=f=>cp.execFileSync('git',['show','bf67dc760479446b92d7640bba2298a3743cd4a8:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>cp.execFileSync('git',['show','57c9bd5139f04f26a988def570c93843c31545fc:'+f],{encoding:'utf8'}),nextBuild=build(nextRead('app-build.js')),suffix='-january-project-quick-note-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'january-project-quick-note-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:a04153840a0ba5501b9bb8489ad5ec018518b17f6cfecc5159bb663c19ac76d4');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(nextRead(file),priorRead(file),file);console.log('PASS January Quick Project Note direct release identity and unchanged transport/storage');
}

{
const priorRead=f=>cp.execFileSync('git',['show','57c9bd5139f04f26a988def570c93843c31545fc:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>cp.execFileSync('git',['show','9b4b14bf3b473035b58ba2c5c5b016e50bcbf4ba:'+f],{encoding:'utf8'}),nextBuild=build(nextRead('app-build.js')),suffix='-january-project-assessment-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'january-project-assessment-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:efcaf9c794afc2579238fa34d68f19d6e0dbc074b5df78a9ec55accaf98c63ee');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(nextRead(file),priorRead(file),file);console.log('PASS January Project Assessment direct release identity and unchanged transport/storage');
}

{
const priorRead=f=>cp.execFileSync('git',['show','9b4b14bf3b473035b58ba2c5c5b016e50bcbf4ba:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>cp.execFileSync('git',['show','84e5132c3dc2a73dab5fbfa8abdbcd8b9921651e:'+f],{encoding:'utf8'}),nextBuild=build(nextRead('app-build.js')),suffix='-january-material-recovery-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'january-material-recovery-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:fd810fdb2e1d8230ae434961c1e25ca68ee2b0a40812e5c48ff3e92b69032041');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(nextRead(file),priorRead(file),file);console.log('PASS January Material Recovery direct release identity and unchanged transport/storage');
}

{
const priorRead=f=>cp.execFileSync('git',['show','84e5132c3dc2a73dab5fbfa8abdbcd8b9921651e:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>cp.execFileSync('git',['show','24715e93bd53cc1e3c2b7ca3fc8f9e63aa79e4ad:'+f],{encoding:'utf8'}),nextBuild=build(nextRead('app-build.js')),suffix='-january-update-truth-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'january-update-truth-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:a5fadad49185e2bb2502f7b71a0da381265325dac479a6f98d31fc5941b2d298');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(nextRead(file),priorRead(file),file);console.log('PASS January Update Truth direct release identity and unchanged transport/storage');
}


{
const priorRead=f=>cp.execFileSync('git',['show','24715e93bd53cc1e3c2b7ca3fc8f9e63aa79e4ad:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>cp.execFileSync('git',['show','9b5e4cdfeaeea96b6db7b9930c4c3127c063f2eb:'+f],{encoding:'utf8'}),nextBuild=build(nextRead('app-build.js')),suffix='-january-classroom-records-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'january-classroom-records-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:8952aa3b3dfefa8780a141b470a57ac309d42a85adf9a4ed417caa89d7cdbd39');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(nextRead(file),priorRead(file),file);console.log('PASS January Classroom Records direct release identity and unchanged transport/storage');
}


{
const priorRead=f=>cp.execFileSync('git',['show','9b5e4cdfeaeea96b6db7b9930c4c3127c063f2eb:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>cp.execFileSync('git',['show','877dcf950a034153c9d85bd0016bbb095ee3e887:'+f],{encoding:'utf8'}),nextBuild=build(nextRead('app-build.js')),suffix='-january-recovery-scan-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'january-recovery-scan-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:b600e2a91abbd633b4c5643b5109e3f20e11307e99365955c0caa9dfd86c9777');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(nextRead(file),priorRead(file),file);assert.equal(nextRead('src/arc_runtime_release_transport.js'),cp.execFileSync('git',['show','e09b39a25fa47fb2c4edc5c37bc39f61d4fe0fae:src/arc_runtime_release_transport.js'],{encoding:'utf8'}));console.log('PASS January Recovery Scan direct release identity, reviewed transport and unchanged storage');
}

{
const priorRead=f=>cp.execFileSync('git',['show','877dcf950a034153c9d85bd0016bbb095ee3e887:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>cp.execFileSync('git',['show','38a7193206df65170ef712783227c2ebd5ed083e:'+f],{encoding:'utf8'}),nextBuild=build(nextRead('app-build.js')),suffix='-january-semester-roster-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'january-semester-roster-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:7f74ca58b508bb5029f04ccc49df156014121b8c671349c11506a26e2ae4d401');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js'])assert.equal(nextRead(file),priorRead(file),file);assert.equal(nextRead('src/arc_v8_academic_semester_transition.js'),cp.execFileSync('git',['show','805534b3ad0ea1f91c13d2a091b5055afaaaf5d8:src/arc_v8_academic_semester_transition.js'],{encoding:'utf8'}));console.log('PASS January Semester Roster direct release identity and unchanged transport/storage');
}


{
const priorRead=f=>cp.execFileSync('git',['show','38a7193206df65170ef712783227c2ebd5ed083e:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>cp.execFileSync('git',['show','ade8a0dcb38b77d2f2444bc2826145f1f4d3e36a:'+f],{encoding:'utf8'}),nextBuild=build(nextRead('app-build.js')),suffix='-january-calendar-quarter-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'january-calendar-quarter-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:589f9f2e65d9e4b4f40831ed11b8540ae28d0a8494f35dfd38a2606a280f7603');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js','src/arc_v8_academic_semester_transition.js'])assert.equal(nextRead(file),priorRead(file),file);console.log('PASS January Classroom Sweep direct release identity and unchanged transport/storage/semester owner');
}

{
const priorRead=f=>cp.execFileSync('git',['show','ade8a0dcb38b77d2f2444bc2826145f1f4d3e36a:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>cp.execFileSync('git',['show','30f7084fbe5ecd7f31f0519d0c9a3a1ca213e27d:'+f],{encoding:'utf8'}),nextBuild=build(nextRead('app-build.js')),suffix='-booth-global-maintenance-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'booth-global-maintenance-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:e050184b05237d6fdc2a625e8be70a7569bb10dac3cbb8ece76fb9bea3d8e5a4');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js','src/arc_v8_academic_semester_transition.js'])assert.equal(nextRead(file),priorRead(file),file);console.log('PASS Booth global maintenance direct release identity and unchanged transport/storage/semester owner');
}

{
const priorRead=f=>cp.execFileSync('git',['show','30f7084fbe5ecd7f31f0519d0c9a3a1ca213e27d:'+f],{encoding:'utf8'}),priorBuild=build(priorRead('app-build.js')),nextRead=f=>fs.readFileSync(f,'utf8'),nextBuild=build(nextRead('app-build.js')),suffix='-class-entry-guidance-1';
assert.equal(nextBuild.build,priorBuild.build+suffix);assert.equal(nextBuild.shell,priorBuild.shell+suffix);assert.equal(nextBuild.currentBuildLabel,'class-entry-guidance-1');assert.equal(nextBuild.releasePredecessorId,'arc-release-sha256:bb291289b39fd51583a14ef2d60b554496e58ec001bf6e2251570e37d6de6468');assert.deepEqual(Array.from(nextBuild.releaseCompatibleBaseIds),[]);assert.equal(nextBuild.releaseReviewerAuthority,priorBuild.releaseReviewerAuthority);assert.equal(nextBuild.releaseEvidenceEndpoint,priorBuild.releaseEvidenceEndpoint);
const priorContract=JSON.parse(priorRead(f)),nextContract=JSON.parse(nextRead(f));assert.equal(nextContract.buildIdentity,nextBuild.build);assert.deepEqual({...nextContract,buildIdentity:priorContract.buildIdentity},priorContract);assert.equal(nextRead('sw.js').split(suffix).length-1,5);assert.equal(nextRead('sw.js').replaceAll(suffix,''),priorRead('sw.js'));for(const file of ['src/arc_runtime_release_transport.js','src/arc_update_release_distribution.js','src/arc_v8_storage.js','src/arc_v8_academic_semester_transition.js'])assert.equal(nextRead(file),priorRead(file),file);console.log('PASS Class entry guidance direct release identity and unchanged transport/storage/semester owner');
}

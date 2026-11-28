const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const p=path.join(__dirname,'arc_technical_score_atomic.test.js'),m=new Module(p,module),text=fs.readFileSync(p,'utf8');
m.filename=p;m.paths=Module._nodeModulePaths(__dirname);m._compile(text.slice(0,text.lastIndexOf('(async()=>{'))+'\nmodule.exports={fixture};',p);
const S=require('../src/arc_v8_storage').STORES;
const fixtures=[['Practice','wt',null],['Skill Challenge','awt',100]];
const mode=process.argv[2]||'fixed';
(async()=>{
for(const [type,course,points] of fixtures){
 const f=await m.exports.fixture({scored:false});
 const input={activityType:type,title:'Fictional '+type,courseIds:[course],pointsPossible:points,version:{versionNumber:1,publicationState:'Approved'}};
 const existing=(await f.db.query(S.activityDefinitions)).length, versions=(await f.db.query(S.activityVersions)).length;
 await assert.rejects(f.p6.runIsolated('activity-definition-create',{...input,version:{...input.version,projectCheckpoints:[{code:"not-allowed-here"}]}}),e=>!!e.code);
 const leaked=(await f.db.query(S.activityDefinitions)).length-existing;
 assert.equal((await f.db.query(S.activityVersions)).length,versions);
 if(mode==='reproduce'){assert.equal(leaked,1);console.log(type+' leaves one orphan on initial-version rejection');continue}
 assert.equal(leaked,0,type+' initial version rejection cannot leave a definition');
 const stores=[S.gradebookEntries,S.evidenceRecords,S.activityAssignments];const sideCounts=await Promise.all(stores.map(async s=>(await f.db.query(s)).length));const before=f.db.snapshot();f.db.fault(({store})=>store===S.activityVersions);
 await assert.rejects(f.p6.runIsolated('activity-definition-create',input));
 assert.deepEqual(f.db.snapshot(),before,type+' late failed version write must roll back the definition and version');
 f.db.fault(()=>false);
 const ok=await f.p6.runIsolated('activity-definition-create',input);
 assert.equal(ok.definition.definitionId,ok.version.definitionId);
 assert.deepEqual(ok.definition.courseIds,[course]);
 assert.equal(!!ok.version.grading.graded,type==='Skill Challenge');
 if(type==='Skill Challenge')assert.equal(ok.version.grading.conversion[3],90);
 assert.equal((await f.db.query(S.activityDefinitions)).length,existing+1);
 assert.equal((await f.db.query(S.activityVersions)).length,versions+1);
 assert.deepEqual(await Promise.all(stores.map(async s=>(await f.db.query(s)).length)),sideCounts);
 console.log('PASS '+type+' atomic creation, scoring policy and side-effect boundary');
 if(course==='awt'){
  await f.db.add(S.courses,{courseId:'awt',code:'AWT'});
  await f.db.put(S.sections,{...await f.db.read(S.sections,'sec1'),courseId:course});
  await f.db.put(S.enrollments,{...await f.db.read(S.enrollments,'e1'),courseId:course});
 }
 const priorAssignment=await f.p6.runIsolated('activity-assign',{versionId:ok.version.versionId,sectionId:'sec1',studentIds:['s1'],assignedDate:'2026-10-05'});
 const revise={activityType:type,definitionId:ok.definition.definitionId,sourceVersionId:ok.version.versionId,expectedRevision:ok.definition.revision,title:'Updated '+type};
 const initial=f.db.snapshot();
 await assert.rejects(f.p6.runIsolated('activity-definition-revise',{...revise,activityType:type==='Practice'?'Skill Challenge':'Practice'}),{code:'ACTIVITY_VERSION_SCOPE_MISMATCH'});
 f.db.fault(({store})=>store===S.activityVersions);
 await assert.rejects(f.p6.runIsolated('activity-definition-revise',revise));
 assert.deepEqual(f.db.snapshot(),initial,type+' edit failure must restore definition, versions and assignments');
 f.db.fault(()=>false);
 const updated=await f.p6.runIsolated('activity-definition-revise',revise);
 assert.equal(updated.definition.title,revise.title);
 assert.equal(updated.definition.revision,revise.expectedRevision+1);
 assert.equal(updated.version.versionNumber,2);
 assert.equal(updated.version.titleSnapshot,revise.title);
 assert.deepEqual(await f.db.read(S.activityVersions,ok.version.versionId),ok.version);
 assert.deepEqual(await f.db.read(S.activityAssignments,priorAssignment.assignment.assignmentId),priorAssignment.assignment);
 const committed=f.db.snapshot();
 await assert.rejects(f.p6.runIsolated('activity-definition-revise',revise),{code:'WRITE_CONFLICT'});
 await assert.rejects(f.p6.runIsolated('activity-definition-revise',{...revise,expectedRevision:updated.definition.revision,title:'Stale title'}),{code:'DUPLICATE_VERSION'});
 assert.deepEqual(f.db.snapshot(),committed,type+' a stale or duplicate write cannot change any persisted record');
 console.log('PASS '+type+' atomic edit, duplicate handling, and historical assignment preservation');
}

 const html=require('fs').readFileSync('index.html','utf8');
 const start=html.indexOf('async function saveOwnedActivity('),end=html.indexOf('\nfunction ',start);
 assert(start>=0&&end>start,'Normal create handler not found');
 const button={disabled:false},title={value:'Fictional practice'},result={textContent:''},directions={value:'Fictional directions'};
 const selector={'button[data-owned-activity-save]':button,'#ownedActivityTitle':title,'#ownedActivityResult':result,'#ownedActivityInstructions':directions};
 const editor={dataset:{},querySelector:s=>selector[s]};
 let count=0,complete,closed=0;editor.dataset.activityOrigin='live:0';editor.remove=()=>closed++;
 const context={requireOwnedActivityOrigin:origin=>{assert.equal(origin,'live:0');return false;},document:{getElementById:id=>id==='ownedActivityOverlay'?editor:selector['#'+id]},routeProjectTechnicalAuthority:()=>{count++;return new Promise((resolve,reject)=>{complete={resolve,reject};});},removeById:()=>closed++,showArcFeedback:()=>{},renderPracticeLibrary:()=>{}};
 require('vm').runInNewContext(html.slice(start,end),context);
 const first=context.saveOwnedActivity('Practice','wt',editor);
 assert.equal(button.disabled,true);await context.saveOwnedActivity('Practice','wt',editor);assert.equal(count,1);
 complete.reject(Object.assign(Error('Fictional abort'),{code:'TRANSACTION_ABORTED'}));await first;
 assert.equal(closed,0);assert.equal(button.disabled,false);assert.match(result.textContent,/TRANSACTION_ABORTED/);
 const retry=context.saveOwnedActivity('Practice','wt',editor);
 assert.equal(count,2);complete.resolve();await retry;
 assert.equal(closed,1);assert.equal(button.disabled,false);assert(!editor.dataset.saving);
 console.log('PASS Create ignores a concurrent tap and permits retry after abort');

})().catch(e=>{console.error(e);process.exitCode=1});

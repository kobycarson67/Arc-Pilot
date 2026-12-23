const assert=require('node:assert/strict'),Storage=require('../src/arc_v8_storage'),Coordinator=require('../src/arc_v8_academic_semester_transition'),Academic=require('../src/arc_v8_academic');
const S=Storage.STORES,keys={[S.students]:'studentId',[S.enrollments]:'enrollmentId',[S.scheduleAssignments]:'scheduleAssignmentId',[S.sections]:'sectionId'};
const from='2026-08-20',sourceDate='2026-12-11',target='2027-01-04',targetEnd='2027-05-13';
function fixture({actions=['continue','end'],reverse=false,crossYear=false,future=[],bounded=false,otherCourse=false}={}){
 const maps=Object.fromEntries(Object.values(S).map(s=>[s,new Map()]));let n=0,restores=0,adminWrites=0;
 const copy=x=>x==null?x:structuredClone(x),put=(s,v)=>maps[s].set(v[keys[s]||'id'],copy(v)),snapshot=()=>Object.fromEntries(Object.entries(maps).map(([s,m])=>[s,Array.from(m.entries()).map(copy)])),restore=x=>Object.entries(x).forEach(([s,rows])=>maps[s]=new Map(rows.map(copy)));
 function student(id){put(S.students,{studentId:id,preferredName:id,lifecycle:'active',revision:1})}
 function enrollment(id,studentId,courseId='arc-course-wt',year='y',start=from){put(S.enrollments,{enrollmentId:id,studentId,courseId,schoolYearId:year,enrollmentStart:start,enrollmentEnd:null,status:'active',lifecycle:'active',revision:1})}
 function assignment(id,enrollmentId,sectionId,effectiveFrom=from,effectiveTo=null,lifecycle='active'){put(S.scheduleAssignments,{scheduleAssignmentId:id,enrollmentId,sectionId,effectiveFrom,effectiveTo,lifecycle,revision:1})}
 student('fictional-1');enrollment('e1','fictional-1');if(otherCourse)enrollment('e2','fictional-1','arc-course-awt');
 for(const id of ['a','b'])put(S.sections,{sectionId:id,courseId:id==='b'&&otherCourse?'arc-course-awt':'arc-course-wt',schoolYearId:'y',lifecycle:'active',revision:1});
 assignment('a1','e1','a',from,bounded?sourceDate:null);assignment('b1',otherCourse?'e2':'e1','b');
 for(const f of future){if(f.enrollmentId==='future') {student('fictional-future');enrollment('future','fictional-future','arc-course-wt','y',f.effectiveFrom)};assignment(f.id,f.enrollmentId,f.sectionId,f.effectiveFrom,f.effectiveTo||null,f.lifecycle||'active')}
 const query=async(s,index,key)=>Array.from(maps[s].values()).filter(v=>!index||index==='by_section'&&v.sectionId===key||index==='by_enrollment'&&v.enrollmentId===key).map(copy);
 let failAdd=false;const storage={generateId:()=> 'generated-'+(++n),query,read:async(s,k)=>copy(maps[s].get(k)),transaction:async(stores,fn)=>{let before=snapshot();try{return await fn({query,get:async(s,k)=>copy(maps[s].get(k)),put:async(s,v)=>put(s,v),add:async(s,v)=>{if(failAdd&&s===S.scheduleAssignments)throw Error('injected write failure');put(s,v)}})}catch(e){restore(before);throw e}}};
 let choices=['a','b'].map((sectionId,i)=>({sectionId,action:actions[i],periodCode:String(i+1),expectedRevision:1}));if(reverse)choices.reverse();
 const schedule={ready:true,choices,effectiveFrom:target,targetEffectiveTo:targetEnd,targetSchoolYearId:crossYear?'next-y':'y',targetSemesterId:'spring'};
 const admin={previewSemesterTransition:async()=>copy(schedule),prepareRecovery:async()=>({token:'fixture'}),applySemesterTransition:async()=>{adminWrites++;return {results:choices.map(c=>({sourceSectionId:c.sectionId,sectionId:c.action==='end'?null:crossYear||c.action==='new'?c.sectionId+'-next':c.sectionId}))}}};
 let backupSnapshot;const backup={exportBackup:async()=>{backupSnapshot=snapshot();return{verification:{verified:true},package:{manifest:{packageIntegrity:{checksum:'fictional'}}},text:'fixture'}},restoreBackup:async()=>{restores++;restore(backupSnapshot);return{parity:{matched:true}}}};
 const coordinator=Coordinator.create({storage,administration:admin,backup,now:()=>target+'T12:00:00Z'}),academic=Academic.create({storage}),input={sourceDate};
 return {coordinator,academic,input,maps,put,snapshot,fail:()=>failAdd=true,restores:()=>restores,adminWrites:()=>adminWrites,async apply(){const p=await coordinator.prepareRecovery(input);return coordinator.apply(input,p.token)}};
}
async function roster(f,section,day=target){return (await f.academic.rosterForSection(section,day)).map(x=>x.studentId)}
(async()=>{
 for(const reverse of [false,true])for(const action of ['end','new']){
  const f=fixture({actions:['continue',action],reverse,bounded:true});await f.apply();
  assert.deepEqual(await roster(f,'a'),['fictional-1']);assert.deepEqual(await roster(f,'b'),[]);
  assert.equal(f.maps[S.enrollments].get('e1').lifecycle,'active');assert.equal(f.maps[S.scheduleAssignments].get('a1').effectiveTo,sourceDate);
  assert.deepEqual(await roster(f,'a',sourceDate),['fictional-1']);assert.deepEqual(await roster(f,'b',sourceDate),['fictional-1']);
 }
 for(const reverse of [false,true]){
  let f=fixture({actions:['continue','continue'],reverse,crossYear:true});await f.apply();
  assert.deepEqual(await roster(f,'a-next'),['fictional-1']);assert.deepEqual(await roster(f,'b-next'),['fictional-1']);
  assert.equal([...f.maps[S.enrollments].values()].filter(e=>e.lifecycle==='active').length,1);
  f=fixture({actions:['end','end'],reverse});await f.apply();assert.equal(f.maps[S.enrollments].get('e1').lifecycle,'closed');assert.deepEqual(await roster(f,'a'),[]);assert.deepEqual(await roster(f,'b'),[]);
  f=fixture({actions:['continue','end'],reverse,otherCourse:true});await f.apply();assert.equal(f.maps[S.enrollments].get('e1').lifecycle,'active');assert.equal(f.maps[S.enrollments].get('e2').lifecycle,'closed');
 }
 let f=fixture({bounded:true,future:[{id:'spring-only',enrollmentId:'future',sectionId:'a',effectiveFrom:'2027-01-11'},{id:'dropped',enrollmentId:'e1',sectionId:'a',effectiveFrom:from,effectiveTo:'2026-11-01',lifecycle:'ended'}]});
 let p=await f.coordinator.preview(f.input);assert.deepEqual(p.academic.map(a=>a.scheduleAssignmentId).sort(),['a1','b1']);
 const saved=f.maps[S.scheduleAssignments].get('spring-only');await f.apply();assert.deepEqual(f.maps[S.scheduleAssignments].get('spring-only'),saved);assert.deepEqual(await roster(f,'a','2027-01-11'),['fictional-1','fictional-future']);
 for(const conflict of [{id:'future-conflict',enrollmentId:'e1',sectionId:'a',effectiveFrom:target},{id:'future-ended',enrollmentId:'future',sectionId:'b',effectiveFrom:target}]){
  f=fixture({future:[conflict]});let before=f.snapshot();await assert.rejects(f.coordinator.prepareRecovery(f.input),e=>e.code==='PRECONFIGURED_STUDENT_ASSIGNMENT');assert.deepEqual(f.snapshot(),before);assert.equal(f.adminWrites(),0);
 }
 f=fixture();const prepared=await f.coordinator.prepareRecovery(f.input);const row=f.maps[S.scheduleAssignments].get('a1');f.put(S.scheduleAssignments,{...row,revision:2});await assert.rejects(f.coordinator.apply(f.input,prepared.token),e=>e.code==='WRITE_CONFLICT');assert.equal(f.adminWrites(),0);
 // A distinct, unchosen placement in the interval between semesters remains exact.
 f=fixture({actions:['end','end'],bounded:true});const gapEnrollment=f.maps[S.enrollments].get('e1');const gap={...f.maps[S.scheduleAssignments].get('a1'),scheduleAssignmentId:'gap',sectionId:'external',effectiveFrom:'2026-12-12',effectiveTo:'2026-12-20'};f.put(S.scheduleAssignments,gap);
 // Close both source assignments earlier than the separate gap placement ends.
 f.put(S.scheduleAssignments,{...f.maps[S.scheduleAssignments].get('b1'),effectiveTo:sourceDate});await f.apply();assert.deepEqual(f.maps[S.enrollments].get('e1'),gapEnrollment);assert.deepEqual(f.maps[S.scheduleAssignments].get('gap'),gap);assert.deepEqual(await roster(f,'external','2026-12-20'),['fictional-1']);
 // A future enrollment in a source Section being replaced with a new-year ID cannot silently remain in the old Section.
 f=fixture({crossYear:true,future:[{id:'future-cross-year',enrollmentId:'future',sectionId:'a',effectiveFrom:target}]});f.put(S.enrollments,{...f.maps[S.enrollments].get('future'),schoolYearId:'next-y'});await assert.rejects(f.coordinator.prepareRecovery(f.input),e=>e.code==='PRECONFIGURED_STUDENT_ASSIGNMENT');assert.equal(f.adminWrites(),0);
 f=fixture({future:[{id:'future-stale',enrollmentId:'future',sectionId:'a',effectiveFrom:'2027-01-11'}]});const stale=await f.coordinator.prepareRecovery(f.input);f.put(S.scheduleAssignments,{...f.maps[S.scheduleAssignments].get('future-stale'),revision:2});await assert.rejects(f.coordinator.apply(f.input,stale.token),e=>e.code==='WRITE_CONFLICT');assert.equal(f.adminWrites(),0);
 f=fixture();let before=f.snapshot();f.fail();await assert.rejects(f.apply(),e=>e.rollback&&e.rollback.restored);assert.deepEqual(f.snapshot(),before);assert.equal(f.restores(),1);
 console.log('PASS shared enrollment, both orders, fresh/end, cross-year/different courses, dated cohort, future placement protection, stale guard and rollback');
})().catch(e=>{console.error(e);process.exitCode=1});

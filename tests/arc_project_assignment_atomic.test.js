const assert=require('assert'),Storage=require('../src/arc_v8_storage'),Project=require('../src/arc_v8_project'),Activity=require('../src/arc_v8_activity'),Adapter=require('../src/arc_project_technical_authority_adapter');

function memory(){
  const maps={};Object.values(Storage.STORES).forEach(s=>maps[s]=new Map());let id=1;
  const keys={students:'studentId',courses:'courseId',school_years:'schoolYearId',semesters:'semesterId',grading_periods:'gradingPeriodId',sections:'sectionId',course_enrollments:'enrollmentId',enrollment_schedule_assignments:'scheduleAssignmentId',activity_definitions:'definitionId',activity_versions:'versionId',activity_evidence_declarations:'declarationId',activity_assignments:'assignmentId',student_activities:'studentActivityId',activity_attempts:'attemptId',project_instances:'projectId',project_build_attempts:'buildId',project_checkpoint_events:'eventId',project_manual_need_events:'needEventId',project_rubric_assessments:'rubricAssessmentId'};
  const paths={course_enrollments:{by_student:"studentId"},activity_versions:{by_definition:"definitionId"},student_activities:{by_version:"versionId",by_student:"studentId"},project_instances:{by_student_activity:'studentActivityId',by_student:'studentId',by_enrollment:'enrollmentId',by_workflow:'workflowState'},project_build_attempts:{by_project:'projectId',by_project_sequence:['projectId','sequence'],by_state:'state'},project_checkpoint_events:{by_project:'projectId',by_build:'buildId',by_checkpoint:'checkpointCode',by_occurred_at:'occurredAt'},project_manual_need_events:{by_project:'projectId',by_occurred_at:'occurredAt'},project_rubric_assessments:{by_project:'projectId',by_lifecycle:'lifecycle',by_rubric_version:'rubricVersion'}};
  const clone=x=>x===undefined?undefined:structuredClone(x),match=(v,p,k)=>JSON.stringify(Array.isArray(p)?p.map(x=>v[x]):v[p])===JSON.stringify(k);
  function api(work){return{get:async(s,k)=>clone(work[s].get(k)),add:async(s,v)=>{let k=v[keys[s]];if(work[s].has(k))throw Error('duplicate');if(paths[s])for(const def of Object.values(paths[s]))if(Array.isArray(def)&&Array.from(work[s].values()).some(x=>match(x,def,def.map(p=>v[p]))))throw Error('duplicate index');work[s].set(k,clone(v));},put:async(s,v)=>work[s].set(v[keys[s]],clone(v)),query:async(s,i,k)=>Array.from(work[s].values()).filter(v=>!i||k===undefined||match(v,paths[s][i],k)).map(clone)}}
  return{generateId:()=>`00000000-0000-4000-8000-${(id++).toString(16).padStart(12,'0')}`,read:async(s,k)=>clone(maps[s].get(k)),add:async(s,v)=>api(maps).add(s,v),query:async(s,i,k)=>api(maps).query(s,i,k),async transaction(stores,fn){stores=Array.isArray(stores)?stores:[stores];let work={};Object.keys(maps).forEach(s=>work[s]=new Map(Array.from(maps[s]).map(([k,v])=>[k,clone(v)])));let result=await fn(api(work));stores.forEach(s=>maps[s]=work[s]);return result;},_maps:maps};
}

(async()=>{
 const S=Storage.STORES,storage=memory(), activity=Activity.create({storage,actor:'Fictional Instructor'}),project=Project.create({storage,actor:'Fictional Instructor'});
 const scopeById={};
 for(const id of ['a','b','c']){
   await storage.add(S.students,{studentId:id,lifecycle:'active'});
   await storage.add(S.enrollments,{enrollmentId:'e'+id,studentId:id,courseId:'wt',lifecycle:'active',enrollmentStart:'2026-08-01'});
   scopeById[id]={studentId:id,enrollmentId:'e'+id,sectionId:'sec',schoolYearId:'year',semesterId:'semester',courseId:'wt'};
 }
 const adapter=Adapter.create({authorityState:Adapter.states.V8_ISOLATED_VERIFICATION,databaseName:Adapter.isolatedDatabaseName,storage,projection:{fromV8:async()=>({scopeForStudent:id=>scopeById[id],rosterForSection:()=>Object.values(scopeById)})},activity,project,assessment:{}});
 const version=async title=>{let d=await activity.createDefinition({type:'Project',title,courseIds:['wt']});return (await activity.createVersion({definitionId:d.definitionId,versionNumber:1,publicationState:'Approved',projectCheckpoints:[]})).versionId;};
 const assign=async(v,ids,extra={})=>adapter.runIsolated('project-assign',{versionId:v,studentIds:ids,sectionId:'sec',assignedDate:'2027-01-04',...extra});
 const snap=async()=>JSON.stringify(await Promise.all(Object.values(S).map(k=>storage.query(k))));
 const v1=await version('first'),v2=await version('second'),v3=await version('third');
 await assign(v1,['b']);
 let before=await snap();
 await assert.rejects(assign(v2,['a','b']),e=>e.code==='ACTIVE_PROJECT_EXISTS');
 assert(await snap()===before,'second recipient refusal must roll back all five stores');
 let result=await assign(v2,['a','b'],{authorizeAdditionalActive:true});
 assert.equal(result.projects.length,2);assert.equal(result.studentActivities.length,2);
 assert(result.projects.every((x,i)=>x.project.studentActivityId===result.studentActivities[i].studentActivityId&&x.build.projectId===x.project.projectId&&x.needEvent.projectId===x.project.projectId));
 before=await snap();
 await assert.rejects(assign(v2,['a','b'],{authorizeAdditionalActive:true}),e=>e.code==='DUPLICATE_ASSIGNMENT_OCCURRENCE');
 assert.equal(await snap(),before,'repeat must not create additional records');
 // Simulate failed new project Need event after assignment and Project/build writes, as a real transaction fault.
 const tx=storage.transaction;
 storage.transaction=async (stores,fn)=>tx(stores,async native=>fn({...native,add:async(s,v)=>{if(s===S.projectNeedEvents)throw Error('fictional need fault');return native.add(s,v)}}));
 before=await snap();
 await assert.rejects(assign(v3,['c']),/fictional need fault/);
 assert.equal(await snap(),before,'fault must roll back assignment, recipient, project and build');
 storage.transaction=tx;
 assert.equal((await assign(v3,['c'])).projects.length,1);
 const v4=await version('full section');before=await snap();
 await assert.rejects(assign(v4,['a','b'],{origin:'Section',authorizeAdditionalActive:true}),e=>e.code==='ACADEMIC_SCOPE_MISMATCH');
 assert(await snap()===before,'stale full-section list wrote records');
 assert.equal((await assign(v4,['a','b','c'],{origin:'Section',authorizeAdditionalActive:true})).projects.length,3);

 console.log('PASS atomic Project assignment: active-project refusal, explicit additional, duplicate, injected rollback and retry');
})().catch(e=>{console.error(e);process.exitCode=1});

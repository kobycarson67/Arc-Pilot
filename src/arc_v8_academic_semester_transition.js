/* Recovery-gated P3/P4 Semester Transition coordinator. */
(function(root,factory){var req=typeof require==='function'?require:null,api=factory(root.ArcV8Storage||(req&&req('./arc_v8_storage')));if(typeof module==='object'&&module.exports)module.exports=api;else root.ArcV8AcademicSemesterTransition=api;}(this,function(Storage){
  'use strict';var S=Storage.STORES;
  function fail(code,message,context){var e=new Error(message);e.code=code;e.context=context||{};throw e;}
  function previous(day){var d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10);}
  function dated(day){return typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day+'T00:00:00Z'))&&new Date(day+'T00:00:00Z').toISOString().slice(0,10)===day;}
  function activeOn(row,day,from,to){return row.lifecycle==='active'&&row[from]<=day&&(!row[to]||row[to]>=day);}
  function compare(a,b){return String(a).localeCompare(String(b));}
  function closeAt(end,limit){return end&&end<limit?end:limit;}
  // Derive one decision per course enrollment, separately from each Section assignment.
  // All dated future authority remains untouched; ambiguous existing placements are not merged.
  function academicPlan(schedule,sourceDate,assignments,enrollments,sections){
    var sourceYearById=new Map(enrollments.map(e=>[e.enrollmentId,e])),choices=new Map(schedule.choices.map(c=>[c.sectionId,c])),sectionById=new Map(sections.map(s=>[s.sectionId,s]));
    if(choices.size!==schedule.choices.length)fail('INVALID_TRANSITION_CHOICE','Each outgoing Section requires one choice.');
    var academic=[],plans=[],endedAt=previous(schedule.effectiveFrom),outgoingKeys=new Set();
    for(var a of assignments){
      var choice=choices.get(a.sectionId);
      if(!choice||!activeOn(a,sourceDate,'effectiveFrom','effectiveTo'))continue;
      var e=sourceYearById.get(a.enrollmentId);
      if(!e||!activeOn(e,sourceDate,'enrollmentStart','enrollmentEnd')||e.status!=='active')fail('ACADEMIC_SCOPE_MISMATCH','Outgoing Section assignment lacks its active Enrollment on the selected snapshot date.',{scheduleAssignmentId:a.scheduleAssignmentId});
      var key=e.studentId+'|'+a.sectionId;if(outgoingKeys.has(key))fail('ACADEMIC_SCOPE_MISMATCH','Duplicate outgoing student placement requires review.',{sectionId:a.sectionId});outgoingKeys.add(key);
      academic.push({action:choice.action,studentId:e.studentId,enrollmentId:e.enrollmentId,scheduleAssignmentId:a.scheduleAssignmentId,sourceSectionId:a.sectionId,targetCourseId:e.courseId,targetSchoolYearId:schedule.targetSchoolYearId,assignmentRevision:a.revision,enrollmentRevision:e.revision,sourceFrom:a.effectiveFrom,sourceTo:a.effectiveTo||null,endedAt:closeAt(a.effectiveTo,endedAt)});
    }
    academic.sort((a,b)=>compare(a.scheduleAssignmentId,b.scheduleAssignmentId));
    var cohortIds=new Set(academic.map(a=>a.scheduleAssignmentId)),cohortEnrollments=new Set(academic.map(a=>a.enrollmentId));
    var future=assignments.filter(a=>a.lifecycle==='active'&&!cohortIds.has(a.scheduleAssignmentId)&&(!a.effectiveTo||a.effectiveTo>=sourceDate)&&(choices.has(a.sectionId)||cohortEnrollments.has(a.enrollmentId)));
    for(var a of future){
      var choice=choices.get(a.sectionId),e=sourceYearById.get(a.enrollmentId);
      if(choice&&(!a.effectiveTo||a.effectiveTo>=schedule.effectiveFrom)&&(!e||choice.action!=='continue'||e.schoolYearId!==schedule.targetSchoolYearId||(!sectionById.has(a.sectionId)||sectionById.get(a.sectionId).schoolYearId!==schedule.targetSchoolYearId)||academic.some(r=>r.action==='continue'&&r.studentId===e.studentId&&r.sourceSectionId===a.sectionId)))fail('PRECONFIGURED_STUDENT_ASSIGNMENT','A separately dated student placement already exists in a selected Section. Review it before applying the transition; no student placement will be overwritten.',{scheduleAssignmentId:a.scheduleAssignmentId,sectionId:a.sectionId});
    }
    for(var enrollmentId of [...cohortEnrollments].sort(compare)){
      var e=sourceYearById.get(enrollmentId),rows=academic.filter(r=>r.enrollmentId===enrollmentId),continues=rows.some(r=>r.action==='continue'),sameYear=e.schoolYearId===schedule.targetSchoolYearId,closeOn=closeAt(e.enrollmentEnd,rows.map(r=>r.endedAt).sort().pop()),remaining=future.filter(a=>a.enrollmentId===enrollmentId&&(!a.effectiveTo||a.effectiveTo>closeOn));
      if(!sameYear&&remaining.some(a=>!a.effectiveTo||a.effectiveTo>=schedule.effectiveFrom))fail('PRECONFIGURED_STUDENT_ASSIGNMENT','A separately dated placement still uses an outgoing-year Enrollment. Review it before starting the new year.',{enrollmentId});
      if(continues&&sameYear&&e.enrollmentEnd&&e.enrollmentEnd<schedule.effectiveFrom)fail('ACADEMIC_SCOPE_MISMATCH','An outgoing Enrollment ends before the selected continuation. Review the Enrollment before applying.',{enrollmentId});
      if(continues&&!sameYear&&plans.some(p=>!p.sameYear&&p.continues&&p.studentId===e.studentId&&p.courseId===e.courseId))fail('ACADEMIC_SCOPE_MISMATCH','Multiple outgoing Enrollments would create duplicate target course authority.',{enrollmentId});
      if(continues&&!sameYear&&enrollments.some(x=>x.enrollmentId!==enrollmentId&&x.studentId===e.studentId&&x.courseId===e.courseId&&x.schoolYearId===schedule.targetSchoolYearId&&x.lifecycle==='active'&&(!x.enrollmentEnd||x.enrollmentEnd>=schedule.effectiveFrom)))fail('PRECONFIGURED_STUDENT_ASSIGNMENT','A target-year Enrollment is already configured. Review it before applying the transition.',{enrollmentId});
      if(!sameYear&&remaining.length)closeOn=closeAt(e.enrollmentEnd,remaining.map(a=>a.effectiveTo).concat(closeOn).sort().pop());
      plans.push({enrollmentId,studentId:e.studentId,courseId:e.courseId,sameYear,continues,keepEnrollment:sameYear&&(continues||remaining.length>0),enrollmentRevision:e.revision,enrollmentStart:e.enrollmentStart,enrollmentEnd:e.enrollmentEnd||null,closeOn:closeOn});
    }
    // Freeze the identity, scope, dates and revisions of future/untouched rows
    // participating in decisions so changes invalidate the prepared recovery.
    var retained=future.map(a=>{var e=sourceYearById.get(a.enrollmentId);return {id:a.scheduleAssignmentId,sectionId:a.sectionId,enrollmentId:a.enrollmentId,revision:a.revision,from:a.effectiveFrom,to:a.effectiveTo||null,enrollmentRevision:e&&e.revision,enrollmentStart:e&&e.enrollmentStart,enrollmentEnd:e&&e.enrollmentEnd||null,enrollmentLifecycle:e&&e.lifecycle};}).sort((a,b)=>compare(a.id,b.id));
    return {academic:academic,enrollmentPlans:plans,retained:retained};
  }
  function create(options){options=options||{};var storage=options.storage,administration=options.administration,backup=options.backup,now=options.now||function(){return new Date().toISOString();},actor=options.actor||'Instructor',prepared=new Map();if(!storage||!administration||!backup)throw new Error('Semester Transition coordinator requires storage, Academic Administration, and Backup/Recovery.');
    async function preview(input){
      var schedule=await administration.previewSemesterTransition(input);if(!schedule.ready)return{ready:false,reason:schedule.reason,schedule:schedule,academic:[],pacing:'not-mutated'};
      var sourceDate=input&&input.sourceDate||previous(schedule.effectiveFrom);
      if(!dated(sourceDate)||sourceDate>=schedule.effectiveFrom)fail('INVALID_TRANSITION_DATE','The outgoing snapshot must precede the target Semester.');
      var plan=academicPlan(schedule,sourceDate,await storage.query(S.scheduleAssignments),await storage.query(S.enrollments),await storage.query(S.sections));
      return Object.assign({ready:true,schedule:schedule,sourceDate:sourceDate,pacing:'owned-by-curriculum-pacing-boundary',studentIdentityPreserved:true,historyAppendFirst:true},plan);
    }
    async function prepareRecovery(input){var p=await preview(input);if(!p.ready)return p;var recovery=await backup.exportBackup({purpose:'pre-semester-transition'});if(!recovery.verification||!recovery.verification.verified)fail('VERIFIED_RECOVERY_REQUIRED','Semester Transition requires a verified complete recovery package.');var adminRecovery=await administration.prepareRecovery(),token=storage.generateId();prepared.set(token,{preview:p,recovery:recovery,adminRecoveryToken:adminRecovery.token,used:false});return{ready:true,token:token,preview:p,recovery:{filename:recovery.filename,checksum:recovery.package.manifest.packageIntegrity.checksum,verified:true}};}
    async function apply(input,token){
      var p=prepared.get(token);if(!p||p.used)fail('VERIFIED_RECOVERY_REQUIRED','Semester Transition requires its unused verified recovery token.');p.used=true;
      var fresh=await preview(input);if(JSON.stringify(fresh)!==JSON.stringify(p.preview))fail('WRITE_CONFLICT','Semester Transition authority changed after recovery preparation.');
      try{
        var scheduleResult=await administration.applySemesterTransition(input,p.adminRecoveryToken),resultBySource=new Map(scheduleResult.results.map(x=>[x.sourceSectionId,x]));
        var academic=await storage.transaction([S.students,S.enrollments,S.scheduleAssignments,S.sections],async function(tx){
          var current=academicPlan(fresh.schedule,fresh.sourceDate,await tx.query(S.scheduleAssignments),await tx.query(S.enrollments),await tx.query(S.sections));
          if(JSON.stringify(current)!==JSON.stringify({academic:fresh.academic,enrollmentPlans:fresh.enrollmentPlans,retained:fresh.retained}))fail('WRITE_CONFLICT','Student academic context changed before Semester Transition.');
          var out=[],targets=new Map();
          // End only the outgoing cohort; never lengthen a pre-existing dated end.
          for(var row of fresh.academic){
            var assignment=await tx.get(S.scheduleAssignments,row.scheduleAssignmentId),enrollment=await tx.get(S.enrollments,row.enrollmentId),student=await tx.get(S.students,row.studentId);
            if(!assignment||!enrollment||!student||assignment.lifecycle!=='active'||enrollment.lifecycle!=='active'||assignment.revision!==row.assignmentRevision||enrollment.revision!==row.enrollmentRevision)fail('WRITE_CONFLICT','Student academic context changed before Semester Transition.',{studentId:row.studentId});
            await tx.put(S.scheduleAssignments,Object.assign({},assignment,{effectiveTo:row.endedAt,lifecycle:'ended',revision:(assignment.revision||0)+1,updatedAt:now(),updatedBy:actor}));
          }
          // One enrollment closure (and, across school years, one replacement) regardless of row order.
          for(var plan of fresh.enrollmentPlans){
            var e=await tx.get(S.enrollments,plan.enrollmentId),target=e;
            if(!plan.keepEnrollment)await tx.put(S.enrollments,Object.assign({},e,{enrollmentEnd:plan.closeOn,status:'closed',lifecycle:'closed',revision:(e.revision||0)+1,updatedAt:now(),updatedBy:actor}));
            if(plan.continues&&!plan.sameYear){
              target={enrollmentId:storage.generateId(),studentId:e.studentId,courseId:e.courseId,schoolYearId:fresh.schedule.targetSchoolYearId,enrollmentStart:fresh.schedule.effectiveFrom,enrollmentEnd:null,status:'active',lifecycle:'active',revision:1,createdAt:now(),createdBy:actor,updatedAt:now(),updatedBy:actor};await tx.add(S.enrollments,target);
            }
            if(plan.continues)targets.set(plan.enrollmentId,target);
          }
          for(var row of fresh.academic){
            if(row.action!=='continue'){out.push({studentId:row.studentId,endedAssignmentId:row.scheduleAssignmentId,enrollmentId:null,scheduleAssignmentId:null,sectionId:null});continue;}
            var choice=resultBySource.get(row.sourceSectionId),target=targets.get(row.enrollmentId);
            if(!choice||!choice.sectionId||!target)fail('SEMESTER_TRANSITION_SECTION_REQUIRED','Continue requires a target Section and Enrollment.');
            var next={scheduleAssignmentId:storage.generateId(),enrollmentId:target.enrollmentId,sectionId:choice.sectionId,effectiveFrom:fresh.schedule.effectiveFrom,effectiveTo:target.enrollmentEnd||null,reason:'semester_transition_continue',source:'instructor',lifecycle:'active',revision:1,createdAt:now(),createdBy:actor,updatedAt:now(),updatedBy:actor};
            await tx.add(S.scheduleAssignments,next);out.push({studentId:row.studentId,endedAssignmentId:row.scheduleAssignmentId,enrollmentId:target.enrollmentId,scheduleAssignmentId:next.scheduleAssignmentId,sectionId:choice.sectionId});
          }
          return out;
        });
        return{preview:fresh,schedule:scheduleResult,academic:academic,studentIdentityPreserved:true,historyAppendFirst:true,pacingBoundary:'unchanged; Curriculum/Pacing remains V7_ONLY'};
      }catch(error){try{var restored=await backup.restoreBackup(p.recovery.text||p.recovery.package);if(!restored.parity||!restored.parity.matched)fail('ROLLBACK_PARITY_FAILED','Semester Transition recovery did not restore exact parity.');error.rollback={restored:true,parity:restored.parity};}catch(rollbackError){error.rollbackError=rollbackError;}throw error;}
    }
    return{preview:preview,prepareRecovery:prepareRecovery,apply:apply};
  }
  return{create:create};
}));

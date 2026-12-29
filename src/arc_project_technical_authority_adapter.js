/* Stage 14 P6 Project, Activity, and Technical authority boundary. */
(function(root,factory){var api=factory(root.ArcV8Storage||(typeof require==='function'?require('./arc_v8_storage'):null),root.ArcV8Activity||(typeof require==='function'?require('./arc_v8_activity'):null),function(){return root.ArcProjectBank||(typeof require==='function'?require('./project_bank'):null);});if(typeof module==='object'&&module.exports)module.exports=api;else root.ArcProjectTechnicalAuthorityAdapter=api;}(this,function(Storage,Activity,projectBankModule){
  'use strict';
  var V7='V7_ONLY',ISOLATED='V8_ISOLATED_VERIFICATION',AUTHORITATIVE='V8_AUTHORITATIVE',ISOLATED_DB='arc_classroom_v8_p6_verification',PRODUCTION_DB='arc_classroom_v8';
  function fail(code,message,context){var e=new Error(message);e.code=code;e.context=context||{};throw e;}
  function create(options){options=options||{};var state=options.authorityState||V7,databaseName=String(options.databaseName||''),storage=options.storage||null,projection=options.projection||null,activity=options.activity||null,project=options.project||null,assessment=options.assessment||null,gate=options.activationGate,verifyGate=options.verifyActivationGate;if([V7,ISOLATED,AUTHORITATIVE].indexOf(state)<0)fail('AUTHORITY_STATE_BLOCKED','Project/Technical adapter refuses an unapproved authority state.');if(state===ISOLATED&&(databaseName!==ISOLATED_DB||!storage||!projection||!activity||!project||!assessment))fail('ISOLATED_AUTHORITY_REQUIRED','v8 Project/Technical verification is hard-bound to the isolated P6 database.',{databaseName:databaseName});if(state===AUTHORITATIVE&&(databaseName!==PRODUCTION_DB||!storage||!projection||!activity||!project||!assessment||typeof verifyGate!=='function'||!verifyGate(gate)))fail('BATCH_A_GATE_REQUIRED','Authoritative Project/Technical operations require the exact verified Batch A gate.');
    function legacy(action,payload,mutation){if(state!==V7)fail('LEGACY_AUTHORITY_BLOCKED','Legacy mutation is available only in V7_ONLY.',{action:action});if(typeof mutation!=='function')fail('LEGACY_MUTATION_REQUIRED','V7_ONLY requires exactly one explicit legacy mutation.',{action:action});return mutation(payload);}
    async function view(payload){return projection.fromV8(storage,{day:payload.schoolDate||payload.assignedDate||payload.day,selectedSectionId:payload.sectionId,currentPeriodCode:payload.currentPeriodCode});}
    async function scopes(payload){var v=await view(payload),ids=payload.studentIds||[payload.studentId],out=ids.map(function(id){var s=v.scopeForStudent(id,payload.sectionId||undefined);if(!s)fail('ACADEMIC_SCOPE_REQUIRED','Project and Technical operations require the requested P4 Student scope.',{studentId:id,sectionId:payload.sectionId||null});if(payload.sectionId&&s.sectionId!==payload.sectionId)fail('ACADEMIC_SCOPE_MISMATCH','Requested Section differs from effective P4 academic scope.',{studentId:id,sectionId:payload.sectionId});return s;});return{view:v,scopes:out};}
    async function assignOwned(input,isProject,x,activity,project){var result=await activity.assign({versionId:input.versionId,sectionId:input.sectionId||x.scopes[0].sectionId,assignedDate:input.assignedDate,assignedAt:input.assignedAt,assignedBy:input.assignedBy,origin:input.origin||((x.scopes.length>1)?'Selected Students':'Individual'),occurrenceKey:input.occurrenceKey,occurrenceLabel:input.occurrenceLabel,sessionKey:input.sessionKey,recipients:x.scopes.map(function(s){return{studentId:s.studentId,enrollmentId:s.enrollmentId};}),academicContext:{schoolYearId:x.scopes[0].schoolYearId,semesterId:x.scopes[0].semesterId,sectionId:input.sectionId||x.scopes[0].sectionId}}),projects=[];if(isProject){for(var i=0;i<result.studentActivities.length;i++)projects.push(await project.createProject({studentActivityId:result.studentActivities[i].studentActivityId,authorizeAdditionalActive:!!input.authorizeAdditionalActive,startedAt:input.startedAt,authorizedBy:input.assignedBy,pacingMetadata:input.pacingMetadata||{}}));}return{assignment:result.assignment,studentActivities:result.studentActivities,createdStudentActivities:result.createdStudentActivities||result.studentActivities,reusedStudentActivities:result.reusedStudentActivities||[],createdCount:result.createdCount===undefined?result.studentActivities.length:result.createdCount,reusedCount:result.reusedCount||0,projects:projects,academicScopes:x.scopes};}
    // Project assignment, each recipient, Project, first build and initial need are a single logical write.
    // Re-read academic authority in the transaction; never leave a StudentActivity without its Project.
    // Review and commit share the exact same dated owner transaction. Only the ordinary
    // reviewed entry point requires this advisory token; engineering and existing low-level
    // ownership operations retain their explicit contract.
    async function reviewProjectAssignment(tx,input,selected,definition,version){
      var S=Storage.STORES,bank=projectBankModule();
      if(!bank||typeof bank.clearanceReview!=='function')fail('PROJECT_REVIEW_UNAVAILABLE','Project readiness review is unavailable. Reload ARC.');
      if(['Approved','Published'].indexOf(version.publicationState)<0||definition.lifecycle!=='active')fail('VERSION_NOT_ASSIGNABLE','Project definition is not currently assignable.');
      var versions=(await tx.query(S.activityVersions,'by_definition',definition.definitionId)).sort(function(a,b){return Number(b.versionNumber)-Number(a.versionNumber);});
      if(versions.length===0||versions[0].versionId!==version.versionId||versions.filter(function(x){return x.versionNumber===version.versionNumber;}).length!==1)fail('PROJECT_REVIEW_STALE','The Project version changed. Reopen Project Bank and review again.');
      if(new Set(selected.map(function(x){return x.studentId;})).size!==selected.length)fail('INVALID_TARGET','Duplicate selected Student.');
      var rows=[],tokens=[],content=version.content||{};
      for(var scope of selected){
        var student=await tx.get(S.students,scope.studentId),enrollment=await tx.get(S.enrollments,scope.enrollmentId),schedule=await tx.get(S.scheduleAssignments,scope.scheduleAssignmentId),placement=await tx.get(S.infrastructure,scope.placementId);
        if(!student||student.lifecycle!=='active'||!enrollment||enrollment.studentId!==scope.studentId||!schedule||schedule.enrollmentId!==scope.enrollmentId||schedule.sectionId!==scope.sectionId||!placement||placement.sectionId!==scope.sectionId||definition.courseIds.indexOf(scope.courseId)<0)fail('PROJECT_REVIEW_STALE','The exact recipient classroom scope changed. Reselect Students.');
        var exactSchedules=(await tx.query(S.scheduleAssignments)).filter(function(x){return x.enrollmentId===scope.enrollmentId&&x.sectionId===scope.sectionId&&['active','ended'].indexOf(x.lifecycle)>=0&&x.effectiveFrom<=input.assignedDate&&(!x.effectiveTo||x.effectiveTo>=input.assignedDate);});
        if(exactSchedules.length!==1||exactSchedules[0].scheduleAssignmentId!==schedule.scheduleAssignmentId)fail('PROJECT_REVIEW_STALE','The recipient schedule is ambiguous or changed.');
        var messages=[],clearance=student.legacyRecord&&student.legacyRecord.projectClearance,readiness=bank.clearanceReview(content,clearance);
        if(!String(content.recommendedReadiness||'').trim())messages.push('Recommended readiness has not been recorded for this project.');
        if(readiness.review)messages.push(readiness.reason);
        var active=(await tx.query(S.projectInstances,'by_student',scope.studentId)).filter(function(p){return ['Finalized','Closed - Refusal/Stopped Participation','Closed - Transfer/Drop','Closed - Insufficient Project Evidence'].indexOf(p.workflowState)<0&&p.lifecycle==='active';}).sort(function(a,b){return a.projectId.localeCompare(b.projectId);});
        rows.push({studentId:scope.studentId,name:student.preferredName||[student.legalFirstName,student.legalLastName].filter(Boolean).join(' ')||'Selected Student',messages:messages,activeCount:active.length});
        tokens.push([scope,student.revision,enrollment.revision,schedule.revision,placement.revision,messages,active.map(function(p){return[p.projectId,p.revision,p.workflowState];})]);
      }
      return{title:version.titleSnapshot||definition.title,rows:rows,reviewToken:JSON.stringify([input.sectionId,input.assignedDate,input.origin,definition.definitionId,definition.revision,version.versionId,version.revision,content,tokens])};
    }
    async function assign(input,isProject,reviewMode){
      if(!isProject)return assignOwned(input,false,await scopes(input),activity,project);
      if(typeof activity.withStorage!=='function'||typeof project.withStorage!=='function')fail('TRANSACTION_SCOPE_REQUIRED','Project assignment requires transaction-bound owners.');
      var S=Storage.STORES,stores=['courses','schoolYears','semesters','gradingPeriods','sections','students','enrollments','scheduleAssignments','infrastructure','activityDefinitions','activityVersions','activityAssignments','studentActivities','projectInstances','projectBuilds','projectNeedEvents'].map(function(k){return S[k];});
      return storage.transaction(stores,async function(tx){
        var bound={read:tx.get,query:tx.query,add:tx.add,put:tx.put,generateId:function(){return storage.generateId();},transaction:function(names,fn){(Array.isArray(names)?names:[names]).forEach(function(name){if(stores.indexOf(name)<0)fail('TRANSACTION_SCOPE_REQUIRED','Owner requested a store outside the Project assignment transaction.');});return fn(tx);}};
        var v=await projection.fromV8(bound,{day:input.assignedDate,selectedSectionId:input.sectionId,currentPeriodCode:input.currentPeriodCode});
        var ids=input.studentIds||[input.studentId];
        if(!ids.length||!input.sectionId||!input.assignedDate)fail('ACADEMIC_SCOPE_REQUIRED','Project assignment requires exact recipients, Section and date.');
        var selected=ids.map(function(id){var scope=v.scopeForStudent(id,input.sectionId);if(!scope||scope.sectionId!==input.sectionId)fail('ACADEMIC_SCOPE_REQUIRED','Project assignment recipient is not in the requested Section.');return scope;});
        var version=await tx.get(S.activityVersions,input.versionId),definition=version&&await tx.get(S.activityDefinitions,version.definitionId);
        if(!definition||definition.type!=='Project'||definition.lifecycle==='archived'||definition.lifecycle==='retired')fail('VERSION_NOT_ASSIGNABLE','Exact active Project definition required.');
        if(reviewMode){
          var review=await reviewProjectAssignment(tx,input,selected,definition,version);
          if(reviewMode==='preview')return review;
          if(!input.reviewToken||input.reviewToken!==review.reviewToken)fail('PROJECT_REVIEW_STALE','Project or recipient context changed. Review again; nothing was assigned.');
          if(review.rows.some(function(x){return x.messages.length;})&&input.readinessConfirmed!==true)fail('PROJECT_REVIEW_REQUIRED','Review the readiness recommendations before assigning.');
          if(review.rows.some(function(x){return x.activeCount>0;})&&input.additionalActiveConfirmed!==true)fail('ACTIVE_PROJECT_EXISTS','Explicitly authorize the additional active Project before assigning.');
          input=Object.assign({},input,{authorizeAdditionalActive:review.rows.some(function(x){return x.activeCount>0;})&&input.additionalActiveConfirmed===true});
        }
        var boundRoster=null;
        if(input.origin==='Section'){
          // Activity's Section targeting must not open a nested transaction on the original academic owner.
          var roster=v.rosterForSection(input.sectionId),rosterIds=roster.map(function(row){return row.studentId;});
          if(rosterIds.length!==ids.length||new Set(ids).size!==ids.length||rosterIds.some(function(id){return ids.indexOf(id)<0;}))fail('ACADEMIC_SCOPE_MISMATCH','Selected Students no longer match the full Section roster.');
          boundRoster={rosterForSection:async function(sectionId,date){if(sectionId!==input.sectionId||date!==input.assignedDate)fail('ACADEMIC_SCOPE_MISMATCH','Section target changed.');return roster;}};
        }
        return assignOwned(input,true,{scopes:selected},activity.withStorage(bound,boundRoster),project.withStorage(bound));
      });
    }
    async function projectProjection(input){var x=await scopes(input),op=await project.operationalState(input.projectId),scope=x.scopes[0],shared={studentScope:scope,project:op.project,activeBuild:op.activeBuild,checkpointStates:op.checkpointStates,currentCheckpoint:op.currentCheckpoint,waitingForReview:op.waitingForReview,manualNeed:op.manualNeed,displayNeed:op.displayNeed,eventCount:op.eventCount};return{studentProject:shared,fastRoster:shared,classForecast:shared,boothProjectContext:shared};}
    // Keep related definition and version writes in one scoped transaction.
    function withBankWrite(operation){
      var stores=[Storage.STORES.activityDefinitions,Storage.STORES.activityVersions];
      return storage.transaction(stores,async function(tx){
        var bound={read:tx.get,query:tx.query,add:tx.add,put:tx.put,generateId:function(){return storage.generateId();},transaction:function(names,fn){
          (Array.isArray(names)?names:[names]).forEach(function(name){if(stores.indexOf(name)<0)fail('TRANSACTION_SCOPE_REQUIRED','Owner requested a store outside the Activity bank transaction.');});return fn(tx);
        }};
        return operation(activity.withStorage(bound),tx);
      });
    }
    function createBankDefinition(input,type){
      return withBankWrite(async function(owner){
        var definition=await owner.createDefinition({type:type,title:input.title,courseIds:input.courseIds});
        var version=await owner.createVersion(Object.assign({},input.version,{definitionId:definition.definitionId,pointsPossible:input.pointsPossible}));
        return{definition:definition,version:version};
      });
    }
    async function copyStudentProjectDefinition(input){
      var S=Storage.STORES,stores=['courses','schoolYears','semesters','gradingPeriods','sections','students','enrollments','scheduleAssignments','infrastructure','activityDefinitions','activityVersions','studentActivities','projectInstances'].map(function(k){return S[k];});
      var title=String(input.title||'').trim();if(!title)fail('ACTIVITY_TITLE_REQUIRED','Enter a Project title.');
      return storage.transaction(stores,async function(tx){
        var bound={read:tx.get,query:tx.query,add:tx.add,put:tx.put,generateId:function(){return storage.generateId();},transaction:function(names,fn){(Array.isArray(names)?names:[names]).forEach(function(name){if(stores.indexOf(name)<0)fail('TRANSACTION_SCOPE_REQUIRED','Copy owner requested a store outside the Project copy transaction.');});return fn(tx);}};
        var view=await projection.fromV8(bound,{day:input.schoolDate,selectedSectionId:input.sectionId}),scope=view.scopeForStudent(input.studentId,input.sectionId),projectRow=await tx.get(S.projectInstances,input.projectId),studentActivity=projectRow&&await tx.get(S.studentActivities,projectRow.studentActivityId),version=studentActivity&&await tx.get(S.activityVersions,studentActivity.versionId),definition=version&&await tx.get(S.activityDefinitions,version.definitionId);
        if(!scope||scope.sectionId!==input.sectionId||!projectRow||projectRow.lifecycle!=='active'||projectRow.studentId!==input.studentId||projectRow.enrollmentId!==scope.enrollmentId||projectRow.revision!==input.expectedProjectRevision||!studentActivity||studentActivity.studentActivityId!==input.studentActivityId||studentActivity.studentId!==scope.studentId||studentActivity.enrollmentId!==scope.enrollmentId||!version||projectRow.versionId!==version.versionId||version.versionId!==input.sourceVersionId||!definition||definition.type!=='Project'||definition.courseIds.indexOf(scope.courseId)<0)fail('PROJECT_COPY_STALE','The original Project or classroom scope changed. Reopen the Student Project before copying.');
        var content=Object.assign({},version.content||{},{title:title,studentTitle:title,copiedFrom:version.versionId,source:'instructor',archived:false});delete content.id;
        var owner=activity.withStorage(bound),copiedDefinition=await owner.createDefinition({type:'Project',title:title,courseIds:definition.courseIds}),copiedVersion=await owner.createVersion(Object.assign({},version,{definitionId:copiedDefinition.definitionId,versionNumber:1,titleSnapshot:title,content:content,publicationState:'Approved'}));
        return{definition:copiedDefinition,version:copiedVersion};
      });
    }
    // Project editor changes must never leave a title without its corresponding version.
    // Both edit and copy bind the exact source rendered by the editor, not the current class.
    function authorProjectDefinition(input,copy){
      var title=String(input.title||'').trim(),courseIds=input.courseIds;
      if(!title||title==='Untitled Project')fail('ACTIVITY_TITLE_REQUIRED','Enter a Project title.');
      if(!Array.isArray(courseIds)||!courseIds.length||new Set(courseIds).size!==courseIds.length||courseIds.some(function(c){return ['arc-course-wt','arc-course-awt'].indexOf(c)<0;}))fail('PROJECT_COURSE_REQUIRED','Choose WT, AWT, or both.');
      var S=Storage.STORES;
      var stores=[S.activityDefinitions,S.activityVersions,S.activityAssignments];
      return storage.transaction(stores,async function(tx){
        var bound={read:tx.get,query:tx.query,add:tx.add,put:tx.put,generateId:function(){return storage.generateId();},transaction:function(names,fn){(Array.isArray(names)?names:[names]).forEach(function(name){if(stores.indexOf(name)<0)fail('TRANSACTION_SCOPE_REQUIRED','Owner requested a store outside the Project authoring transaction.');});return fn(tx);}};
        var owner=activity.withStorage(bound),source=await tx.get(S.activityVersions,input.sourceVersionId),original=await tx.get(S.activityDefinitions,input.definitionId);
        if(!source||!original||original.type!=='Project'||original.lifecycle!=='active'||source.definitionId!==original.definitionId||source.revision!==input.expectedVersionRevision||original.revision!==input.expectedRevision)fail('PROJECT_EDITOR_STALE','The original Project changed. Reopen the definition.');
        var versions=await tx.query(S.activityVersions,'by_definition',original.definitionId),latest=Math.max.apply(null,versions.map(function(v){return v.versionNumber;}));
        if(source.versionNumber!==latest||versions.filter(function(v){return v.versionNumber===latest;}).length!==1)fail('PROJECT_EDITOR_STALE','A newer Project version exists. Reopen the definition.');
        if(!copy&&original.courseIds.some(function(c){return courseIds.indexOf(c)<0;})){
          var assigned=await tx.query(S.activityAssignments);
          if(assigned.some(function(a){return versions.some(function(v){return v.versionId===a.versionId;});}))fail('PROJECT_COURSE_HISTORY','This Project has assignment history. Retain its original courses or create an independent copy.');
        }
        var definition=copy?await owner.createDefinition({type:'Project',title:title,courseIds:courseIds}):await owner.updateDefinition(original.definitionId,input.expectedRevision,{title:title,courseIds:courseIds});
        var model=input.version||{},content=Object.assign({},source.content||{},model.content||{},{title:title,applicability:{wt:courseIds.indexOf('arc-course-wt')>=0,awt:courseIds.indexOf('arc-course-awt')>=0}});
        if(copy){content.copiedFrom=source.versionId;content.source='instructor';content.archived=false;delete content.id;}
        var version=await owner.createVersion(Object.assign({},source,model,{definitionId:definition.definitionId,versionNumber:copy?1:latest+1,titleSnapshot:title,content:content,publicationState:'Approved'}));
        return{definition:definition,version:version};
      });
    }
    function reviseOwnedBankDefinition(input){
      var title=String(input.title||'').trim();
      if(!title)fail('ACTIVITY_TITLE_REQUIRED','Enter a title.');
      return withBankWrite(async function(owner,tx){
        var previous=await tx.get(Storage.STORES.activityVersions,input.sourceVersionId);
        var original=await tx.get(Storage.STORES.activityDefinitions,input.definitionId);
        if(!previous||!original||previous.definitionId!==original.definitionId||original.type!==input.activityType)fail('ACTIVITY_VERSION_SCOPE_MISMATCH','The selected version does not belong to this Activity definition.');
        var definition=await owner.updateDefinition(input.definitionId,input.expectedRevision,{title:title});
        var version=await owner.createVersion(Object.assign({},previous,{versionId:undefined,versionNumber:Number(previous.versionNumber)+1,titleSnapshot:title,publicationState:'Approved'}));
        return{definition:definition,version:version};
      });
    }
    async function isolated(action,input){if(state!==ISOLATED&&state!==AUTHORITATIVE)fail('V8_AUTHORITY_BLOCKED','v8 Project/Technical execution is disabled while classroom authority is V7_ONLY.',{action:action});input=input||{};var result;switch(action){case'project-definition-create':{result=await createBankDefinition(input,'Project');break;}case'project-definition-edit':{result=await authorProjectDefinition(input,false);break;}case'project-definition-copy':{result=await authorProjectDefinition(input,true);break;}case'project-definition-copy-from-student':{result=await copyStudentProjectDefinition(input);break;}case'technical-definition-create':{result=await createBankDefinition(input,input.activityType==='Test'?'Test':'Technical Assignment');break;}case'definition-update':result=await activity.updateDefinition(input.definitionId,input.expectedRevision,input.changes);break;case'definition-archive':result=await activity.updateDefinition(input.definitionId,input.expectedRevision,{lifecycle:'archived'});break;case'definition-restore':result=await activity.updateDefinition(input.definitionId,input.expectedRevision,{lifecycle:'active'});break;case'version-create':result=await activity.createVersion(input.version);break;case'project-assign':result=await assign(input,true);break;case'project-assign-preview':result=await assign(input,true,'preview');break;case'project-assign-reviewed':result=await assign(input,true,'commit');break;case'technical-assign':result=await assign(input,false);break;case'attempt-start':await scopes(input);result=await activity.createAttempt(input);break;case'attempt-transition':await scopes(input);result=await activity.transitionAttempt(input.attemptId,input.expectedRevision,input.workflowState);break;case'activity-transition':await scopes(input);result=await activity.transitionStudentActivity(input.studentActivityId,input.expectedRevision,input.workflowState);break;case'project-checkpoint':{var cs=(await scopes(input)).scopes[0],ref=input.expectedCheckpointContext;if(ref&&(cs.studentId!==ref.studentId||cs.enrollmentId!==ref.enrollmentId||cs.sectionId!==ref.sectionId||input.schoolDate!==ref.schoolDate))fail('ACADEMIC_SCOPE_MISMATCH','Checkpoint class or student changed. Reopen the Project.');result=await project.appendCheckpointEvent(input);break;}case'project-need':{var ns=(await scopes(input)).scopes[0];result=await project.setManualNeed(Object.assign({},input,{expectedNeedScope:{studentId:ns.studentId,enrollmentId:ns.enrollmentId,studentActivityId:input.studentActivityId,schoolDate:input.schoolDate||input.day}}));break;}case'project-note':{var noteScope=(await scopes(input)).scopes[0];result=await project.saveNote(Object.assign({},input,{studentId:noteScope.studentId,enrollmentId:noteScope.enrollmentId}));break;}case'project-workflow':await scopes(input);result=await project.transitionProject(input.projectId,input.expectedRevision,input.workflowState,input.context);break;case'project-restart':await scopes(input);result=await project.restartBuild(input);break;case'project-rubric':await scopes(input);result=await project.recordRubric(input);break;case'project-rubric-draft':{var rs=(await scopes(input)).scopes[0];result=await project.saveRubricDraft(Object.assign({},input,{studentId:rs.studentId,enrollmentId:rs.enrollmentId}));break;}case'project-rubric-ready':{var rs=(await scopes(input)).scopes[0];result=await project.markRubricReady(Object.assign({},input,{studentId:rs.studentId,enrollmentId:rs.enrollmentId}));break;}case'project-rubric-finalize-draft':{var rs=(await scopes(input)).scopes[0];result=await project.finalizeRubricDraft(Object.assign({},input,{studentId:rs.studentId,enrollmentId:rs.enrollmentId}));break;}case'project-rubric-correct':{var rs=(await scopes(input)).scopes[0];result=await project.correctRubric(Object.assign({},input,{studentId:rs.studentId,enrollmentId:rs.enrollmentId}));break;}case'project-finalize':await scopes(input);result=await project.finalizeProject(input);break;case'project-projection':return projectProjection(input);case'technical-finalize-assessment':await scopes(input);result=await assessment.finalizeActivityAssessment(input);break;case'technical-gradebook-handoff':await scopes(input);return assessment.createAssessmentResultFromActivity(input);case'project-gradebook-handoff':{var rs=(await scopes(input)).scopes[0];return assessment.createAssessmentResultFromProject(Object.assign({},input,{studentId:rs.studentId,enrollmentId:rs.enrollmentId}));}default:fail('UNSUPPORTED_PROJECT_TECHNICAL_ACTION','Unknown Project/Technical action.',{action:action});}return result;}
    async function routed(action,input){input=input||{};if(action==='activity-definition-create'){if(state!==ISOLATED&&state!==AUTHORITATIVE)fail('V8_AUTHORITY_BLOCKED','v8 Activity execution is disabled while classroom authority is V7_ONLY.');if(['Practice','Skill Challenge'].indexOf(input.activityType)<0)fail('INVALID_ACTIVITY_TYPE','General Activity creation is limited to Practice and Skill Challenge.',{activityType:input.activityType});return createBankDefinition(input,input.activityType);}if(action==='activity-definition-revise'){if(state!==ISOLATED&&state!==AUTHORITATIVE)fail('V8_AUTHORITY_BLOCKED','v8 Activity revision requires v8 authority.');if(['Practice','Skill Challenge'].indexOf(input.activityType)<0)fail('INVALID_ACTIVITY_TYPE','General Activity revision is limited to Practice and Skill Challenge.',{activityType:input.activityType});return reviseOwnedBankDefinition(input);}if(action==='activity-assign'){if(state!==ISOLATED&&state!==AUTHORITATIVE)fail('V8_AUTHORITY_BLOCKED','v8 Activity execution is disabled while classroom authority is V7_ONLY.');return assign(input,false);}if(action==='technical-withdraw'){await scopes(input);return activity.withdrawStudentActivity(input);}if(action==='technical-restore-assignment'){await scopes(input);return activity.restoreStudentActivity(input);}return isolated(action,input);}

    // A Technical score and its existing ledger correction are one logical write.
    // Bind existing owners to ONE native transaction; no nested database transactions,
    // projection refreshes, UI awaits or external work may occur inside this callback.
    async function saveTechnicalScore(input,gradebookAdapter){
      if(state!==ISOLATED&&state!==AUTHORITATIVE)fail('V8_AUTHORITY_BLOCKED','Technical scoring requires v8 authority.');
      if(!gradebookAdapter||typeof gradebookAdapter.withStorage!=='function')fail('BATCH_B_AUTHORITY_REQUIRED','Protected Gradebook authority is required for Technical scoring.');
      var S=Storage.STORES,stores=['courses','schoolYears','semesters','gradingPeriods','sections','students','enrollments','scheduleAssignments','infrastructure','studentActivities','activityAttempts','activityDefinitions','activityVersions','supplementalSessions','activityAssessmentFinalizations','assessmentResults','gradebookEntries','gradebookRevisions','quarterSnapshots'].map(function(k){return S[k];});
      return storage.transaction(stores,async function(tx){
        var bound={read:tx.get,query:tx.query,add:tx.add,put:tx.put,generateId:function(){return storage.generateId();},transaction:function(names,fn){
          (Array.isArray(names)?names:[names]).forEach(function(name){if(stores.indexOf(name)<0)fail('TRANSACTION_SCOPE_REQUIRED','Owner requested a store outside the Technical score transaction.');});return fn(tx);
        }};
        var owners=create(Object.assign({},options,{storage:bound,activity:activity.withStorage(bound),assessment:assessment.withStorage(bound)})),ledger=gradebookAdapter.withStorage(bound);
        var view=await projection.fromV8(bound,{day:input.schoolDate,selectedSectionId:input.sectionId}),scope=view.scopeForStudent(input.studentId,input.sectionId),sa=await tx.get(S.studentActivities,input.studentActivityId);
        if(!scope||!sa||sa.studentId!==input.studentId||sa.enrollmentId!==scope.enrollmentId||scope.sectionId!==input.sectionId)fail('ACADEMIC_SCOPE_MISMATCH','This assignment belongs to a different enrollment. No score was saved.');
        if(sa.revision!==input.expectedRevision)fail('WRITE_CONFLICT','Technical assignment changed after it was opened. Reload and review the current score.');
        if(sa.assignmentState==='withdrawn')fail('INVALID_ASSIGNMENT_STATE','Restore withdrawn work before scoring.');
        var version=await tx.get(S.activityVersions,sa.versionId),definition=version&&await tx.get(S.activityDefinitions,version.definitionId),demonstratedLevel=null,earned=input.pointsEarned,possible=input.pointsPossible;
        if(!definition)fail('REFERENCE_NOT_FOUND','Activity definition is unavailable.');
        if(definition.type==='Practice'||definition.type==='Project')fail('INELIGIBLE_ACTIVITY_GRADE','Use the activity-specific workflow; this activity is not a Technical score.');
        if(input.explicitChallengeAssessment&&definition.type!=='Skill Challenge')fail('INVALID_ACTIVITY_TYPE','Challenge scoring requires a Skill Challenge.');
        if(definition.type==='Skill Challenge'){if(!input.explicitChallengeAssessment||input.instructorConfirmed!==true)fail('CHALLENGE_CONFIRMATION_REQUIRED','Use the explicit demonstrated-level assessment action.');demonstratedLevel=Number(input.demonstratedLevel);var conversion=version.grading&&version.grading.conversion;earned=conversion&&Number(conversion[demonstratedLevel]);possible=Number(version.grading&&version.grading.pointsPossible);if([1,2,3,4].indexOf(demonstratedLevel)<0||!Number.isFinite(earned)||possible!==100)fail('INVALID_SCORE','Choose a valid demonstrated level using this version conversion.');}
        var transition=Activity.scoreTransition({pointsEarned:earned,pointsPossible:possible,workflowState:sa.workflowState,instructorConfirmed:true});
        if(!transition.ok)fail(transition.code,transition.code==='BLANK_SCORE'?'Enter a score. Zero is a valid completed score.':'Enter a score between zero and points possible.');
        var results=(await tx.query(S.assessmentResults,'by_student',input.studentId)).filter(function(x){return x.studentActivityId===sa.studentActivityId&&x.lifecycle==='finalized';});
        // Lineage, not timestamps, identifies the latest result (timestamps may tie).
        var heads=results.filter(function(x){return !results.some(function(y){return y.supersedesAssessmentResultId===x.assessmentResultId;});});
        if(heads.length>1)fail('SOURCE_LINEAGE_MISMATCH','Technical source history has multiple unresolved correction heads.');
        var prior=heads[0]||null;if(definition.type==='Skill Challenge'&&prior&&version.reassessmentPolicy!=='allowed')fail('REASSESSMENT_NOT_ALLOWED','This assignment version does not permit reassessment.');var entries=(await tx.query(S.gradebookEntries,'by_student',input.studentId)).filter(function(x){return x.studentActivityId===sa.studentActivityId&&x.lifecycle==='active';});
        if(entries.length>1)fail('SOURCE_LINEAGE_MISMATCH','Multiple active ledger entries require review before scoring.');
        var entry=entries[0],revisions=entry?await tx.query(S.gradebookRevisions,'by_entry',entry.gradebookEntryId):[],currentRevision=revisions.filter(function(x){return x.lifecycle==='active';}).sort(function(a,b){return b.sequence-a.sequence;})[0];
        if(entry&&(entry.enrollmentId!==sa.enrollmentId||entry.gradingPeriodId!==input.gradingPeriodId))fail('ACADEMIC_SCOPE_MISMATCH','Existing grade entry is outside the selected scoring scope.');
        if(entry&&input.expectedEntryRevision!==undefined&&entry.revision!==input.expectedEntryRevision)fail('WRITE_CONFLICT','Gradebook Entry changed after it was read.');
        if(entry&&(!prior||!currentRevision||currentRevision.assessmentResultId!==prior.assessmentResultId))fail('SOURCE_LINEAGE_MISMATCH','An existing source correction has not been reconciled with its Gradebook entry. No new correction was created.');
        var attempt=input.attemptId?await tx.get(S.activityAttempts,input.attemptId):null;
        var attempts=(await tx.query(S.activityAttempts,'by_student_activity',sa.studentActivityId)).sort(function(a,b){return b.sequence-a.sequence;});
        if(input.attemptId&&attempts[0]&&attempts[0].attemptId!==input.attemptId)fail('WRITE_CONFLICT','A newer Technical attempt exists. Reload before correcting.');
        if(input.attemptId&&(!attempt||attempt.studentActivityId!==sa.studentActivityId||attempt.revision!==input.expectedAttemptRevision))fail('WRITE_CONFLICT','Technical attempt changed after it was opened.');
        var base={studentId:input.studentId,sectionId:input.sectionId,schoolDate:input.schoolDate};
        async function run(action,payload){return owners.runV8(action,Object.assign({},base,payload));}
        if(['Assigned','Pending Make-Up','Completed'].indexOf(sa.workflowState)>=0)sa=await run('activity-transition',{studentActivityId:sa.studentActivityId,expectedRevision:sa.revision,workflowState:'In Progress'});
        if(!attempt||attempt.workflowState==='Finalized')attempt=await run('attempt-start',{studentActivityId:sa.studentActivityId,type:prior?(definition.type==='Skill Challenge'?'Reassessment':'Correction'):'Initial',authorized:definition.type!=='Skill Challenge',reason:prior?(definition.type==='Skill Challenge'?'Explicit instructor Skill Challenge reassessment':'Instructor correction of a completed Technical score'):''});
        attempt=await run('attempt-transition',{attemptId:attempt.attemptId,expectedRevision:attempt.revision,workflowState:'Finalized'});
        var fin=await run('technical-finalize-assessment',{attemptId:attempt.attemptId,demonstratedLevel:demonstratedLevel,pointsEarned:transition.pointsEarned,pointsPossible:transition.pointsPossible,finalizedAt:input.finalizedAt,finalizedBy:'Instructor'});
        var result=await run('technical-gradebook-handoff',{activityAssessmentFinalizationId:fin.activityAssessmentFinalizationId,supersedesAssessmentResultId:prior&&prior.assessmentResultId,correctionReason:prior?'Instructor corrected a completed Technical grade.':''});
        sa=await run('activity-transition',{studentActivityId:sa.studentActivityId,expectedRevision:sa.revision,workflowState:'Completed'});
        if(entry)await ledger.runV8('accept-correction',Object.assign({},base,{gradingPeriodId:input.gradingPeriodId,gradebookEntryId:entry.gradebookEntryId,expectedEntryRevision:entry.revision,assessmentResultId:result.assessmentResultId,reason:'Instructor Correction',createdBy:'Instructor'}));
        return{transition:transition,result:result,studentActivity:sa};
      });
    }
    async function savePracticeProgress(input){
      if(state!==ISOLATED&&state!==AUTHORITATIVE)fail('V8_AUTHORITY_BLOCKED','Practice progress requires v8 authority.');
      var S=Storage.STORES,stores=['courses','schoolYears','semesters','gradingPeriods','sections','students','enrollments','scheduleAssignments','infrastructure','studentActivities','activityDefinitions','activityVersions','supplementalSessions'].map(function(k){return S[k];});
      return storage.transaction(stores,async function(tx){
        var bound={read:tx.get,query:tx.query,add:tx.add,put:tx.put,generateId:function(){return storage.generateId();},transaction:function(names,fn){(Array.isArray(names)?names:[names]).forEach(function(n){if(stores.indexOf(n)<0)fail('TRANSACTION_SCOPE_REQUIRED','Practice owner requested an unrelated store.');});return fn(tx);}};
        var v=await projection.fromV8(bound,{day:input.schoolDate,selectedSectionId:input.sectionId}),scope=v.scopeForStudent(input.studentId,input.sectionId),sa=await tx.get(S.studentActivities,input.studentActivityId),version=sa&&await tx.get(S.activityVersions,sa.versionId),definition=version&&await tx.get(S.activityDefinitions,version.definitionId);
        if(!scope||!sa||sa.studentId!==input.studentId||sa.enrollmentId!==scope.enrollmentId||scope.sectionId!==input.sectionId)fail('ACADEMIC_SCOPE_MISMATCH','Practice assignment is outside this enrollment.');
        if(!definition||definition.type!=='Practice')fail('INVALID_ACTIVITY_TYPE','Only ungraded Practice uses this progress action.');
        if(sa.revision!==input.expectedRevision)fail('WRITE_CONFLICT','Practice changed after it was opened.');
        if(sa.assignmentState==='withdrawn')fail('INVALID_ASSIGNMENT_STATE','Restore withdrawn work first.');
        if(['In Progress','Completed'].indexOf(input.workflowState)<0)fail('INVALID_WORKFLOW','Choose Start, Complete or Reopen.');
        if(sa.workflowState===input.workflowState)return{studentActivity:sa,noChange:true};
        var owner=activity.withStorage(bound);
        if(input.workflowState==='Completed'&&['Assigned','Pending Make-Up'].indexOf(sa.workflowState)>=0)sa=await owner.transitionStudentActivity(sa.studentActivityId,sa.revision,'In Progress');
        sa=await owner.transitionStudentActivity(sa.studentActivityId,sa.revision,input.workflowState);
        return{studentActivity:sa,ungraded:true};
      });
    }
    return{savePracticeProgress:savePracticeProgress,saveSkillChallengeAssessment:function(input,ledger){return saveTechnicalScore(Object.assign({},input,{explicitChallengeAssessment:true}),ledger);},saveTechnicalScore:saveTechnicalScore,authorityState:state,databaseName:state===V7?null:databaseName,runLegacy:legacy,runIsolated:routed,runV8:routed,isAuthoritativeV8:state===AUTHORITATIVE,dualWrite:false};
  }
  return{create:create,states:Object.freeze({V7_ONLY:V7,V8_ISOLATED_VERIFICATION:ISOLATED,V8_AUTHORITATIVE:AUTHORITATIVE}),isolatedDatabaseName:ISOLATED_DB,productionDatabaseName:PRODUCTION_DB};
}));

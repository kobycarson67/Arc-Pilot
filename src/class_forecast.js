/* ARC Class Forecast v1.
   Deterministic, read-only preparation context derived from authoritative ARC records. */
(function(root,factory){
  var api=factory(
    typeof ArcProjectBank!=='undefined'?ArcProjectBank:(typeof require==='function'?require('./project_bank'):null),
    typeof ArcProjectCheckpoints!=='undefined'?ArcProjectCheckpoints:(typeof require==='function'?require('./project_checkpoints'):null),
    typeof ArcBoothAssignments!=='undefined'?ArcBoothAssignments:(typeof require==='function'?require('./booth_assignment_lifecycle'):null)
  );
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ArcClassForecast=api;
}(this,function(ProjectBank,ProjectCheckpoints,BoothAssignments){
  var ACTIONABLE_NEEDS=['Needs Help','Needs Instructor Check','Needs Material','Needs Demonstration','Equipment Problem','Needs Reassessment','Needs Next Project'];
  function arr(value){return Array.isArray(value)?value:[];}
  function text(value){return value==null?'':String(value);}
  function activeProject(student){return ProjectBank.primaryCurrentWork(student);}
  function attendanceStatus(state,studentId,sectionId,day){
    var bucket=(state.attendanceRecords||{})[sectionId+'::'+day]||{},record=(bucket.students||{})[studentId]||{};
    return record.status||'present';
  }
  function isPresent(status){return status==='present'||status==='tardy';}
  function booth(state,studentId,sectionId,day){
    var assignment=BoothAssignments.active(state.boothAssignments,studentId,sectionId,day);
    if(!assignment)return null;
    var resource=arr(state.booths).find(function(item){return item&&item.id===assignment.boothId&&!item.removedAt;});
    return resource?{id:resource.id,name:resource.name||'Booth',assignment:assignment}:null;
  }
  function eligibleAssignedActivityRows(state,student,section,day){
    if(!student||student.archived||student._physicalPresence==='temporary_shop_visitor'||!section||!section.id||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(day))return [];
    if(!arr(student.enrollments).some(function(e){return e&&e.sectionId===section.id&&e.course===section.course&&e.year===state.academicYear&&e.semester===state.semester&&e.active===true&&(!e.startDate||e.startDate<=day)&&(!e.endDate||e.endDate>day);}))return [];
    return arr(state.fictionalActivityAssignments).filter(function(row){
      return row&&row.studentId===student.id&&row.sectionId===section.id&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(row.date)&&row.date<=day
        &&(row.type==='Practice'||row.type==='Skill Challenge')&&row.key&&row.title&&Array.isArray(row.results);
    });
  }
  function assignedActivityFor(state,student,section,day){
    return eligibleAssignedActivityRows(state,student,section,day).filter(function(row){return !row.results.length;})
      .sort(function(a,b){return a.date.localeCompare(b.date)||String(a.key).localeCompare(String(b.key));})[0]||null;
  }
  function eligibleLiveActivityRows(student,section,day){
    var scope=student&&student._arcCurrentWorkScope;
    if(!student||student.archived||!scope||!scope.enrollmentId||!scope.courseId||!section||scope.sectionId!==section.id||scope.day!==day)return [];
    return arr(student.tech).filter(function(row){
      var a=row&&row._authority,sa=a&&a.studentActivity,definition=a&&a.definition,assignment=a&&a.assignment,version=a&&a.version;
      return sa&&definition&&assignment&&version&&sa.studentId===student.id&&sa.enrollmentId===scope.enrollmentId
        &&['Practice','Skill Challenge'].indexOf(definition.type)>=0&&arr(definition.courseIds).indexOf(scope.courseId)>=0
        &&sa.lifecycle==='active'&&sa.assignmentState==='active'&&assignment.lifecycle==='active'&&assignment.assignmentId===sa.assignmentId
        &&version.versionId===sa.versionId&&assignment.versionId===sa.versionId&&version.definitionId===definition.definitionId
        &&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(assignment.assignedDate)&&assignment.assignedDate<=day
        &&['Assigned','In Progress','Pending Instructor Review','Pending Make-Up'].indexOf(sa.workflowState)>=0;
    }).map(function(row){
      var a=row._authority,sa=a.studentActivity;
      return {key:sa.studentActivityId,type:a.definition.type,title:a.version.titleSnapshot||row.name||a.definition.title,
        workflowState:sa.workflowState,studentId:sa.studentId,enrollmentId:sa.enrollmentId,date:a.assignment.assignedDate,
        revision:sa.revision,assignmentSectionId:a.assignment.sectionId,live:true,sectionId:scope.sectionId,visitId:scope.visitId||null};
    }).sort(function(a,b){return a.date.localeCompare(b.date)||a.key.localeCompare(b.key);});
  }
  function summarizeLiveActivity(rows,reviewOnly){
    if(!rows.length)return null;
    var first=rows[0],review=rows.some(function(x){return x.workflowState==='Pending Instructor Review';});
    return Object.assign({},first,{options:rows,review:review,reviewOnly:!!reviewOnly,label:rows.length>1?(rows.length+' current activities'+(review?' • Review needed':'')):first.type+' '+first.workflowState,title:rows.length>1?'Choose an assigned activity':first.title});
  }
  function liveAssignedActivityFor(student,section,day){
    return summarizeLiveActivity(eligibleLiveActivityRows(student,section,day),false);
  }
  function pendingLiveReview(activity){
    return activity&&activity.live?summarizeLiveActivity(arr(activity.options).filter(function(x){return x.workflowState==='Pending Instructor Review';}),true):null;
  }
  function currentActivityFor(state,student,section,day,fictional){
    return fictional?assignedActivityFor(state,student,section,day):liveAssignedActivityFor(student,section,day);
  }
  function needFor(student,activity,section,day){
    var project=activeProject(student),need=project?(project.currentNeed||'Ready to Work'):'Needs Next Project';
    var incomplete=ProjectBank.incompleteCurrentWork(student,section,day)[0]||null;
    if(!project&&incomplete)return {project:null,activity:activity||null,incomplete:incomplete,need:'Review incomplete assignment',actionable:true};
    if(!project&&activity)return {project:null,activity:activity,need:activity.live?activity.label:activity.type+' Assigned',actionable:!!activity.review};
    var review=project?pendingLiveReview(activity):null;
    return Object.assign({project:project,activity:review,projectNeed:project?need:null,need:review&&need==='Ready to Work'?review.label:need==='Ready to Work'&&incomplete?'Review incomplete assignment':need,actionable:need!=='Ready to Work'||!!review||!!incomplete},incomplete?{incomplete:incomplete}:{});
  }
  function nextUniversalCheckpoint(project){
    // Protected Projects already carry the verified native owner fold. Never fall back
    // to legacy stage/checkpoint arrays when that authoritative view is unavailable.
    var native=project&&project.nativeCheckpointView;
    if(native){
      if(!native.available)return {kind:'checkpoint_status_unavailable',label:'Review checkpoint status',detail:'Saved checkpoint progress could not be verified.'};
      var rows=arr(native.rows).filter(function(row){return row.enabled!==false;});
      if(!rows.length)return {kind:'no_defined_checkpoints',label:'No defined checkpoints',detail:'No checkpoint is defined for this saved Project.'};
      if(!native.currentId)return rows.every(function(row){return row.status==='verified';})?{kind:'next_project',label:'Next Project Requirement',detail:'Current project checkpoints are complete.'}:{kind:'checkpoint_status_unavailable',label:'Review checkpoint status',detail:'Saved checkpoint progress could not be verified.'};
      var current=rows.find(function(row){return row.id===native.currentId;});
      if(!current||current.status==='verified')return {kind:'checkpoint_status_unavailable',label:'Review checkpoint status',detail:'Saved checkpoint progress could not be verified.'};
      // After the current checkpoint is verified, the owner prioritizes pending
      // instructor reviews, then the first remaining unverified checkpoint.
      var pending=rows.filter(function(row){return row.id!==current.id&&row.status!=='verified';});
      var next=pending.find(function(row){return row.status==='ready_for_review';})||pending[0];
      return next?{kind:'instructor_check',label:'Instructor Check',detail:next.name,checkpointId:next.id}:{kind:'project_completion',label:'Project Completion',detail:'Complete the final defined checkpoint.'};
    }
    if(!ProjectCheckpoints.hasCheckpointData(project))return null;
    var view=ProjectCheckpoints.viewForProject(project),active=view.checkpoints.filter(function(checkpoint){return checkpoint.enabled!==false;}),currentIndex=active.findIndex(function(checkpoint){return checkpoint.status!=='verified';});
    if(currentIndex<0)return {kind:'next_project',label:'Next Project Requirement',detail:'Current project checkpoints are complete.'};
    if(currentIndex+1<active.length)return {kind:'instructor_check',label:'Instructor Check',detail:active[currentIndex+1].name,checkpointId:active[currentIndex+1].id};
    return {kind:'project_completion',label:'Project Completion',detail:'Complete the final defined checkpoint.'};
  }
  function nextDefinedStage(project,definition){
    var stages=arr(project.stages),index=stages.findIndex(function(stage){return stage.id===project.currentStageId;}),next=index>=0?stages[index+1]:null;
    if(!next)return {kind:'project_completion',label:'Project Completion',detail:'Complete the current project workflow.'};
    var checks=arr(definition&&definition.instructorCheckpoints),check=checks.find(function(item){return item.stageId===next.id;});
    if(next.requiresInstructorCheck||check)return {kind:'instructor_check',label:'Instructor Check',detail:(check&&check.name)||next.name,stageId:next.id};
    return null;
  }
  function upNextFor(student,definitions,activity,section,day){
    var project=activeProject(student);
    var incomplete=ProjectBank.incompleteCurrentWork(student,section,day)[0]||null;
    if(!project&&incomplete)return {studentId:student.id,studentName:student.name,project:null,activity:activity||null,incomplete:incomplete,next:{kind:'incomplete_assignment',label:'Review incomplete assignment',detail:incomplete.name||'Saved Project assignment'}};
    if(!project&&activity)return {studentId:student.id,studentName:student.name,project:null,activity:activity,next:{kind:'assigned_activity',label:activity.live?activity.label:activity.type+' Assigned',detail:activity.title}};
    if(!project)return {studentId:student.id,studentName:student.name,project:null,next:{kind:'next_project',label:'Next Project Requirement',detail:'No active project is assigned.'}};
    var next=nextUniversalCheckpoint(project),definition=arr(definitions).find(function(item){return item.id===project.templateId;});
    if(!next)next=nextDefinedStage(project,definition);
    if(next)return {studentId:student.id,studentName:student.name,project:project,activity:activity||null,next:next};
    return activity?{studentId:student.id,studentName:student.name,project:project,activity:activity,next:{kind:'assigned_activity',label:activity.label,detail:activity.title}}:null;
  }
  function build(input){
    input=input||{};
    var state=input.state||{},section=input.section||{},day=text(input.day),students=arr(input.students),definitions=arr(input.definitions),positions=[],readAttendance=typeof input.readAttendanceStatus==='function'?input.readAttendanceStatus:function(studentId,sectionId,schoolDate){return attendanceStatus(state,studentId,sectionId,schoolDate);};
    students.forEach(function(student){
      var visitor=student._physicalPresence==='temporary_shop_visitor',attendance=visitor?'supplemental':readAttendance(student.id,section.id,day),context=needFor(student,currentActivityFor(state,student,section,day,input.fictional===true),section,day),place=student._authoritativeBooth?{id:student._authoritativeBooth.boothId,name:student._authoritativeBooth.displayName||student._authoritativeBooth.code||'Booth',assignment:student._authoritativeBoothAssignment}:booth(state,student.id,section.id,day);
      positions.push(Object.assign({studentId:student.id,studentName:student.name,attendance:attendance,present:visitor||isPresent(attendance),temporaryVisitor:visitor,project:context.project,activity:context.activity||null,projectNeed:context.projectNeed||null,need:context.need,actionable:context.actionable,booth:place},context.incomplete?{incomplete:context.incomplete}:{}));
    });
    var needs=positions.filter(function(item){return item.actionable;});
    var occupied={};positions.forEach(function(item){if(item.booth)occupied[item.booth.id]=true;});
    return {
      pulse:{present:positions.filter(function(item){return item.present;}).length,working:positions.filter(function(item){return !!item.project;}).length,needYouNow:needs.length,activeBooths:Object.keys(occupied).length,totalStudents:students.length},
      needs:needs,
      upNext:students.map(function(student,i){return upNextFor(student,definitions,positions[i].activity,section,day);}).filter(Boolean),
      positions:positions
    };
  }
  return {ACTIONABLE_NEEDS:ACTIONABLE_NEEDS,attendanceStatus:attendanceStatus,isPresent:isPresent,assignedActivityFor:assignedActivityFor,eligibleLiveActivityRows:eligibleLiveActivityRows,liveAssignedActivityFor:liveAssignedActivityFor,pendingLiveReview:pendingLiveReview,currentActivityFor:currentActivityFor,eligibleAssignedActivityRows:eligibleAssignedActivityRows,needFor:needFor,nextUniversalCheckpoint:nextUniversalCheckpoint,nextDefinedStage:nextDefinedStage,upNextFor:upNextFor,build:build};
}));

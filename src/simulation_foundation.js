/* ARC Simulation Foundation v1.
   Keeps Live Classroom and every fictional scenario in explicit, independent
   persistence records. The host owns rendering; this module owns transactions. */
(function(root,factory){
  var api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.ArcSimulationFoundation=api;
}(this,function(){
  var VERSION=1,MAX_SNAPSHOTS=5;
  var ACTIVE_KEY='arc_simulation_v1_active';
  var SNAPSHOT_KEY='arc_simulation_v1_live_safety_snapshots';
  var STATE_PREFIX='arc_simulation_v1_state:';
  var SCENARIOS=[
    {id:'presentation',displayName:'Presentation Mode',type:'presentation',scenarioVersion:1,seedVersion:1,start:{view:'main'}},
    {id:'test-1',displayName:'Test Scenario 1',subtitle:'Normal Shop Day',type:'test',scenarioVersion:1,seedVersion:1,start:{view:'main'}},
    {id:'test-2',displayName:'Test Scenario 2',subtitle:'Busy Instructor',type:'test',scenarioVersion:1,seedVersion:1,start:{view:'main'}},
    {id:'test-3',displayName:'Test Scenario 3',subtitle:'Projects & Materials',type:'test',scenarioVersion:1,seedVersion:1,start:{view:'main'}},
    {id:'test-4',displayName:'Test Scenario 4',subtitle:'Edge Cases',type:'test',scenarioVersion:1,seedVersion:1,start:{view:'main'}}
  ];
  function clone(value){return JSON.parse(JSON.stringify(value));}
  function parse(raw,fallback){try{return raw?JSON.parse(raw):fallback;}catch(e){return fallback;}}
  function scenario(id){return SCENARIOS.find(function(item){return item.id===id;})||null;}
  function create(options){
    options=options||{};
    var storage=options.storage,integrity=options.integrity,verify=options.verifyIntegrity,canonical=options.canonicalState,validate=options.validateState||function(){return true;},now=options.now||function(){return new Date().toISOString();};
    if(!storage||!integrity||!verify||!canonical)throw new Error('Simulation Foundation requires storage, integrity, verification, and canonical-state providers.');
    function writeVerified(key,payload){
      var text=JSON.stringify(payload),ok=storage.setItem(key,text);
      if(ok===false)throw new Error('Persistent storage rejected the write.');
      var saved=storage.getItem(key);
      if(saved!==text)throw new Error('Persistent storage readback did not match the requested write.');
      return parse(saved,null);
    }
    function stateEnvelope(scenarioId,state){
      validate(state);
      return {format:'ArcSimulationState',storageVersion:VERSION,scenarioId:scenarioId,savedAt:now(),integrity:integrity(state),state:clone(state)};
    }
    function verifiedState(envelope,expectedId){
      if(!envelope||envelope.format!=='ArcSimulationState'||envelope.storageVersion!==VERSION||envelope.scenarioId!==expectedId||!envelope.state)throw new Error('Simulation state record is invalid.');
      verify(envelope.state,envelope.integrity);validate(envelope.state);return clone(envelope.state);
    }
    function loadScenario(id){
      if(!scenario(id))throw new Error('Unknown simulation scenario.');
      var stored=parse(storage.getItem(STATE_PREFIX+id),null);
      if(stored)return verifiedState(stored,id);
      var initial=canonical(id);validate(initial);
      return verifiedState(writeVerified(STATE_PREFIX+id,stateEnvelope(id,initial)),id);
    }
    function snapshots(){var value=parse(storage.getItem(SNAPSHOT_KEY),[]);return Array.isArray(value)?value:[];}
    function active(){var value=parse(storage.getItem(ACTIVE_KEY),null);return value&&value.storageVersion===VERSION&&scenario(value.scenarioId)?value:null;}
    function enter(id,liveState,navigation){
      var definition=scenario(id);if(!definition)throw new Error('Unknown simulation scenario.');
      if(active())throw new Error('Leave the current simulation before entering another one.');
      validate(liveState);
      var createdAt=now(),snapshot={format:'ArcLiveSafetySnapshot',storageVersion:VERSION,id:'live-'+createdAt+'-'+id,createdAt:createdAt,reason:'Enter '+definition.displayName,scenarioId:id,integrity:integrity(liveState),navigation:clone(navigation||{}),state:clone(liveState)};
      var next=[snapshot].concat(snapshots()).slice(0,MAX_SNAPSHOTS);
      var readback=writeVerified(SNAPSHOT_KEY,next),saved=readback[0];
      if(!saved||saved.id!==snapshot.id)throw new Error('Live Safety Snapshot readback failed.');
      verify(saved.state,saved.integrity);validate(saved.state);
      var simulationState=loadScenario(id);
      var marker={format:'ArcActiveSimulation',storageVersion:VERSION,scenarioId:id,snapshotId:snapshot.id,enteredAt:createdAt,navigation:clone(navigation||{})};
      writeVerified(ACTIVE_KEY,marker);
      return {definition:definition,state:simulationState,snapshot:clone(saved),active:marker};
    }
    function saveActive(state,expected){var marker=active();if(!marker)throw new Error('No simulation is active.');if(expected&&(marker.scenarioId!==expected.scenarioId||marker.snapshotId!==expected.snapshotId))throw new Error('The active fictional scenario changed.');return verifiedState(writeVerified(STATE_PREFIX+marker.scenarioId,stateEnvelope(marker.scenarioId,state)),marker.scenarioId);}
    function resume(){var marker=active();if(!marker)return null;return {definition:scenario(marker.scenarioId),state:loadScenario(marker.scenarioId),active:marker};}
    function leave(state){
      var marker=active();if(!marker)throw new Error('No simulation is active.');saveActive(state);
      var live=snapshots().find(function(item){return item&&item.id===marker.snapshotId;});
      if(!live)throw new Error('The verified Live Safety Snapshot could not be found.');
      verify(live.state,live.integrity);validate(live.state);
      if(storage.removeItem(ACTIVE_KEY)===false||storage.getItem(ACTIVE_KEY)!==null)throw new Error('Simulation could not be deactivated safely.');
      return {state:clone(live.state),navigation:clone(live.navigation||{}),snapshot:clone(live)};
    }
    function reset(){var marker=active();if(!marker)throw new Error('No simulation is active.');var initial=canonical(marker.scenarioId);validate(initial);var state=verifiedState(writeVerified(STATE_PREFIX+marker.scenarioId,stateEnvelope(marker.scenarioId,initial)),marker.scenarioId);return {definition:scenario(marker.scenarioId),state:state};}
    return {active:active,enter:enter,leave:leave,resume:resume,reset:reset,saveActive:saveActive,loadScenario:loadScenario,snapshots:snapshots,keys:{active:ACTIVE_KEY,snapshots:SNAPSHOT_KEY,statePrefix:STATE_PREFIX}};
  }

  var ACTIVITY_KEY='fictionalInstructorActivityLibrary';
  function assertFictional(id,state){
    var marker=state&&state.simulationFixture;
    if(!scenario(id)||!marker||marker.fictional!==true||marker.scenarioId!==id)throw new Error('A matching fictional scenario is required.');
  }
  function instructorActivities(id,state,type,course,includeArchived){
    assertFictional(id,state);
    var rows=state[ACTIVITY_KEY]||[];
    return clone(rows.filter(function(row){return row.type===type&&row.course===course&&(includeArchived||!row.archived);}).map(function(row){
      var latest=row.versions[row.versions.length-1];
      return{id:latest.versionId,definitionId:row.definitionId,definitionRevision:row.revision,title:latest.titleSnapshot,archived:row.archived,version:latest};
    }));
  }
  function activityChange(id,state,action,input){
    assertFictional(id,state);input=input||{};
    var type=input.activityType,course=input.course;
    if(['Practice','Skill Challenge'].indexOf(type)<0||['wt','awt'].indexOf(course)<0)throw new Error('Choose a valid fictional Activity type and course.');
    if(['activity-definition-create','activity-definition-revise','definition-archive','definition-restore'].indexOf(action)<0)throw new Error('This fictional Activity action is not supported.');
    var next=clone(state),rows=next[ACTIVITY_KEY]||(next[ACTIVITY_KEY]=[]),row;
    var title=String(input.title||'').trim();
    if(action==='activity-definition-create'||action==='activity-definition-revise'){
      if(!title)throw new Error('Enter a title.');
    }
    if(action==='activity-definition-create'){
      if(typeof input.newId!=='string'||!/^simulation-activity-[a-z0-9-]+$/i.test(input.newId)||rows.some(function(entry){return entry.definitionId===input.newId;}))throw new Error('A new unique fictional Activity identity is required.');
      row={definitionId:input.newId,type:type,course:course,revision:1,archived:false,versions:[]};
      rows.push(row);
      var draft=input.version||{};
      row.versions.push({versionId:row.definitionId+'-v1',definitionId:row.definitionId,versionNumber:1,titleSnapshot:title,instructions:String(draft.instructions||''),publicationState:'Approved'});
    }else{
      row=rows.find(function(candidate){return candidate.definitionId===input.definitionId&&candidate.type===type&&candidate.course===course;});
      var current=row&&row.versions[row.versions.length-1];
      if(!row||row.revision!==input.expectedRevision||!current||current.versionId!==input.sourceVersionId)throw new Error('This fictional Activity changed. Reopen the library and try again.');
      if(action==='activity-definition-revise'){
        if(row.archived)throw new Error('Restore the fictional Activity before editing.');
        var versionNumber=current.versionNumber+1;
        row.versions.push(Object.assign({},current,{versionId:row.definitionId+'-v'+versionNumber,versionNumber:versionNumber,titleSnapshot:title}));
      }else{
        var archived=action==='definition-archive';
        if(row.archived===archived)throw new Error('This fictional Activity is already '+(archived?'archived.':'active.'));
        row.archived=archived;
      }
      row.revision++;
    }
    return next;
  }


  var ASSIGNMENTS='fictionalActivityAssignments',SCORES=[60,75,90,100];
  function checkTest(id,state){
    assertFictional(id,state);
    if(scenario(id).type!=='test')throw new Error('Open a Test Scenario first.');
  }
  function activityAssignments(id,state,definitionId){
    checkTest(id,state);
    return clone((state[ASSIGNMENTS]||[]).filter(function(x){return x.definitionId===definitionId;}));
  }
  function changeAssignment(id,state,action,input){
    checkTest(id,state);input=input||{};
    var next=clone(state),rows=next[ASSIGNMENTS]||(next[ASSIGNMENTS]=[]);
    var def=(next[ACTIVITY_KEY]||[]).find(function(x){return x.definitionId===input.definitionId&&!x.archived;});
    if(!def)throw new Error('Reopen an active fictional Activity.');
    if(action==='assign'){
      var v=def.versions.at(-1),sec=(next.sections||[]).find(function(x){return x.id===input.sectionId&&x.course===def.course;});
      var date=/^\d{4}-\d{2}-\d{2}$/.test(input.date)?new Date(input.date+'T00:00:00Z'):null;
      if(v.versionId!==input.versionId||!sec||!date||!Number.isFinite(+date)||date.toISOString().slice(0,10)!==input.date)throw new Error('Choose a current Activity version, matching Class, and valid date.');
      var ids=input.studentIds,roster=(next.classes||{})[def.course]||[];
      if(!Array.isArray(ids)||ids.length===0||new Set(ids).size!==ids.length)throw new Error('Choose at least one distinct fictional Student.');
      var students=ids.map(function(id){return roster.find(function(s){return s.id===id&&(s.enrollments||[]).some(function(e){return e.sectionId===sec.id&&e.course===sec.course&&e.year===next.academicYear&&e.semester===next.semester&&e.active!==false;});});});
      if(students.some(function(s){return !s;}))throw new Error('Selected fictional Students must be enrolled in this Class.');
      var added=0;
      students.forEach(function(s){
        var key=JSON.stringify([v.versionId,sec.id,s.id,input.date]);
        if(rows.some(function(row){return row.key===key;}))return;
        rows.push({key:key,definitionId:def.definitionId,title:v.titleSnapshot,version:v.versionNumber,type:def.type,sectionId:sec.id,studentId:s.id,name:s.name,date:input.date,results:[]});added++;
      });
      return {state:next,added:added,existing:students.length-added};
    }
    if(action!=='result')throw new Error('Unknown fictional Activity action.');
    var row=rows.find(function(x){return x.definitionId===def.definitionId&&x.key===input.key;});
    if(!row||row.results.length!==input.revision)throw new Error('This result changed. Reopen and try again.');
    if(def.type==='Practice'){
      if(input.level!==null||row.results.length)throw new Error('Practice may be completed once and is never scored.');
      row.results.push({status:'Complete'});
    }else{
      if(!Number.isInteger(input.level)||input.level<1||input.level>4)throw new Error('Select demonstrated level 1 through 4.');
      if(row.results.length&&row.results.at(-1).level===input.level)throw new Error('That level is already recorded.');
      row.results.push({status:'Scored',level:input.level,points:SCORES[input.level-1]});
    }
    return {state:next,added:1};
  }
  return {activityAssignments:activityAssignments,changeAssignment:changeAssignment,VERSION:VERSION,MAX_SNAPSHOTS:MAX_SNAPSHOTS,SCENARIOS:SCENARIOS,scenario:scenario,create:create,instructorActivities:instructorActivities,activityChange:activityChange};
}));

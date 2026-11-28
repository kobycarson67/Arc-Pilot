const test=require('node:test'),a=require('node:assert/strict'),F=require('../src/simulation_foundation');
function fixture(id='test-1'){
 const s={academicYear:'2026',semester:'Fall',simulationFixture:{fictional:true,scenarioId:id},sections:[{id:'first',course:'wt'},{id:'second',course:'wt'}],classes:{wt:[{id:'fake-a',name:'A',enrollments:[{sectionId:'first',course:'wt',year:'2026',semester:'Fall',active:true}]},{id:'fake-b',name:'B',enrollments:[{sectionId:'second',course:'wt',year:'2026',semester:'Fall',active:true}]},{id:'fake-c',name:'C',enrollments:[{sectionId:'first',course:'wt',year:'2026',semester:'Fall',active:false}]}]},liveLedger:{record:'untouched'}};
 const add=(state,id,type)=>F.activityChange(id,state,'activity-definition-create',{activityType:type,course:'wt',newId:type==='Practice'?'simulation-activity-a':'simulation-activity-b',title:type});
 return add(add(s,id,'Practice'),id,'Skill Challenge');
}
const assignment=(definitionId='simulation-activity-a')=>({definitionId,versionId:definitionId+'-v1',sectionId:'first',date:'2026-11-12',studentIds:['fake-a']});
test('assignment is atomic, idempotent, section-scoped, current-version scoped and fictional only',()=>{
 const s=fixture(),issue=(input)=>F.changeAssignment('test-1',s,'assign',input);
 for(const change of [{date:'2026-02-30'},{studentIds:['fake-a','fake-b']},{studentIds:['fake-c']},{studentIds:['fake-a','fake-a']},{studentIds:['real-id']},{versionId:'bad'}])
   a.throws(()=>issue({...assignment(),...change}));
 a.equal(F.activityAssignments('test-1',s,'simulation-activity-a').length,0);
 const r=issue(assignment()),again=F.changeAssignment('test-1',r.state,'assign',assignment());
 a.equal(r.added,1);a.equal(again.added,0);a.equal(again.existing,1);a.deepEqual(again.state,r.state);
 a.deepEqual(r.state.liveLedger,s.liveLedger);
 a.throws(()=>F.changeAssignment('test-2',r.state,'assign',assignment()),/matching fictional/);
 a.throws(()=>F.changeAssignment('presentation',fixture('presentation'),'assign',assignment()),/Test Scenario/);
 a.equal(F.activityAssignments('test-2',fixture('test-2'),'simulation-activity-a').length,0);
});
test('Practice stays ungraded; Skill Challenge levels are exact, historical and stale-proof',()=>{
 let s=fixture();
 for(const id of ['simulation-activity-a','simulation-activity-b'])s=F.changeAssignment('test-1',s,'assign',assignment(id)).state;
 const p='simulation-activity-a',k='simulation-activity-b',row=id=>F.activityAssignments('test-1',s,id)[0];
 const record=(definitionId,level,revision)=>F.changeAssignment('test-1',s,'result',{definitionId,key:row(definitionId).key,revision,level}).state;
 a.throws(()=>record(p,2,0),/never scored/);s=record(p,null,0);a.deepEqual(row(p).results,[{status:'Complete'}]);a.throws(()=>record(p,null,1),/once/);
 for(const x of [0,5,'2',2.5])a.throws(()=>record(k,x,0),/demonstrated level/);
 s=record(k,3,0);a.throws(()=>record(k,4,0),/changed/);a.throws(()=>record(k,3,1),/already recorded/);s=record(k,4,1);a.deepEqual(row(k).results,[{status:'Scored',level:3,points:90},{status:'Scored',level:4,points:100}]);
 a.deepEqual(s.liveLedger,{record:'untouched'});
 const revised=F.activityChange('test-1',s,'activity-definition-revise',{activityType:'Skill Challenge',course:'wt',title:'New version',definitionId:k,expectedRevision:1,sourceVersionId:k+'-v1'});
 const historical=F.activityAssignments('test-1',revised,k)[0];a.equal(historical.version,1);a.equal(historical.title,'Skill Challenge');
 a.throws(()=>F.changeAssignment('test-1',revised,'assign',assignment(k)),/current Activity version/);
});
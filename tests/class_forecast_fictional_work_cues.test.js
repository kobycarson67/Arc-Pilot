
const assert=require('node:assert/strict');
const Forecast=require('../src/class_forecast');
const day='2026-11-28',section={id:'sec',course:'wt'};
const student={id:'a',projects:[],enrollments:[{sectionId:'sec',course:'wt',year:'2026',semester:'fall',active:true,startDate:'2026-08-08'}]};
const base={key:'old',studentId:'a',sectionId:'sec',type:'Skill Challenge',date:'2026-10-29',title:'Cutting',results:[]};
const state={academicYear:'2026',semester:'fall',fictionalActivityAssignments:[{...base,key:'new',type:'Practice',date:day},base]};
const input={state,section,day,students:[student]};
let snapshot=JSON.stringify(input);
const f=Forecast.build({...input,fictional:true});
assert.equal(f.positions[0].need,'Skill Challenge Assigned');
assert.equal(f.needs.length,0);
assert.equal(f.pulse.working,0);
assert.equal(f.upNext[0].next.detail,'Cutting');
assert.equal(JSON.stringify(input),snapshot);
assert.equal(Forecast.build(input).positions[0].need,'Needs Next Project');
for(const row of [{date:'2026-11-29'},{type:'Test'},{sectionId:'other'},{studentId:'b'},{results:[{level:4}]},{results:null}]){
 const changes={...state,fictionalActivityAssignments:[{...base,...row}]};
 assert.equal(Forecast.assignedActivityFor(changes,student,section,day),null);
}
for(const enrollment of [{year:'2025'},{sectionId:'another'},{semester:'spring'},{active:false},{startDate:'2026-11-29'},{endDate:day}]){
 assert.equal(Forecast.assignedActivityFor(state,{...student,enrollments:[{...student.enrollments[0],...enrollment}]},section,day),null);
}
assert.equal(Forecast.assignedActivityFor(state,{...student,_physicalPresence:'temporary_shop_visitor'},section,day),null);
const done={...state,fictionalActivityAssignments:[{...base,results:[{level:4}]},state.fictionalActivityAssignments[0]]};
assert.equal(Forecast.assignedActivityFor(done,student,section,day).key,'new');
assert.equal(Forecast.eligibleAssignedActivityRows(done,student,section,day).length,2);
console.log('PASS fictional activity context, isolation, no invented urgency, dates, enrollment and history');

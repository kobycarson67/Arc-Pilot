const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8'),start=html.indexOf('function save()'),end=html.indexOf('function ',start+12),source=html.slice(start,end);
function fixture({mode='V8_AUTHORITATIVE',startup=mode,simulation=false,verified=true,legacyValid=true}={}){
 const state={academicYear:'',semester:'',schemaVersion:7,materialInventory:{stock:['fixture']}},baseline={academicYear:'2026-27',semester:legacyValid?'Semester 1':''};
 let writes=[],validations=[],simWrites=0;const gate={};
 const ctx={state,CURRENT_SCHEMA_VERSION:7,academicAuthorityMode:mode,academicAuthorityStartupState:startup,simulationActive:()=>simulation,
  validateCurrentStateShape:x=>{validations.push(x);if(!x.academicYear||!x.semester)throw Error('Backup is missing academic year or semester.')},
  simulationManager:{saveActive:()=>{simWrites++}},academicAuthorityRuntime:{activationGate:gate,activationOwner:{protectLegacySave:s=>({...s,...baseline})}},
  ArcAcademicAuthorityActivation:{isVerifiedGate:x=>verified&&x===gate},persistentStorage:{setItem:(k,v)=>{writes.push([k,JSON.parse(v)]);return true}},STORAGE_KEY:'weld_v013'};
 vm.runInNewContext(source,ctx);return{ctx,state,writes,validations,simWrites:()=>simWrites};
}
let f=fixture();assert.equal(f.ctx.save(),true);assert.equal(f.writes.length,1);assert.equal(f.writes[0][1].semester,'Semester 1');assert.equal(f.state.semester,'');assert.deepEqual(f.writes[0][1].materialInventory.stock,['fixture']);assert.equal(f.validations.length,1);
for(const opts of [{verified:false},{legacyValid:false},{startup:'RECOVERY_REQUIRED'},{mode:'V7_ONLY'},{simulation:true}]){
 f=fixture(opts);assert.throws(()=>f.ctx.save());assert.equal(f.writes.length,0);assert.equal(f.simWrites(),0);
}
f=fixture({mode:'V7_ONLY'});f.state.academicYear='2026-27';f.state.semester='Semester 1';assert.equal(f.ctx.save(),true);assert.equal(f.writes.length,1);
f=fixture({simulation:true});f.state.academicYear='2026-27';f.state.semester='Semester 1';assert.equal(f.ctx.save(),true);assert.equal(f.writes.length,0);assert.equal(f.simWrites(),1);
console.log('PASS 8 no-scope save controls: validated persisted protected payload; no invented current date, unchanged V7/simulation refusal.');

const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const Forecast=require('../src/class_forecast'),Projection=require('../src/arc_batch_a_projection'),S=require('../src/arc_v8_storage').STORES;
const day='2027-01-04',section={id:'sec1'},other={id:'sec2'},students=['s1','s2','s3','s4'].map(id=>({id,name:'Fictional '+id,projects:[],tech:[]}));
const row=(id,studentId,status,sectionId=section.id,schoolDate=day,extra={})=>({attendanceRecordId:id,studentId,sectionId,schoolDate,status,recordedAt:schoolDate+'T16:00:00Z',lifecycle:'active',...extra});
const data={};Object.values(S).forEach(k=>data[k]=[]);data[S.attendanceRecords]=[row('old','s1','Unexcused Absence'),row('new','s1','Tardy',section.id,day,{supersedesAttendanceRecordId:'old',recordedAt:day+'T16:01:00Z'}),row('exc','s2','Excused Absence'),row('nc','s3','No Class'),row('pres','s4','Present'),row('wrong','s4','Unexcused Absence',other.id),row('future','s1','Unexcused Absence',section.id,'2027-01-05')];
const cache=Projection.create({storage:{query:async k=>JSON.parse(JSON.stringify(data[k]))},academicCache:{get:()=>({})},packageAuthority:{assertOrdinaryReadGate:async()=>({state:'available'})},packageId:'fixture',gate:true,verifyGate:()=>true});
(async()=>{
await cache.reload({day});
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),source=html.slice(html.indexOf('function attendanceStatus('),html.indexOf('function attendanceStatusLabel('));
let legacy={},protectedMode=true,calls=[];
const ctx={batchAAuthorityActive:()=>protectedMode,batchAAuthorityRuntime:{projectionCache:cache},activeSection:()=>section,dateKey:()=>day,attendanceRecord:(id,sec,d)=>legacy[sec+'::'+d]?.students?.[id]};
vm.createContext(ctx);vm.runInContext(source,ctx);
const read=(id,sec,d)=>{calls.push([id,sec,d]);return ctx.attendanceStatus(id,sec,d)};
const build=(entries=students,sec=section,d=day)=>Forecast.build({state:{attendanceRecords:legacy},section:sec,day:d,students:entries,readAttendanceStatus:read});
const original=JSON.stringify(data);
let model=build();assert.equal(model.pulse.present,2,'protected correction and exclusion must drive Present');
assert.deepEqual(model.positions.map(x=>x.attendance),['tardy','excused','noclass','present']);
legacy={[section.id+'::'+day]:{students:{s1:{status:'unexcused'}}}};model=build();assert.equal(model.pulse.present,2,'stale legacy must not override protected truth');
calls=[];const visitor={id:'visitor',name:'Fictional Checked In',_physicalPresence:'temporary_shop_visitor',projects:[]};model=build([...students,visitor]);assert.equal(model.pulse.present,3);assert.equal(model.pulse.totalStudents,5);assert.equal(model.positions[4].attendance,'supplemental');assert.equal(calls.length,4);assert(calls.every(x=>x[1]===section.id&&x[2]===day));assert(!calls.some(x=>x[0]===visitor.id));
assert.equal(build(students,other,day).positions[3].attendance,'unexcused');assert.equal(build(students,section,'2027-01-05').positions[0].attendance,'unexcused');assert.equal(JSON.stringify(data),original);
protectedMode=false;assert.equal(build().pulse.present,3,'legacy reader behavior preserved');
assert.equal(Forecast.build({state:{attendanceRecords:legacy},section,day,students}).pulse.present,3,'standalone legacy module remains compatible');
assert.throws(()=>Forecast.build({state:{attendanceRecords:legacy},section,day,students,readAttendanceStatus:()=>{throw Error('source unavailable')}}),/source unavailable/,'do not silently report Present on failed source');
assert.equal((html.match(/ArcClassForecast\.build\(\{[^}]*readAttendanceStatus:\s*attendanceStatus[^}]*\}\)/g)||[]).length,2,'both dashboard and forecast supply ordinary reader');
console.log('PASS protected attendance reader, corrected and stale records, class/date scope, visitor distinction, legacy compatibility, read errors and both ordinary call sites');
})().catch(e=>{console.error(e);process.exitCode=1});

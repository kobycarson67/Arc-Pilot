const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),P=require('../src/project_bank');
const html=fs.readFileSync('index.html','utf8'),start=html.indexOf('function primaryMaterialProjectForSelectedClass('),end=html.indexOf('function fastRosterProjectHtml(',start);
assert(start>=0&&end>start);
let native=true,section={id:'wt'},member;
const rows=[];
function row(id,enrollment,course,date='2027-01-04',life='active'){
 const p={projectId:id,studentId:'s',enrollmentId:enrollment,versionId:id+'v',studentActivityId:id+'sa',lifecycle:'active',workflowState:'Active'};
 return {id,name:id,status:'active',_authority:{project:p,studentActivity:{studentId:'s',enrollmentId:enrollment,versionId:p.versionId,studentActivityId:p.studentActivityId,assignmentId:id+'as',assignmentState:life,lifecycle:'active'},assignment:{assignmentId:id+'as',versionId:p.versionId,assignedDate:date,lifecycle:'active'},definition:{type:'Project',courseIds:[course]},version:{versionId:p.versionId}}};
}
rows.push(row('awt','a','AWT'),row('future','w','WT','2027-01-11'),row('withdrawn','w','WT','2027-01-04','withdrawn'),row('wt','w','WT'));
const student={id:'s',projects:rows},ctx={batchAAuthorityActive:()=>native,primaryStudentProject:s=>P.primary(s.projects),activeSection:()=>section,sectionStudents:id=>{assert.equal(id,section.id);return member?[member]:[]},ArcProjectBank:P,protectedIncompleteProject:P.incompleteProtectedProject};
vm.runInNewContext(html.slice(start,end),ctx);const select=()=>ctx.primaryMaterialProjectForSelectedClass(student);
function scope(enrollmentId,courseId){member={...student,_arcCurrentWorkScope:{enrollmentId,courseId,sectionId:section.id,day:'2027-01-04'}}}
scope('w','WT');assert.equal(select().id,'wt');
section={id:'awt'};scope('a','AWT');assert.equal(select().id,'awt');
section={id:'other'};member=null;assert.equal(select(),null);
scope('missing','WT');assert.equal(select(),null);
section=null;assert.equal(select(),null);
native=false;assert.equal(select().id,'awt');
assert.equal(rows.length,4);assert(html.includes('let materialProject = primaryMaterialProjectForSelectedClass(s);'));
console.log('Primary material header selected class, foreign, future, withdrawn, no-scope and legacy controls PASS');

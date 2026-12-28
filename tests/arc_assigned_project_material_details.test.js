
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const render=html.slice(html.indexOf('function assignedProjectMaterialDetailsHtml('),html.indexOf('function showAssignedProjectInfo('));
const validation=html.slice(html.indexOf('function projectLinearCutValid('),html.indexOf('function projectLinearCutRowHtml('));
const escapePhotoText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const f=Function('escapePhotoText',validation+render+';return assignedProjectMaterialDetailsHtml')(escapePhotoText);
const def={materials:[{name:'Flat <piece>',quantity:'1',unit:'pieces',dimensions:'2 in. x 5 in.',notes:'Keep edge & mark'},{name:'Legacy bar',quantity:'',unit:'',dimensions:'',notes:'Ask teacher'}],futureLinks:{physicalLinearCutRequirements:[{materialDefinitionId:'A<1',lengthInches:6.25,cutsPerProject:2},{materialDefinitionId:'B',lengthInches:9,cutsPerProject:1},{materialDefinitionId:'B',lengthInches:0.001,cutsPerProject:2},null,{materialDefinitionId:'C',lengthInches:123,cutsPerProject:9,unknown:'future'}]}};
const before=JSON.stringify(def),out=f(def);
for(const wanted of ['Flat &lt;piece&gt;','Quantity: 1','Unit: pieces','Size: 2 in. x 5 in.','Keep edge &amp; mark','Legacy bar','Ask teacher','2 pieces &bull; 6\u00bc in. each','1 piece &bull; 9 in. each','2 pieces &bull; 0.001 in. each','A&lt;1','Material name was not saved','not a count of material in stock','Some cut details could not be read']) assert(out.includes(wanted),wanted);
assert(!out.includes('123 in.')); assert(!out.includes('12.5 in.'));assert(!out.includes('Size: 0'));assert.equal(JSON.stringify(def),before);
assert.equal(f({materials:[],futureLinks:{}}),'');assert.equal(f({materials:[],futureLinks:{physicalLinearCutRequirements:[]}}),'');
assert(f({materials:[],futureLinks:{physicalLinearCutRequirements:null}}).includes('Saved cut requirements could not be read'));
assert(!f({materials:[{name:'Legacy',notes:'literal note'}]}).includes('Quantity:'));
assert(!f({materials:[{name:'Legacy',notes:'literal note'}]}).includes('Size:'));
console.log('PASS read-only assigned project material quantities, units, dimensions, exact per-piece cuts, missing historical fields, escaping, no mutation.');

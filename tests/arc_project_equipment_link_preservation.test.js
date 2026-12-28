const assert=require('node:assert/strict');
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
const code=html.slice(html.indexOf('function selectedProjectEquipment('),html.indexOf('function projectStagesValue('));
const execute=(prior,choices,raw)=>Function('document','prior',code+';const selected=selectedProjectEquipment(prior?.futureLinks?.inventoryEquipmentIds||[]);return {ids:selected.map(x=>x.id),names:projectEquipmentRequirementNames(prior,selected)}')({querySelectorAll:()=>choices.map(([value,name])=>({value,dataset:{name}})),getElementById:()=>({value:raw})},prior);
const historical={equipmentRequirements:['Original, label','Manual tool'],futureLinks:{inventoryEquipmentIds:['z','missing','a','z','archived']}};
const rows=[['a','New A'],['archived','Archived'],['z','Renamed Z'],['missing','Unavailable historical equipment link (missing)']];
assert.deepEqual(execute(historical,rows,historical.equipmentRequirements.join('\n')),{ids:historical.futureLinks.inventoryEquipmentIds,names:historical.equipmentRequirements});
assert.deepEqual(execute(historical,rows.filter(x=>x[0]!=='a').concat([['new','New equipment']]),'Manual tool\nEdited, text'),{ids:['z','missing','z','archived','new'],names:['Manual tool','Edited, text','New equipment']});
assert.deepEqual(execute({equipmentRequirements:[],futureLinks:{inventoryEquipmentIds:['missing']}},[['missing','Unavailable historical equipment link (missing)']],''),
{ids:['missing'],names:[]});
assert.deepEqual(execute(null,[['new','New equipment']],'Manual, description\nAnother tool'),{ids:['new'],names:['Manual, description','Another tool','New equipment']});
assert.deepEqual(execute({equipmentRequirements:['Old text'],futureLinks:{inventoryEquipmentIds:[]}},[],'Old text'),{ids:[],names:['Old text']});
assert.deepEqual(execute({equipmentRequirements:['Historical label\r\nsecond line','Another label'],futureLinks:{inventoryEquipmentIds:[]}},[],'Historical label\nsecond line\nAnother label'),{ids:[],names:['Historical label\r\nsecond line','Another label']});
assert(html.includes('Multiple historical equipment links retained'));
assert(html.includes('Unavailable historical equipment link ('));
assert(html.includes('Existing requirement text is retained independently of inventory links.'));
console.log('PASS historical link order, duplicate identity, link-only, explicitly changed links and requirement text, and new equipment selection.');


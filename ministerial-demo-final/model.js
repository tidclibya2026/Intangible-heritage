(function(){'use strict';
const domains=['A','B','C','D','H'];
const normalize=value=>String(value??'').normalize('NFKC').toLocaleLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').trim();
function filter(records,params={}){return records.filter(r=>{
  if(params.type&&r.recordType!==params.type)return false;
  if(params.domain&&r.domainCode!==params.domain)return false;
  if(params.decision&&r.decisionNumber!==params.decision)return false;
  if(params.code&&!r.classificationCode?.startsWith(params.code))return false;
  if(params.nomination&&r.nomination!==params.nomination)return false;
  if(params.quality==='issues'&&!r.issues?.length)return false;
  if(params.availability){const flag=r.availability?.[params.availability];if(params.present==='no'?flag!==false:params.present==='unknown'?typeof flag==='boolean':flag!==true)return false;}
  if(params.municipality&&!r.municipalities?.includes(params.municipality))return false;
  const haystack=normalize([r.name,r.nameEn,r.classificationCode,r.legacyClassificationCode,r.decisionNumber,r.id,r.source,r.summary,r.region].filter(Boolean).join(' '));
  return normalize(params.q).split(/\s+/).every(word=>haystack.includes(word));
});}
function summarize(records){const excel=records.filter(x=>x.recordType==='excel'),availability={photos:0,video:0,documents:0,consent:0},counts=Object.fromEntries(domains.map(d=>[d,0])),decisions={};
  for(const r of excel){counts[r.domainCode]=(counts[r.domainCode]||0)+1;if(r.decisionNumber)decisions[r.decisionNumber]=(decisions[r.decisionNumber]||0)+1;for(const key of Object.keys(availability))availability[key]+=r.availability?.[key]===true?1:0;}
  return {excelRecords:excel.length,additionalCards:records.filter(x=>x.recordType==='card').length,legacyCandidates:records.filter(x=>x.recordType==='legacy').length,domains:counts,availability,nominationDone:excel.filter(x=>x.nomination==='تم').length,decisions,qualityRecords:records.filter(x=>x.issues?.length).length,qualityIssues:records.reduce((n,x)=>n+(x.issues?.length||0),0),attachedFiles:records.reduce((n,x)=>n+approvedMedia(x).length,0)};
}
function approvedMedia(record){return (record.media||[]).filter(m=>m.elementId===record.id&&m.originalVerified===true&&m.rightsVerified===true&&m.publicationApproved===true&&m.matchVerified===true&&m.verificationReference&&/^[a-f0-9]{64}$/.test(m.sha256||'')&&/^approved-media\/[A-Za-z0-9_.-]+\.(jpg|jpeg|png|webp|mp4|webm|mp3|pdf)$/.test(m.path||''));}
function mismatches(data){const actual=summarize(data.elements),expected=data.statistics||{},out=[];for(const key of ['excelRecords','additionalCards','legacyCandidates','nominationDone'])if(expected[key]!==undefined&&actual[key]!==expected[key])out.push({field:key,supplied:expected[key],computed:actual[key]});for(const group of ['domains','availability','decisions'])for(const [key,value]of Object.entries(expected[group]||{}))if(actual[group]?.[key]!==value)out.push({field:group+'.'+key,supplied:value,computed:actual[group]?.[key]});return out;}
function freeze(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.freeze(value);Object.values(value).forEach(freeze);}return value;}
window.MinisterialModel=Object.freeze({domains,normalize,filter,summarize,approvedMedia,mismatches,freeze});
})();

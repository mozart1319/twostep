(function(){
'use strict';
var LIMITS={seedMax:999999,seedChars:6,totalProblems:12};
var MODES={
  positive:{label:'Positive numbers only',short:'Positive only'},
  negative:{label:'With negative numbers',short:'With negatives'},
  mixed:{label:'Mixed - positive and negative numbers',short:'Mixed'}
};
var KINDS={
  'basic':{label:'Two-step equation',group:'positive'},
  'negConst':{label:'Two-step equation - negative constant',group:'negative'},
  'negCoeff':{label:'Two-step equation - negative coefficient',group:'negative'},
  'negSolution':{label:'Two-step equation - negative solution',group:'negative'}
};
var PER_PAGE=[4,6,9];
function el(id){return document.getElementById(id);}
function mulberry32(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};}
function randInt(rnd,min,max){return min+Math.floor(rnd()*(max-min+1));}
function pick(rnd,arr){return arr[Math.floor(rnd()*arr.length)];}
function fmtEq(a,b,c){
  var left=String(a)+'x';
  if(b>0)left+=' + '+String(b);
  else if(b<0)left+=' - '+String(-b);
  return left+' = '+String(c);
}
function makeOne(rnd,kind){
  var a,b,x,c;
  if(kind==='basic'){a=randInt(rnd,2,9);b=randInt(rnd,1,20);x=randInt(rnd,1,12);}
  else if(kind==='negConst'){a=randInt(rnd,2,9);b=-randInt(rnd,1,20);x=randInt(rnd,-12,12);if(x===0)x=3;}
  else if(kind==='negCoeff'){a=-randInt(rnd,2,9);b=randInt(rnd,-20,20);if(b===0)b=7;x=randInt(rnd,-12,12);if(x===0)x=-4;}
  else if(kind==='negSolution'){a=randInt(rnd,2,9);b=randInt(rnd,1,20);x=-randInt(rnd,1,12);}
  else return null;
  c=a*x+b;
  var expr=fmtEq(a,b,c);
  return{mode:kind,kind:kind,label:KINDS[kind].label,expr:expr,answer:String(x),a:a,b:b,c:c,x:x};
}
function allowedKinds(modeKey){
  var out=[],k;
  for(k in KINDS){if(!Object.prototype.hasOwnProperty.call(KINDS,k))continue;if(modeKey==='mixed'||KINDS[k].group===modeKey)out.push(k);}
  return out;
}
function makeProblems(modeKey,seed){
  if(!MODES[modeKey])return[];
  var rnd=mulberry32(seed),seen={},out=[],attempts=0,kinds=allowedKinds(modeKey);
  while(out.length<LIMITS.totalProblems&&attempts<10000){
    attempts++;
    var made=makeOne(rnd,pick(rnd,kinds));
    if(!made)continue;
    if(seen[made.expr])continue;seen[made.expr]=1;
    out.push(made);
  }
  return out;
}
function parseSeed(raw){var s=String(raw||'').trim();if(!s)return{valid:false,error:'Type a seed from 0 to 999999.'};if(!/^[0-9]{1,6}$/.test(s))return{valid:false,error:'Use a seed from 0 to 999999 (digits only).'};return{valid:true,seed:parseInt(s,10)};}
function collect(){
  var modeKey=el('modeSelect').value;
  var perPage=parseInt(el('perPageSelect').value,10);
  var paper=el('paperSelect').value;
  var showHeader=!!el('headerCheck').checked;
  var showAnswerKey=!!el('answerKeyCheck').checked;
  var seedParsed=parseSeed(el('seedInput').value);
  var error='';
  if(!MODES[modeKey])error='Pick a problem type.';
  else if(!seedParsed.valid)error=seedParsed.error;
  else if(PER_PAGE.indexOf(perPage)<0)error='Pick 4, 6 or 9 problems per page.';
  else if(paper!=='Letter'&&paper!=='A4')error='Pick US Letter or A4 paper.';
  var problems=error?[]:makeProblems(modeKey,seedParsed.seed);
  if(!error&&problems.length<LIMITS.totalProblems)error='Could not generate 12 problems for this seed. Try another seed.';
  var problemPages=problems.length?Math.ceil(problems.length/perPage):0;
  var pages=problemPages+(showAnswerKey?problemPages:0);
  return{valid:!error,error:error,mode:modeKey,modeLabel:MODES[modeKey]?MODES[modeKey].label:'',seed:seedParsed.valid?seedParsed.seed:null,perPage:perPage,paper:paper,showHeader:showHeader,showAnswerKey:showAnswerKey,problems:problems,problemPages:problemPages,pages:pages};
}
function addHeader(page,state,title){
  if(state.showHeader){var nd=document.createElement('div');nd.className='name-date';var n=document.createElement('span');n.className='nd';n.textContent='Name:';var dd=document.createElement('span');dd.className='nd date';dd.textContent='Date:';nd.appendChild(n);nd.appendChild(dd);page.appendChild(nd);}
  var head=document.createElement('div');head.className='page-head';var ht=document.createElement('span');ht.className='head-title';ht.textContent=title;head.appendChild(ht);page.appendChild(head);
}
function equationText(p,answer){
  return p.expr+'   x = '+(answer?String(p.answer):'___');
}
function makeProblemCard(p,num,answer){
  var card=document.createElement('div');card.className='problem-card oo-card';
  card.setAttribute('data-mode',p.mode);card.setAttribute('data-kind',p.kind);card.setAttribute('data-answer',String(p.answer));card.setAttribute('data-expr',p.expr);
  var top=document.createElement('div');top.className='problem-top';
  var no=document.createElement('span');no.className='problem-no';no.textContent=String(num)+'.';
  var expr=document.createElement('span');expr.className='problem-number oo-label';expr.textContent=p.label;expr.setAttribute('data-kindlabel','1');
  top.appendChild(no);top.appendChild(expr);card.appendChild(top);
  var q=document.createElement('div');q.className='oo-eq'+(answer?' filled':'');q.setAttribute('data-label','answer');
  q.textContent=equationText(p,answer);
  card.appendChild(q);
  return card;
}
function makePage(state,problems,startIndex,answer){
  var page=document.createElement('div');page.className='sheet-page per-'+state.perPage+(answer?' answer-page':'');page.setAttribute('data-paper',state.paper);
  addHeader(page,state,answer?'Answer key - two-step equations':'Two-step equations');
  var grid=document.createElement('div');grid.className='problem-grid';
  problems.forEach(function(p,i){grid.appendChild(makeProblemCard(p,startIndex+i+1,answer));});
  page.appendChild(grid);return page;
}
function render(){
  var state=collect();var sheet=el('sheet');sheet.setAttribute('data-paper',state.paper);
  document.getElementById('pageRule').textContent='@page { size: '+state.paper+' portrait; margin: 0; }';
  var err=el('formError');if(state.error){err.textContent=state.error;err.hidden=false;}else{err.hidden=true;err.textContent='';}
  el('printBtn').disabled=!state.valid;
  while(sheet.firstChild)sheet.removeChild(sheet.firstChild);
  if(!state.valid){var box=document.createElement('div');box.className='chart-error';box.textContent=state.error;sheet.appendChild(box);el('sheetInfo').textContent='Fix the highlighted field and the sheet will redraw.';window.__twoStepState=state;return state;}
  for(var start=0;start<state.problems.length;start+=state.perPage){sheet.appendChild(makePage(state,state.problems.slice(start,start+state.perPage),start,false));}
  if(state.showAnswerKey){for(var a=0;a<state.problems.length;a+=state.perPage){sheet.appendChild(makePage(state,state.problems.slice(a,a+state.perPage),a,true));}}
  el('sheetInfo').textContent=state.problems.length+' problems ('+state.perPage+' per page, '+state.problemPages+' problem page'+(state.problemPages===1?'':'s')+(state.showAnswerKey?', plus '+state.problemPages+' answer key page'+(state.problemPages===1?'':'s'):'')+') for '+state.modeLabel.toLowerCase()+'.';
  window.__twoStepState=state;return state;
}
['modeSelect','seedInput','perPageSelect','paperSelect','headerCheck','answerKeyCheck'].forEach(function(id){var n=el(id);if(!n)return;n.addEventListener('input',render);n.addEventListener('change',render);n.addEventListener('click',function(){setTimeout(render,0);});});
el('printBtn').addEventListener('click',function(){if((window.__twoStepState||collect()).valid)window.print();});
window.TwoStep={getState:function(){return window.__twoStepState||collect();},parseSeed:parseSeed,makeProblems:makeProblems,limits:LIMITS,modes:MODES,kinds:KINDS};
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){window.addEventListener('load',function(){navigator.serviceWorker.register('./sw.js').catch(function(){});});}
render();
})();

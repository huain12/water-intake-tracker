(function(){
"use strict";
var SMARTLINK='https://asiafilm.org/4/a94b6b0340372cd20a1033f086a19c17';
var THEMES={
 ocean:{name:'Ocean Blue',head:'#0b6e8c',accent:'#14a3c7',soft:'#e3f4fa',ink:'#12303d'},
 teal:{name:'Fresh Teal',head:'#0e7c7b',accent:'#2bb3a3',soft:'#e2f5f2',ink:'#123a39'},
 berry:{name:'Berry',head:'#8c2d5e',accent:'#c94f8c',soft:'#fae6f0',ink:'#3d1230'},
 citrus:{name:'Citrus',head:'#b36b00',accent:'#f0a020',soft:'#fdf1dc',ink:'#3d2c10'},
 mono:{name:'Ink Saver',head:'#333333',accent:'#777777',soft:'#f2f2f2',ink:'#222222'}
};
function $(id){return document.getElementById(id);}
function parseGoal(v){v=parseInt(v,10);if(isNaN(v))return 8;return Math.max(1,Math.min(20,v));}
function glassMl(size,unit){var n=parseFloat(size);if(isNaN(n)||n<=0)n=250;return unit==='oz'?Math.round(n*29.5735):Math.round(n);}
function dailyTotalMl(glasses,ml){return glasses*ml;}
function fmtMl(ml,unit){return unit==='oz'?(Math.round(ml/29.5735*10)/10)+' fl oz':(ml>=1000?(Math.round(ml/10)/100)+' L':ml+' ml');}
function estimateGoalMl(weight,unit,activity){
 var kg=unit==='lb'?weight*0.453592:weight;
 if(!kg||kg<=0)return 0;
 var base=kg*35;
 var extra={low:0,moderate:350,high:700}[activity]||0;
 return Math.round((base+extra)/50)*50;
}
function dayLabels(days,startStr){
 var out=[],d=startStr?new Date(startStr+'T12:00:00'):null;
 for(var i=0;i<days;i++){
  if(d&&!isNaN(d)){var t=new Date(d.getTime()+i*86400000);
   out.push(t.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}));}
  else out.push('Day '+(i+1));
 }
 return out;
}
window.SipSheet={parseGoal:parseGoal,glassMl:glassMl,dailyTotalMl:dailyTotalMl,fmtMl:fmtMl,estimateGoalMl:estimateGoalMl,dayLabels:dayLabels,THEMES:THEMES};
if(!$('preview'))return;

function state(){
 return {name:$('name').value.trim(),glasses:parseGoal($('glasses').value),
  size:$('glassSize').value,unit:$('unit').value,days:parseInt($('days').value,10),
  theme:THEMES[$('theme').value]||THEMES.ocean,start:$('startDate').value,
  paper:$('paper').value,notes:$('notes').checked};
}
function drawDrop(ctx,x,y,r,theme){
 ctx.beginPath();
 ctx.moveTo(x,y-r);
 ctx.bezierCurveTo(x+r*0.9,y-r*0.1,x+r*0.75,y+r*0.75,x,y+r*0.85);
 ctx.bezierCurveTo(x-r*0.75,y+r*0.75,x-r*0.9,y-r*0.1,x,y-r);
 ctx.closePath();
 ctx.fillStyle='#ffffff';ctx.fill();
 ctx.lineWidth=2;ctx.strokeStyle=theme.accent;ctx.stroke();
}
function render(){
 var s=state(),cv=$('preview'),ctx=cv.getContext('2d');
 var W=s.paper==='a4'?1240:1275,H=s.paper==='a4'?1754:1650;
 cv.width=W;cv.height=H;
 var ml=glassMl(s.size,s.unit),total=dailyTotalMl(s.glasses,ml);
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
 ctx.fillStyle=s.theme.head;ctx.fillRect(0,0,W,150);
 ctx.fillStyle='#ffffff';ctx.textAlign='center';
 ctx.font='bold 54px Georgia,serif';
 ctx.fillText('Daily Water Tracker',W/2,68);
 ctx.font='30px Verdana,sans-serif';
 var sub=(s.name?s.name+'  •  ':'')+s.glasses+' glasses a day  •  '+fmtMl(total,s.unit)+' total';
 ctx.fillText(sub,W/2,118);
 ctx.textAlign='left';ctx.fillStyle=s.theme.ink;ctx.font='26px Verdana,sans-serif';
 ctx.fillText('Colour one droplet for every glass you drink. Each glass = '+fmtMl(ml,s.unit)+'.',60,200);
 var labels=dayLabels(s.days,s.start);
 var top=240,availH=H-top-90,rowH=Math.min(120,availH/s.days);
 var labelW=240,gridX=60+labelW,gridW=W-gridX-190;
 var cellW=gridW/s.glasses,r=Math.min(30,cellW*0.36,rowH*0.36);
 for(var i=0;i<s.days;i++){
  var y=top+i*rowH;
  if(i%2===0){ctx.fillStyle=s.theme.soft;ctx.fillRect(40,y,W-80,rowH-6);}
  ctx.fillStyle=s.theme.ink;ctx.font='bold 27px Verdana,sans-serif';ctx.textAlign='left';
  ctx.fillText(labels[i],60,y+rowH/2+9);
  for(var g=0;g<s.glasses;g++)drawDrop(ctx,gridX+cellW*g+cellW/2,y+rowH/2-3,r,s.theme);
  ctx.font='24px Verdana,sans-serif';ctx.textAlign='right';
  ctx.fillText('___ / '+fmtMl(total,s.unit),W-60,y+rowH/2+8);
 }
 ctx.textAlign='center';ctx.fillStyle='#666';ctx.font='23px Verdana,sans-serif';
 ctx.fillText(s.notes?'Notes: ______________________________________________   •   SipSheet — free printable water tracker':'SipSheet — free printable water tracker',W/2,H-42);
 $('summary').textContent=s.glasses+' × '+fmtMl(ml,s.unit)+' = '+fmtMl(total,s.unit)+' per day, '+s.days+' days on this sheet.';
 try{localStorage.setItem('sipsheet_v1',JSON.stringify({name:s.name,glasses:s.glasses,size:s.size,unit:s.unit,days:s.days,theme:$('theme').value,paper:s.paper}));}catch(e){}
}
function calc(){
 var w=parseFloat($('weight').value),unit=$('weightUnit').value,act=$('activity').value;
 var ml=estimateGoalMl(w,unit,act),out=$('calcResult');
 if(!ml){out.textContent='Enter your weight to see an estimate.';return;}
 var per=glassMl($('glassSize').value,$('unit').value);
 var glasses=Math.max(1,Math.round(ml/per));
 out.innerHTML='Estimated goal: <strong>'+fmtMl(ml,$('unit').value)+'</strong> a day — about <strong>'+glasses+' glasses</strong> of '+fmtMl(per,$('unit').value)+'. '+
  '<button type="button" id="applyGoal" class="btn small">Use '+glasses+' glasses</button>';
 $('applyGoal').addEventListener('click',function(){$('glasses').value=glasses;render();window.scrollTo({top:0,behavior:'smooth'});});
}
['name','glasses','glassSize','unit','days','theme','startDate','paper','notes'].forEach(function(id){
 $(id).addEventListener('input',render);$(id).addEventListener('change',render);});
['weight','weightUnit','activity'].forEach(function(id){
 $(id).addEventListener('input',calc);$(id).addEventListener('change',calc);});
document.querySelectorAll('[data-preset]').forEach(function(b){
 b.addEventListener('click',function(){
  var p=b.getAttribute('data-preset');
  if(p==='classic'){$('glasses').value=8;$('glassSize').value=250;$('unit').value='ml';$('days').value='7';}
  if(p==='bottle'){$('glasses').value=4;$('glassSize').value=500;$('unit').value='ml';$('days').value='7';}
  if(p==='month'){$('glasses').value=8;$('glassSize').value=250;$('unit').value='ml';$('days').value='30';}
  if(p==='oz'){$('glasses').value=8;$('glassSize').value=8;$('unit').value='oz';$('days').value='14';}
  render();
 });
});
try{var saved=JSON.parse(localStorage.getItem('sipsheet_v1')||'null');
 if(saved){$('name').value=saved.name||'';$('glasses').value=saved.glasses||8;$('glassSize').value=saved.size||250;
  $('unit').value=saved.unit||'ml';$('days').value=String(saved.days||7);$('theme').value=saved.theme||'ocean';$('paper').value=saved.paper||'letter';}
}catch(e){}
var q=new URLSearchParams(location.search);
if(q.get('preset')){var b=document.querySelector('[data-preset="'+q.get('preset')+'"]');if(b)b.click();}
render();calc();

/* Download ad-gate: Step 1 ad, then Step 2 download active. Every download. */
var pending=null;
function gate(kind){pending=kind;$('gateModal').classList.add('open');
 $('gateStep2').disabled=true;$('gateStep2').classList.add('disabled');}
$('gateStep1').addEventListener('click',function(){
 window.open(SMARTLINK,'_blank','noopener');
 $('gateStep2').disabled=false;$('gateStep2').classList.remove('disabled');});
$('gateClose').addEventListener('click',function(){$('gateModal').classList.remove('open');});
$('gateStep2').addEventListener('click',function(){
 $('gateModal').classList.remove('open');
 if(pending==='pdf')downloadPdf();else if(pending==='png')downloadPng();});
function downloadPng(){var a=document.createElement('a');
 a.download='water-intake-tracker.png';a.href=$('preview').toDataURL('image/png');a.click();}
function downloadPdf(){
 var s=state();
 function make(){
  var jsPDF=window.jspdf.jsPDF;
  var doc=new jsPDF({orientation:'portrait',unit:'mm',format:s.paper==='a4'?'a4':'letter'});
  var w=doc.internal.pageSize.getWidth(),h=doc.internal.pageSize.getHeight();
  doc.addImage($('preview').toDataURL('image/png'),'PNG',0,0,w,h);
  doc.save('water-intake-tracker.pdf');
 }
 if(window.jspdf)make();
 else{var sc=document.createElement('script');
  sc.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
  sc.onload=make;sc.onerror=function(){alert('PDF library could not load. Use Print instead.');};
  document.head.appendChild(sc);}
}
$('dlPdf').addEventListener('click',function(){gate('pdf');});
$('dlPng').addEventListener('click',function(){gate('png');});
$('printBtn').addEventListener('click',function(){
 var w=window.open('','_blank');
 w.document.write('<html><head><title>Water Intake Tracker</title><style>body{margin:0}img{width:100%}</style></head><body><img src="'+$('preview').toDataURL('image/png')+'" onload="window.print()"></body></html>');
 w.document.close();
});
})();

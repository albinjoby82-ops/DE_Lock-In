/* 4 Clocked circuits: state diagrams you can step through */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS;
function r1(n){return Math.round(n*10)/10}

/* sum of products with names like A, x, Q1, y2 and ' for NOT.  sop("Q1'Q0X + Q1X", {Q1:0,Q0:1,X:1}) */
K.sop=function(expr,env){
  expr=String(expr).replace(/\s/g,'');if(expr==='1')return 1;if(expr==='0')return 0;
  return expr.split('+').some(function(term){var re=/([A-Za-z][0-9]?)('?)/g,m,ok=true,any=false;
    while((m=re.exec(term))){any=true;if(!(m[1] in env))throw new Error('unknown variable '+m[1]+' in '+expr);if(m[2]?env[m[1]]:!env[m[1]])ok=false}
    return any&&ok})?1:0};
/* Q1 → Q_1 for display */
K.sub=function(s){return String(s).replace(/([A-Za-z])([0-9])/g,'$1_$2')};

/* ---- state-diagram pieces (same geometry as the static figures) */
function head(g,x,y,a,on){var L=9;
  g.add('<polygon points="'+r1(x)+','+r1(y)+' '+r1(x-L*Math.cos(a-0.45))+','+r1(y-L*Math.sin(a-0.45))+' '+r1(x-L*Math.cos(a+0.45))+','+r1(y-L*Math.sin(a+0.45))+'" class="ah'+(on?' on':'')+'"/>')}
function edge(g,a,b,label,o){o=o||{};var r=o.r||28,bend=o.bend||0,lpos=o.lpos==null?0.5:o.lpos,loff=o.loff||13;
  var dx=b[0]-a[0],dy=b[1]-a[1],d=Math.sqrt(dx*dx+dy*dy),nx=dy/d,ny=-dx/d;
  var cx=(a[0]+b[0])/2+nx*bend,cy=(a[1]+b[1])/2+ny*bend,a1=Math.atan2(cy-a[1],cx-a[0]),a2=Math.atan2(b[1]-cy,b[0]-cx);
  var sx=a[0]+r*Math.cos(a1),sy=a[1]+r*Math.sin(a1),ex=b[0]-(r+2)*Math.cos(a2),ey=b[1]-(r+2)*Math.sin(a2);
  g.path('M'+r1(sx)+','+r1(sy)+' Q'+r1(cx)+','+r1(cy)+' '+r1(ex)+','+r1(ey),o.on?true:undefined);head(g,ex,ey,a2,o.on);
  var t=lpos,px=(1-t)*(1-t)*sx+2*t*(1-t)*cx+t*t*ex,py=(1-t)*(1-t)*sy+2*t*(1-t)*cy+t*t*ey,sg=bend>=0?1:-1;
  var off=loff+Math.abs(nx)*String(label).length*4.6;
  g.text(px+nx*off*sg,py+ny*loff*sg+5,label,{cls:'t s b'+(o.on?' c':'')})}
function loop(g,c,label,side,o){o=o||{};var r=o.r||28,x=c[0],y=c[1];
  /* side: top / bottom / left / right, or an angle in degrees (0 = right, -90 = up) */
  var deg=typeof side==='number'?side:{top:-90,bottom:90,left:180,right:0}[side||'top'],th=deg*Math.PI/180,R=r+54;
  var sx=x+r*Math.cos(th-0.5),sy=y+r*Math.sin(th-0.5),ex=x+(r+2)*Math.cos(th+0.5),ey=y+(r+2)*Math.sin(th+0.5);
  var c1x=x+R*Math.cos(th-0.7),c1y=y+R*Math.sin(th-0.7),c2x=x+R*Math.cos(th+0.7),c2y=y+R*Math.sin(th+0.7);
  g.path('M'+r1(sx)+','+r1(sy)+' C'+r1(c1x)+','+r1(c1y)+' '+r1(c2x)+','+r1(c2y)+' '+r1(ex)+','+r1(ey),o.on?true:undefined);
  head(g,ex,ey,Math.atan2(ey-c2y,ex-c2x),o.on);
  var lx=x+(r+44+Math.abs(Math.cos(th))*label.length*4)*Math.cos(th),ly=y+(r+44)*Math.sin(th)+5+(Math.sin(th)>0.5?6:0);
  g.text(lx,ly,label,{cls:'t s b'+(o.on?' c':'')})}
function node(g,c,label,sub,o){o=o||{};var r=o.r||28;
  g.circle(c[0],c[1],r,{cls:'box'+(o.cur?' cur':'')});
  g.text(c[0],c[1]+(sub?0:6),label,{cls:'t b'});if(sub)g.text(c[0],c[1]+17,sub,{cls:'t s m',size:13})}
/* draw a whole machine. M.nodes {id:[x,y,label,sub]}, M.edges [{f,t,x,l,bend|side,...}]. cur = state id, last = edge index */
function drawFsm(g,M,cur,last){var i,e,r=M.r||28;
  for(i=0;i<M.edges.length;i++){e=M.edges[i];var on=i===last;
    if(e.f===e.t)loop(g,M.nodes[e.f],e.l,e.side,{r:r,on:on});
    else edge(g,M.nodes[e.f],M.nodes[e.t],e.l,{r:r,bend:e.bend,lpos:e.lpos,loff:e.loff,on:on})}
  for(var id in M.nodes){var n=M.nodes[id];node(g,n,n[2]||id,n[3],{r:r,cur:id===cur})}}
function findEdge(M,st,x){for(var i=0;i<M.edges.length;i++)if(M.edges[i].f===st&&String(M.edges[i].x).indexOf(String(x))>=0)return i;return -1}
K.fsm={draw:drawFsm,find:findEdge};

/* ================================================================ sequence detectors: send bits, watch the state move */
var MACH={
  mealy1001:{title:'Mealy detector for 1001',out:'Z',moore:false,start:'A',r:28,h:216,
    note:{A:'nothing useful yet',B:'have 1',C:'have 10',D:'have 100'},
    nodes:{A:[70,128,'A','–'],B:[210,128,'B','1'],C:[350,128,'C','10'],D:[490,128,'D','100']},
    edges:[{f:'A',t:'B',x:1,z:0,l:'1/0'},{f:'B',t:'C',x:0,z:0,l:'0/0'},{f:'C',t:'D',x:0,z:0,l:'0/0'},
      {f:'D',t:'B',x:1,z:1,l:'1/1',bend:-86},{f:'C',t:'B',x:1,z:0,l:'1/0',bend:44,loff:14},{f:'D',t:'A',x:0,z:0,l:'0/0',bend:128},
      {f:'A',t:'A',x:0,z:0,l:'0/0',side:'top'},{f:'B',t:'B',x:1,z:0,l:'1/0',side:'top'}],
    goals:function(s){return [
      {t:'Send 1, 0, 0, 1. Z turns 1 on the last bit.',ok:function(){return s.xs.slice(-4).join('')==='1001'&&s.zs[s.zs.length-1]===1}},
      {t:'Get Z = 1 twice using only 7 bits. The two patterns share a 1.',ok:function(){return s.xs.slice(-7).join('')==='1001001'}},
      {t:'Get to C, then send 1. It falls back to B, not A. Why?',ok:function(){return s.flag.CB}}]}},
  moore1001:{title:'Moore detector for 1001',out:'Y',moore:true,start:'A',r:30,h:250,w:680,
    note:{A:'nothing useful yet',B:'have 1',C:'have 10',D:'have 100',E:'just saw 1001'},
    nodes:{A:[60,150,'A/0'],B:[200,150,'B/0'],C:[340,150,'C/0'],D:[480,150,'D/0'],E:[620,150,'E/1']},
    edges:[{f:'A',t:'B',x:1,l:'1'},{f:'B',t:'C',x:0,l:'0'},{f:'C',t:'D',x:0,l:'0'},{f:'D',t:'E',x:1,l:'1'},
      {f:'A',t:'A',x:0,l:'0',side:'top'},{f:'B',t:'B',x:1,l:'1',side:-115},
      {f:'C',t:'B',x:1,l:'1',bend:40,loff:14},{f:'D',t:'A',x:0,l:'0',bend:118},{f:'E',t:'C',x:0,l:'0',bend:-62},{f:'E',t:'B',x:1,l:'1',bend:-150}],
    outOf:{A:0,B:0,C:0,D:0,E:1},
    goals:function(s){return [
      {t:'Send 1, 0, 0, 1. You land in E, and Y = 1 there.',ok:function(){return s.st==='E'}},
      {t:'From E send 0, 0, 1. Back in E after only 3 more bits.',ok:function(){return s.st==='E'&&s.xs.slice(-7).join('')==='1001001'}},
      {t:'Count the states: Mealy needed 4. How many here, and why one more?',ok:function(){return s.xs.length>=8}}]}}
};
DEMOS.fsm=function(d){
  var M=MACH[d.cfg.m],s=d.state({st:M.start,last:-1,xs:[],zs:[],why:'',flag:{}});
  d.title(M.title);
  function send(x){var i=findEdge(M,s.st,x),e=M.edges[i],from=s.st,z=M.moore?M.outOf[e.t]:e.z;
    s.flag[from+e.t]=1;s.st=e.t;s.last=i;s.xs.push(x);s.zs.push(z);if(s.xs.length>15){s.xs.shift();s.zs.shift()}
    s.why='In <b>'+from+'</b> ('+M.note[from]+'). X = '+x+' → go to <b>'+e.t+'</b> ('+M.note[e.t]+'). '+M.out+' = <b>'+z+'</b>.'+(z?' Pattern found.':'')}
  d.btn('Send 0',function(){send(0)});d.btn('Send 1',function(){send(1)});
  d.hint(M.moore?'Label on an arrow = input. Output is inside the circle.':'Label on an arrow = input / output.');
  d.draw=function(){
    var W=M.w||560,g=d.G(W,M.h+74,M.title),i,ty=M.h+22,x0=W/2-180;
    drawFsm(g,M,s.st,s.last);
    g.text(x0-26,ty+6,'X in',{cls:'t s m',a:'end'});g.text(x0-26,ty+34,M.out+' out',{cls:'t s m',a:'end'});
    for(i=0;i<15;i++){var x=x0+30*i;g.rect(x-13,ty-12,26,24,{cls:'box soft'});g.rect(x-13,ty+16,26,24,{cls:'box soft'+(s.zs[i]?' tint':'')});
      if(i<s.xs.length){g.text(x,ty+6,s.xs[i],{cls:'t s'});g.text(x,ty+34,s.zs[i],{cls:'t s b'+(s.zs[i]?' c':'')})}}
    return g;
  };
  d.say=function(){return s.why||'You start in <b>'+M.start+'</b>. Press Send 0 or Send 1. Each press is one clock edge.'};
  d.goals(M.goals(s));
};

/* ================================================================ analysis: equations, state table and diagram in step */
var CIRC={
  an2:{title:'Analysing a clocked circuit',ff:['A','B'],inp:'x',out:'y',r:26,
    eq:[['D_A','Ax + Bx','Ax + Bx'],['D_B',"A'x","A'x"],['y',"(A + B)x'","Ax' + Bx'"]],
    nodes:{'00':[322,84,'00'],'01':[500,84,'01'],'11':[500,244,'11'],'10':[322,244,'10']},
    edges:[{f:'00',t:'01',x:1,bend:22},{f:'01',t:'00',x:0,bend:22},{f:'01',t:'11',x:1},{f:'11',t:'00',x:0},{f:'11',t:'10',x:1},{f:'10',t:'00',x:0},
      {f:'00',t:'00',x:0,side:'top'},{f:'10',t:'10',x:1,side:'bottom'}],
    start:'00',
    goals:function(s,c){return [
      {t:'Start in 00. Keep x = 1 and clock until the state stops changing.',ok:function(){return s.flag['10>10']}},
      {t:'Now set x = 0. Before you clock, y is already 1 (Mealy output).',ok:function(){return s.x===0&&c.out()===1}},
      {t:'Clock once. Every state goes back to 00 when x = 0.',ok:function(){return s.st==='00'&&s.x===0}}]}},
  ones3:{title:'One machine, three ways: diagram, table, equations',ff:['Q1','Q0'],inp:'X',out:'Z',r:26,
    names:{'00':'A','01':'B','10':'C'},
    eq:[['D_1','Q_0X + Q_1X','Q0X + Q1X'],['D_0',"Q_1'Q_0'X","Q1'Q0'X"],['Z','Q_1X','Q1X']],
    nodes:{'00':[322,140,'A','00'],'01':[426,140,'B','01'],'10':[526,140,'C','10']},
    edges:[{f:'00',t:'01',x:1,bend:18},{f:'01',t:'10',x:1},{f:'01',t:'00',x:0,bend:18},{f:'10',t:'00',x:0,bend:150},
      {f:'00',t:'00',x:0,side:'top'},{f:'10',t:'10',x:1,side:'top'}],
    start:'00',
    goals:function(s,c){return [
      {t:'Keep X = 1 and clock twice. Z turns 1 as the third 1 arrives.',ok:function(){return s.st==='10'&&s.x===1}},
      {t:'Clock again with X = 1. It stays in C, so Z stays 1.',ok:function(){return s.flag['10>10']}},
      {t:'Set X = 0 and clock. One 0 sends it back to A.',ok:function(){return s.st==='00'&&s.x===0}}]}}
};
DEMOS.analyse=function(d){
  var C=CIRC[d.cfg.m],s=d.state({st:C.start,x:0,last:-1,flag:{}}),nf=C.ff.length;
  d.title(C.title);
  function env(st,x){var e={},i;for(i=0;i<nf;i++)e[C.ff[i]]=+st.charAt(i);e[C.inp]=x;return e}
  function next(st,x){var e=env(st,x),n='',i;for(i=0;i<nf;i++)n+=K.sop(C.eq[i][2],e);return n}
  function out(st,x){return K.sop(C.eq[nf][2],env(st,x))}
  var api={out:function(){return out(s.st,s.x)}};
  /* label every edge from the equations, so the drawing can never disagree with them */
  C.edges.forEach(function(e){e.l=e.x+'/'+out(e.f,e.x);if(next(e.f,e.x)!==e.t)throw new Error('edge '+e.f+' '+e.x+' should go to '+next(e.f,e.x))});
  d.bit('x',C.inp);
  d.btn('Clock edge',function(){var n=next(s.st,s.x);s.flag[s.st+'>'+n]=1;s.last=findEdge(C,s.st,s.x);s.st=n});
  var states=[];for(var id in C.nodes)states.push(id);states.sort();
  d.draw=function(){
    var g=d.G(560,330,C.title),i,e=env(s.st,s.x),ty=118,rh=24,row=0;
    for(i=0;i<C.eq.length;i++){var v=K.sop(C.eq[i][2],e);
      g.text(14,30+26*i,C.eq[i][0]+' = '+C.eq[i][1],{a:'start',cls:'t'});g.text(196,30+26*i,'= '+v,{a:'start',cls:'t b'+(v?' c':'')})}
    var cols=[40,92,150,206],hd=[C.ff.map(K.sub).join(' '),C.inp,'next',C.out];
    hd.forEach(function(h,j){g.text(cols[j],ty,h,{cls:'t s b'})});g.line([[10,ty+8],[236,ty+8]]);
    states.forEach(function(st){[0,1].forEach(function(x){var yy=ty+30+rh*row,cur=st===s.st&&x===s.x;
      if(cur)g.rect(10,yy-18,226,rh,{cls:'box cur'});
      g.text(cols[0],yy,(C.names?C.names[st]+' = ':'')+st.split('').join(' '),{cls:'t s'});g.text(cols[1],yy,x,{cls:'t s'});
      g.text(cols[2],yy,next(st,x).split('').join(' '),{cls:'t s'+(cur?' b':'')});g.text(cols[3],yy,out(st,x),{cls:'t s'+(cur?' b':'')});row++})});
    drawFsm(g,C,s.st,s.last);
    return g;
  };
  d.say=function(){var n=next(s.st,s.x),nm=C.names?C.names:null;
    return 'State <b>'+(nm?nm[s.st]+' ('+s.st+')':s.st)+'</b>, '+C.inp+' = '+s.x+'. The equations give next state <b>'+(nm&&nm[n]?nm[n]+' ('+n+')':n)+'</b> and '+C.out+' = <b>'+out(s.st,s.x)+'</b>. That is the highlighted table row.'};
  d.goals(C.goals(s,api));
};

/* ================================================================ state table row → flip-flop inputs (excitation) */
var TABS={
  det:{title:'From the state table to the flip-flop inputs',ff:['Q_1','Q_0'],inp:'X',out:'Z',
    rows:[['00',0,'00',0],['00',1,'01',0],['01',0,'10',0],['01',1,'01',0],['10',0,'11',0],['10',1,'01',0],['11',0,'00',0],['11',1,'01',1]],
    kinds:['JK','D','T'],note:'Mealy 1001 detector · A = 00, B = 01, C = 10, D = 11'},
  cnt:{title:'Counter state table → J and K',ff:['A','B','C'],inp:null,out:null,
    rows:[['000',null,'001'],['001',null,'010'],['010',null,'011'],['011',null,'100'],['100',null,'000'],['101',null,null],['110',null,null],['111',null,null]],
    kinds:['JK'],note:'Counts 000 → 001 → 010 → 011 → 100 → 000. The last three states are unused.'}
};
var JKX={'00':'0 x','01':'1 x','10':'x 1','11':'x 0'};
function need(kind,a,b){if(b==null)return kind==='JK'?'x x':'x';return kind==='JK'?JKX[a+b]:kind==='D'?b:String(a===b?0:1)}
DEMOS.excrow=function(d){
  var T=TABS[d.cfg.m],s=d.state({kind:T.kinds[0],shown:{},sel:-1}),nf=T.ff.length;
  d.title(T.title);
  if(T.kinds.length>1)d.pick('kind',T.kinds.map(function(k){return [k,k+' flip-flops']}),function(){s.shown={};s.sel=-1});
  d.btn('Show all',function(){for(var i=0;i<T.rows.length;i++)s.shown[i]=1},'plain');
  d.btn('Hide all',function(){s.shown={};s.sel=-1},'plain');
  d.hint('Say the inputs for a row, then tap the row to check.');
  d.acts.row=function(i){i=+i;s.shown[i]=1;s.sel=i};
  d.draw=function(){
    var n=T.rows.length,rh=30,ty=40,g=d.G(560,ty+22+rh*n+26,T.title),i,j;
    var c0=T.inp?[58,116,176,228]:[70,170],fx=T.inp?290:250,fw=T.inp?(540-290)/nf:(540-250)/nf;
    g.text(c0[0],ty,T.ff.join(' '),{cls:'t s b'});
    if(T.inp){g.text(c0[1],ty,T.inp,{cls:'t s b'});g.text(c0[2],ty,'next',{cls:'t s b'});g.text(c0[3],ty,T.out,{cls:'t s b'})}else g.text(c0[1],ty,'next',{cls:'t s b'});
    for(j=0;j<nf;j++){var nm=T.ff[j].replace('Q_','_').replace(/^([A-C])$/,'_$1');
      g.text(fx+fw*j+fw/2,ty,s.kind==='JK'?'J'+nm+' K'+nm:s.kind+nm,{cls:'t s b c'})}
    g.line([[10,ty+9],[550,ty+9]]);g.line([[fx-8,ty-16],[fx-8,ty+14+rh*n]],undefined,{cls:'faint'});
    for(i=0;i<n;i++){var r=T.rows[i],yy=ty+32+rh*i,sh=s.shown[i];
      g.rect(10,yy-21,540,rh,{cls:(i===s.sel?'box cur':'box none')+' tap',act:'row:'+i,label:'row '+r[0]});
      g.text(c0[0],yy,r[0].split('').join(' '),{cls:'t s'});
      if(T.inp){g.text(c0[1],yy,r[1],{cls:'t s'});g.text(c0[2],yy,r[2].split('').join(' '),{cls:'t s'});g.text(c0[3],yy,r[3],{cls:'t s'})}
      else g.text(c0[1],yy,r[2]?r[2].split('').join(' '):'unused',{cls:'t s'+(r[2]?'':' m')});
      for(j=0;j<nf;j++)g.text(fx+fw*j+fw/2,yy,sh?need(s.kind,r[0].charAt(j),r[2]?r[2].charAt(j):null):'?',{cls:'t s'+(sh?' b':' m')});
    }
    g.text(280,ty+32+rh*n+8,T.note,{cls:'it'});
    return g;
  };
  d.say=function(){if(s.sel<0)return 'For each flip-flop compare its bit <b>now</b> with its bit <b>next</b>. The excitation table turns that change into inputs.';
    var r=T.rows[s.sel],p=[],j;
    if(!r[2])return 'State '+r[0]+' is never used, so we do not care what happens: every input is <b>x</b>. The x’s make the K-map groups bigger.';
    for(j=0;j<nf;j++){var a=r[0].charAt(j),b=r[2].charAt(j),nm=T.ff[j];
      p.push(nm+': '+a+' → '+b+' so '+(s.kind==='JK'?'J K':s.kind)+' = <b>'+need(s.kind,a,b)+'</b>')}
    return p.join(' · ')};
  d.goals(T.inp?[
    {t:'Check all 8 rows, one at a time.',ok:function(){var c=0,k;for(k in s.shown)c++;return s.kind==='JK'&&c>=8&&s.sel>=0}},
    {t:'Switch to D flip-flops and check a row. What is D always equal to?',ok:function(){return s.kind==='D'&&s.sel>=0}},
    {t:'Switch to T flip-flops. T = 1 only where the bit changes.',ok:function(){return s.kind==='T'&&s.sel>=0}}
  ]:[
    {t:'Check the 5 counting rows, one at a time.',ok:function(){for(var i=0;i<5;i++)if(!s.shown[i])return false;return true}},
    {t:'Tap an unused state. Why is everything x?',ok:function(){return s.sel>=5}}
  ]);
};
})();

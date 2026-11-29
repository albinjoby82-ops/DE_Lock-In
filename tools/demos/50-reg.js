/* 6 Registers */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS;
function cell(g,x,y,v,o){o=o||{};var w=o.w||56,h=o.h||52;
  g.rect(x-w/2,y-h/2,w,h,{cls:'box'+(v?' cur':'')+(o.act?' tap':''),act:o.act,label:o.label});
  g.text(x,y+7,v,{cls:'t b'+(v?' c':''),size:22});if(o.name)g.text(x,y+h/2+20,o.name,{cls:'t s m'})}

/* ================================================================ register with parallel load */
DEMOS.regload=function(d){
  var s=d.state({inp:[1,0,1,0],q:[0,0,0,0],load:0,why:'',flag:{}});
  d.title('4-bit register with Load');
  d.bit('load','Load');
  d.btn('Clock edge',function(){var was=s.q.join('');
    if(s.load){s.q=s.inp.slice();s.why='Load = 1, so every flip-flop copied its input. The register now holds <b>'+s.q.join('')+'</b>.'}
    else{if(s.inp.join('')!==was)s.flag.kept=1;s.why='Load = 0, so each Q was fed back into its own D. The word <b>'+was+'</b> is kept.'}});
  d.btn('Clear',function(){s.q=[0,0,0,0];s.flag.clr=1;s.why='Clear acts <b>at once</b>, without waiting for the clock. The register holds 0000.'},'plain');
  d.hint('Tap an input bit to flip it.');
  d.acts.inp=function(k){k=+k;s.inp[k]=s.inp[k]?0:1;s.why=''};
  d.draw=function(){
    var g=d.G(560,250,'Register with parallel load'),i;
    g.text(20,52,'inputs',{a:'start',cls:'t s m'});g.text(20,150,'register',{a:'start',cls:'t s m'});
    for(i=0;i<4;i++){var x=170+100*i;
      g.val(x,46,s.inp[i],{act:'inp:'+i,label:'input bit '+(3-i),w:44,h:36});
      g.arrow([[x,66],[x,112]],s.load?true:false);
      cell(g,x,144,s.q[i],{name:'A_'+(3-i)});
      if(!s.load)g.path('M'+(x+28)+',134 C'+(x+52)+',120 '+(x+52)+',168 '+(x+30)+',154',true),g.add('<polygon points="'+(x+28)+',155 '+(x+38)+',153 '+(x+34)+',162" class="ah on"/>');
    }
    g.text(280,224,s.load?'Load = 1: the inputs go in on the next edge':'Load = 0: every bit loops back to itself (hold)',{cls:'it'});
    return g;
  };
  d.say=function(){return s.why||'The register is 4 flip-flops on one clock. <b>Load</b> decides whether a clock edge takes in new data.'};
  d.goals([
    {t:'Store 1010 in the register.',ok:function(){return s.q.join('')==='1010'}},
    {t:'Change the inputs, keep Load = 0, and clock. The stored word must not change.',ok:function(){return s.flag.kept}},
    {t:'Clear it.',ok:function(){return s.flag.clr&&s.q.join('')==='0000'}}
  ]);
};

/* ================================================================ shift register */
DEMOS.shiftreg=function(d){
  var s=d.state({q:[0,0,0,0],si:1,out:[],why:'',flag:{}});
  d.title('4-bit shift register (shift right)');
  d.bit('si','Serial in');
  d.btn('Clock edge',function(){var o=s.q[3],was=s.q.join('');s.q=[s.si].concat(s.q.slice(0,3));s.out.push(o);if(s.out.length>10)s.out.shift();
    if(was==='1011'&&s.si===0)s.flag.a=1;else if(s.flag.a===1&&was==='0101'&&s.si===0)s.flag.a=2;else if(s.flag.a!==2)s.flag.a=0;
    s.why='Every bit moved one place right. <b>'+s.si+'</b> came in on the left. <b>'+o+'</b> left on the right.'});
  d.btn('Load 1011',function(){s.q=[1,0,1,1];s.out=[];s.flag.a=0;s.why='Loaded 1011.'},'plain');
  d.draw=function(){
    var g=d.G(560,210,'Shift register'),i;
    g.text(46,52,'serial in',{cls:'t s m'});g.val(46,84,s.si,{w:44,h:36});
    for(i=0;i<4;i++){var x=150+92*i;cell(g,x,84,s.q[i]);g.arrow([[i?x-92+28:68,84],[x-30,84]],i?s.q[i-1]:s.si)}
    g.arrow([[150+92*3+28,84],[500,84]],s.q[3]);g.text(516,58,'serial',{cls:'t s m'});g.text(516,76,'out',{cls:'t s m'});g.text(516,104,s.q[3],{cls:'t b'+(s.q[3]?' c':'')});
    g.text(20,170,'bits that have left:',{a:'start',cls:'t s m'});
    for(i=0;i<s.out.length;i++)g.text(190+26*i,170,s.out[i],{cls:'t s b'+(s.out[i]?' c':'')});
    if(!s.out.length)g.text(190,170,'none yet',{a:'start',cls:'it'});
    g.text(20,196,'Each Q feeds the D of the flip-flop on its right.',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){return s.why||'Set the serial input, then clock. Watch every bit step one place to the right.'};
  d.goals([
    {t:'Fill the register with 1111.',ok:function(){return s.q.join('')==='1111'}},
    {t:'Load 1011, then clock twice with serial in = 0. What is left?',ok:function(){return s.flag.a===2&&s.q.join('')==='0010'}},
    {t:'Make it hold 0101 using only the serial input.',ok:function(){return s.q.join('')==='0101'}}
  ]);
};

/* ================================================================ serial adder */
DEMOS.serialadd=function(d){
  var s=d.state({a0:[0,1,0,1],b0:[0,1,1,0],A:[0,1,0,1],B:[0,1,1,0],c:0,n:0,sums:[],cin:[],why:'',flag:{}});
  d.title('Serial adder: one column per clock');
  function restart(){s.A=s.a0.slice();s.B=s.b0.slice();s.c=0;s.n=0;s.sums=[];s.cin=[];s.why=''}
  d.btn('Clock edge',function(){if(s.n>=4){restart();return}
    var a=s.A[3],b=s.B[3],c=s.c,sum=a^b^c,co=(a&b)|(a&c)|(b&c);
    s.cin.push(c);s.sums.push(sum);s.A=[sum].concat(s.A.slice(0,3));s.B=[0].concat(s.B.slice(0,3));s.c=co;s.n++;
    s.why='Clock '+s.n+': '+a+' + '+b+' + carry '+c+' = sum <b>'+sum+'</b>, carry <b>'+co+'</b>. The sum bit shifts into A. The carry waits in the flip-flop.'
      +(s.n===4?' <b>Done:</b> A now holds '+s.A.join('')+(co?' (and the final carry is 1)':'')+'.':'');
    if(s.n===4){s.flag.done=1;if(s.a0.join('')==='0011'&&s.b0.join('')==='0111')s.flag.second=1}});
  d.hint('Tap a bit in the sum on the right to change A or B.');
  d.acts.a=function(k){s.a0[+k]^=1;restart()};d.acts.b=function(k){s.b0[+k]^=1;restart()};
  d.draw=function(){
    var g=d.G(560,300,'Serial adder'),i,a=s.A[3],b=s.B[3],sum=a^b^s.c,co=(a&b)|(a&s.c)|(b&s.c),live=s.n<4;
    g.text(20,56,'A',{cls:'t b'});g.text(20,136,'B',{cls:'t b'});
    for(i=0;i<4;i++){cell(g,62+42*i,50,s.A[i],{w:38,h:38});cell(g,62+42*i,130,s.B[i],{w:38,h:38})}
    /* full adder */
    g.rect(280,30,84,120,{cls:'box'});g.text(322,84,'full',{cls:'t s b'});g.text(322,104,'adder',{cls:'t s b'});
    g.line([[207,50],[280,50]],a);g.line([[207,130],[240,130],[240,90],[280,90]],b);
    g.text(290,55,'x',{a:'start',cls:'t s m'});g.text(290,95,'y',{a:'start',cls:'t s m'});g.text(290,137,'z',{a:'start',cls:'t s m'});
    g.text(356,55,'S',{a:'end',cls:'t s m'});g.text(356,137,'C',{a:'end',cls:'t s m'});
    /* sum back into A */
    g.arrow([[364,50],[392,50],[392,12],[30,12],[30,34],[38,40]],live?sum:0);g.text(400,40,'sum = '+(live?sum:'–'),{a:'start',cls:'t s b'+(live&&sum?' c':'')});
    /* carry flip-flop */
    g.rect(420,150,96,58,{cls:'box'+(s.c?' cur':'')});g.text(468,174,'carry D',{cls:'t s m'});g.text(468,196,'Q = '+s.c,{cls:'t b'+(s.c?' c':'')});
    g.arrow([[364,132],[468,132],[468,150]],live?co:0);g.text(374,124,'carry out = '+(live?co:'–'),{a:'start',cls:'t s'+(live&&co?' c':'')});
    g.arrow([[420,180],[256,180],[256,132],[280,132]],s.c);
    g.text(62,172,'both registers shift right →',{a:'start',cls:'it'});
    /* the same sum on paper */
    var px=120,py=214,cw=30;
    g.text(px-14,py+6,'carry',{a:'end',cls:'t s m'});g.text(px-14,py+30,'A',{a:'end',cls:'t s'});g.text(px-14,py+54,'B',{a:'end',cls:'t s'});g.text(px-14,py+80,'sum',{a:'end',cls:'t s b'});
    g.line([[px-8,py+62],[px+4*cw,py+62]]);
    for(i=0;i<4;i++){var x=px+cw*i+cw/2,col=3-i,doing=col===s.n&&live; /* col 0 = least significant = rightmost */
      if(doing)g.rect(x-cw/2+2,py-12,cw-4,98,{cls:'hl'});
      g.text(x,py+6,col<s.cin.length?s.cin[col]:(doing?s.c:''),{cls:'t s m'});
      g.val(x,py+24,s.a0[i],{w:24,h:22,act:'a:'+i,label:'bit of A'});g.val(x,py+48,s.b0[i],{w:24,h:22,act:'b:'+i,label:'bit of B'});
      g.text(x,py+80,col<s.sums.length?s.sums[col]:'·',{cls:'t s b'+(s.sums[col]?' c':'')})}
    g.text(px+4*cw+16,py+30,'the same sum on paper:',{a:'start',cls:'it'});g.text(px+4*cw+16,py+52,'one column per clock,',{a:'start',cls:'it'});g.text(px+4*cw+16,py+74,'right-hand column first',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){return s.why||'The two right-hand bits go into <b>one</b> full adder. Press Clock edge to add one column.'};
  d.goals([
    {t:'Clock 4 times. A ends up holding A + B.',ok:function(){return s.flag.done}},
    {t:'Set A = 0011 and B = 0111, then run it. Watch the carry get passed on.',ok:function(){return s.flag.second}}
  ]);
};

/* ================================================================ universal shift register */
DEMOS.universal=function(d){
  var s=d.state({q:[0,0,0,0],par:[1,0,1,1],s1:1,s0:1,sr:0,sl:1,why:'',step:0});
  d.title('Universal shift register');
  var NAME=['no change','shift right','shift left','parallel load'];
  d.bit('s1','s_1');d.bit('s0','s_0');
  d.btn('Clock edge',function(){var m=s.s1*2+s.s0,was=s.q.join('');
    if(m===1)s.q=[s.sr].concat(s.q.slice(0,3));else if(m===2)s.q=s.q.slice(1).concat([s.sl]);else if(m===3)s.q=s.par.slice();
    var now=s.q.join('');
    if(s.step===0&&m===3&&now==='1011')s.step=1;else if(s.step===1&&m===1&&was==='1011'&&now==='0101')s.step=2;else if(s.step===2&&m===2&&was==='0101'&&now==='1011')s.step=3;
    s.why='s_1 s_0 = '+s.s1+' '+s.s0+' → <b>'+NAME[m]+'</b>. '+was+' → <b>'+now+'</b>.'});
  d.hint('Tap the parallel inputs or the two serial inputs to flip them.');
  d.acts.par=function(k){s.par[+k]^=1};d.acts.sr=function(){s.sr^=1};d.acts.sl=function(){s.sl^=1};
  d.draw=function(){
    var g=d.G(560,280,'Universal shift register'),i,m=s.s1*2+s.s0;
    g.text(280,24,'parallel inputs',{cls:'t s m'});
    for(i=0;i<4;i++){var x=160+80*i;
      g.val(x,50,s.par[i],{w:40,h:32,act:'par:'+i,label:'parallel input'});
      g.arrow([[x,68],[x,104]],m===3?true:false);
      cell(g,x,134,s.q[i],{name:'A_'+(3-i)});
      if(i){g.arrow([[x-80+30,124],[x-30,124]],m===1?true:false);g.arrow([[x-30,146],[x-80+30,146]],m===2?true:false)}
      if(m===0)g.path('M'+(x-10)+',108 C'+(x-24)+',84 '+(x+24)+',84 '+(x+10)+',106',true)}
    g.val(56,124,s.sr,{w:40,h:32,act:'sr',label:'serial input for shift right'});g.arrow([[76,124],[130,124]],m===1?true:false);g.text(56,96,'serial in →',{cls:'t s m',size:13});
    g.val(504,146,s.sl,{w:40,h:32,act:'sl',label:'serial input for shift left'});g.arrow([[484,146],[430,146]],m===2?true:false);g.text(504,184,'← serial in',{cls:'t s m',size:13});
    var tx=[76,206,336,466];
    ['0 0  no change','0 1  shift right','1 0  shift left','1 1  load'].forEach(function(t,j){if(j===m)g.rect(tx[j]-62,222,124,30,{cls:'box cur'});g.text(tx[j],243,t,{cls:'t s'+(j===m?' b':' m')})});
    g.text(280,272,'s_1 s_0 choose what every flip-flop loads on the next clock edge',{cls:'it'});
    return g;
  };
  d.say=function(){var m=s.s1*2+s.s0;return s.why||'s_1 s_0 = '+s.s1+' '+s.s0+' → the next clock edge will do: <b>'+NAME[m]+'</b>.'};
  d.goals([
    {t:'Load 1011 (s_1 s_0 = 1 1, then clock).',ok:function(){return s.step>=1}},
    {t:'Shift it right once with serial in = 0. You get 0101.',ok:function(){return s.step>=2}},
    {t:'Shift it left once with serial in = 1. You get 1011 back.',ok:function(){return s.step>=3}}
  ]);
};

/* ================================================================ ring counter and Johnson counter */
DEMOS.ringjohnson=function(d){
  var s=d.state({mode:'ring',q:[1,0,0,0],hist:['1000'],first:'1000',n:0,why:'',flag:{}});
  d.title('Ring counter and Johnson counter');
  function start(m){s.q=m==='ring'?[1,0,0,0]:[0,0,0,0];s.first=s.q.join('');s.hist=[s.first];s.n=0;s.why=''}
  d.pick('mode',[['ring','Ring (feed back E)'],['johnson',"Johnson (feed back E')"]],start);
  d.btn('Clock edge',function(){var e=s.q[3],inb=s.mode==='ring'?e:1-e;s.q=[inb].concat(s.q.slice(0,3));s.n++;
    var now=s.q.join(''),back=now===s.first;s.hist.push(now);if(s.hist.length>8)s.hist.shift();
    if(back&&s.n===(s.mode==='ring'?4:8))s.flag[s.mode]=1;if(s.mode==='johnson'&&now==='0111')s.flag.j7=1;
    s.why=(s.mode==='ring'?'E was '+e+', so '+e+' went round into A.':"E was "+e+", so its inverse <b>"+inb+'</b> went into A.')
      +(back?' <b>Back at the start after '+s.n+' clocks</b>: 4 flip-flops give '+s.n+' states.':'')});
  d.draw=function(){
    var g=d.G(560,250,'Ring and Johnson counters'),i,nm=['A','B','C','E'],J=s.mode==='johnson',fb=J?1-s.q[3]:s.q[3];
    for(i=0;i<4;i++){var x=130+100*i;cell(g,x,70,s.q[i],{name:nm[i]});if(i)g.arrow([[x-100+30,70],[x-30,70]],s.q[i-1])}
    /* feedback from E round to A */
    g.line([[458,70],[500,70],[500,142],[J?340:60,142]],s.q[3]);
    if(J){ /* inverter pointing left on the way back */
      g.add('<path d="M340,127 L310,142 L340,157 Z" class="gate"/>');g.circle(305.5,142,4.5,{cls:'gate'});
      g.line([[301,142],[60,142]],fb);g.text(322,178,"E'",{cls:'t s b'})}
    g.arrow([[60,142],[60,70],[98,70]],fb);
    g.text(20,212,'states so far:',{a:'start',cls:'t s m'});
    for(i=0;i<s.hist.length;i++){g.text(152+54*i,212,s.hist[i],{cls:'t s'+(i===s.hist.length-1?' b c':'')});if(i)g.text(125+54*i,212,'→',{cls:'t s m'})}
    g.text(20,238,J?'Johnson: k flip-flops give 2k states. It fills with 1s, then with 0s.':'Ring: one 1 goes round and round. n flip-flops give n states.',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){return s.why||(s.mode==='ring'?'A shift register joined into a circle, holding a single 1. Press Clock edge.':'Same circle, but the <b>inverse</b> of E is fed back. It starts at 0000.')};
  d.goals([
    {t:'Ring: clock until it is back at 1000. How many states?',ok:function(){return s.flag.ring}},
    {t:'Johnson: clock until it is back at 0000. How many states now?',ok:function(){return s.flag.johnson}},
    {t:'Johnson: stop on 0111. Which two bits tell it apart from the other states?',ok:function(){return s.mode==='johnson'&&s.q.join('')==='0111'}}
  ]);
};
})();

/* 5 Counters */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS,ffBox=K.ffBox;

/* ================================================================ a finished synchronous counter, running */
DEMOS.counter=function(d){
  var EQ={A:['BC','1'],B:['C','C'],C:["A'",'1']},N=['A','B','C'];
  var s=d.state({q:'000',hist:['000'],why:'',n:0,flag:{}});
  d.title('The mod-5 counter, running');
  function env(){return {A:+s.q.charAt(0),B:+s.q.charAt(1),C:+s.q.charAt(2)}}
  function act(j,k){return j&&k?'toggle':j?'set':k?'reset':'hold'}
  function jump(v){s.q=v;s.hist=[v];s.n=0;s.why='Started in <b>'+v+'</b>, a state the count never uses. Clock it and see where it goes.';s.from=v}
  d.btn('Clock edge',function(){var e=env(),nx='',p=[],was=s.q;
    N.forEach(function(n){var j=K.sop(EQ[n][0],e),k=K.sop(EQ[n][1],e),q=e[n],nq=j&&k?1-q:j?1:k?0:q;nx+=nq;p.push(n+': J K = '+j+' '+k+' → '+act(j,k))});
    s.q=nx;s.hist.push(nx);if(s.hist.length>9)s.hist.shift();s.n++;
    if(nx==='000'&&was==='100')s.flag.round=1;
    if(s.from){s.flag[s.from]=1;s.why='From '+was+' it went to <b>'+nx+'</b>'+(parseInt(nx,2)<5?', which is back in the count ✓':'')+'. '+p.join(' · ');s.from=null}
    else s.why=p.join(' · ')+' → <b>'+nx+'</b>'});
  d.brk();d.hint('Start in an unused state:');
  ['101','110','111'].forEach(function(v){d.btn(v,function(){jump(v)},'plain')});
  function cx3(){return 20+180*2+80}
  d.draw=function(){
    var g=d.G(560,270,'Three JK flip-flops wired as a mod-5 counter'),e=env(),i;
    N.forEach(function(n,i){var x=20+180*i,q=e[n],j=K.sop(EQ[n][0],e),k=K.sop(EQ[n][1],e),cx=x+80;
      g.rect(x,26,160,122,{cls:'box'+(q?' cur':'')});
      g.text(cx,56,n+' = '+q,{cls:'t b'+(q?' c':''),size:20});
      g.text(cx,90,'J_'+n+' = '+EQ[n][0]+(EQ[n][0]==='1'?'':' = '+j),{cls:'t s'+(j?' b':'')});
      g.text(cx,116,'K_'+n+' = '+EQ[n][1]+(EQ[n][1]==='1'?'':' = '+k),{cls:'t s'+(k?' b':'')});
      g.add('<path d="M'+(cx-7)+',148 L'+cx+',137 L'+(cx+7)+',148" class="w"/>');
      g.line([[cx,148],[cx,172]]);g.dot(cx,172)});
    g.line([[20,172],[cx3(),172]]);g.text(20,194,'CLK: the same clock goes to all three',{a:'start',cls:'it'});
    g.text(20,236,'states so far:',{a:'start',cls:'t s m'});
    for(i=0;i<s.hist.length;i++){var unused=parseInt(s.hist[i],2)>4,last=i===s.hist.length-1;
      g.text(150+46*i,236,s.hist[i],{cls:'t s'+(last?' b c':unused?' m':'')});if(i)g.text(127+46*i,236,'→',{cls:'t s m'})}
    g.text(20,260,'count = 000 → 001 → 010 → 011 → 100 → back to 000',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){return s.why||'Every J and K is worked out from the state <b>now</b>. Predict the next state, then press Clock edge.'};
  d.goals([
    {t:'Clock it all the way round, from 000 back to 000.',ok:function(){return s.flag.round}},
    {t:'Start in 101 and clock once. Is it back in the count?',ok:function(){return s.flag['101']}},
    {t:'Check 110 and 111 the same way.',ok:function(){return s.flag['110']&&s.flag['111']}}
  ]);
};

/* ================================================================ ripple counter with waveforms */
DEMOS.ripple=function(d){
  var MAXP=14,s=d.state({mode:'up',q:[0,0,0],n:0,why:'',t:{c:[0],q0:[0],q1:[0],q2:[0]},flag:{}});
  d.title('3-bit ripple counter');
  function val(){return s.q[2]*4+s.q[1]*2+s.q[0]}
  function push(c){var t=s.t;t.c.push(c);t.q0.push(s.q[0]);t.q1.push(s.q[1]);t.q2.push(s.q[2]);
    if(t.c.length>2*MAXP+1){t.c.splice(0,2);t.q0.splice(0,2);t.q1.splice(0,2);t.q2.splice(0,2)}}
  d.pick('mode',[['up','Clock from Q (up)'],['down',"Clock from Q' (down)"]],function(){s.why=''});
  d.btn('Clock pulse',function(){var p=[],i,up=s.mode==='up',cause='CLK fell';
    push(1);
    for(i=0;i<3;i++){var was=s.q[i];s.q[i]=1-was;
      p.push(cause+' → Q_'+i+' toggles to '+s.q[i]);
      if(i===2)break;
      /* the next stage is clocked by Q (up) or Q' (down), and needs a falling edge on it */
      var fell=up?was===1:was===0;
      if(fell)cause=up?'Q_'+i+' fell':'Q_'+i+" rose, so Q_"+i+"' fell";
      else{p.push((up?'Q_'+i+' rose':'Q_'+i+" fell, so Q_"+i+"' rose")+': no falling edge for the next stage, so it stops there');break}}
    push(0);s.n++;var v=val();
    if(up&&v===0&&s.n>=8)s.flag.wrap=1;if(!up&&v===5)s.flag.five=1;
    s.why=p.join('. ')+'. Count = <b>'+s.q[2]+s.q[1]+s.q[0]+' = '+v+'</b>'});
  d.draw=function(){
    var g=d.G(560,350,'Ripple counter and its waveforms'),i,up=s.mode==='up',t=s.t,x0=96,hw=15;
    g.text(34,104,'CLK',{cls:'t b s'});
    for(i=0;i<3;i++){var x=96+160*i,q=s.q[i];
      ffBox(g,x,40,92,84,'',{clk:98,neg:1});
      g.text(x+12,66,'T = 1',{a:'start',cls:'t s m'});g.text(x+84,66,'Q',{a:'end',cls:'t s'});g.text(x+84,104,"Q'",{a:'end',cls:'t s'});
      g.text(x+46,28,'Q_'+i+' = '+q,{cls:'t b'+(q?' c':'')});
      if(i<2){var nx=x+160-9.5;
        if(up)g.line([[x+92,60],[x+118,60],[x+118,98],[nx,98]],q);
        else g.line([[x+92,98],[nx,98]],1-q)}
    }
    g.line([[56,98],[86.5,98]]);
    g.text(548,150,'Q_2 Q_1 Q_0 = '+s.q[2]+' '+s.q[1]+' '+s.q[0]+' = '+val(),{a:'end',cls:'t b'});
    g.text(14,150,(up?'up':'down')+' counter · pulses so far: '+s.n,{a:'start',cls:'it'});
    [['CLK',t.c,'k'],['Q_0',t.q0,''],['Q_1',t.q1,''],['Q_2',t.q2,'']].forEach(function(r,j){g.wave(x0,176+42*j,hw,24,r[1],r[0],{slots:2*MAXP+1,cls:r[2]})});
    return g;
  };
  d.say=function(){return s.why||'Each flip-flop toggles on a <b>falling edge</b> of its own clock. Only the first one gets CLK. Press Clock pulse.'};
  d.goals([
    {t:'Count up: pulse until it wraps from 111 back to 000.',ok:function(){return s.flag.wrap}},
    {t:'Look at the waves. Q_0 is half the clock frequency, Q_1 a quarter, Q_2 an eighth.',ok:function(){return s.flag.wrap&&s.n>=9}},
    {t:"Switch to clock from Q'. Pulse until it shows 101. Which way is it counting?",ok:function(){return s.flag.five}}
  ]);
};

/* ================================================================ BCD ripple counter */
DEMOS.bcd=function(d){
  var s=d.state({q:{1:0,2:0,4:0,8:0},tens:0,why:'',flag:{}});
  d.title('BCD ripple counter (0 to 9)');
  function val(){return s.q[8]*8+s.q[4]*4+s.q[2]*2+s.q[1]}
  function jk(j,k,q){return j&&k?1-q:j?1:k?0:q}
  d.btn('Count pulse',function(){var q=s.q,o={1:q[1],2:q[2],4:q[4],8:q[8]},was=val(),p=[];
    q[1]=1-o[1];p.push('Q_1 toggles to '+q[1]);
    if(o[1]===1){ /* Q1 fell: it clocks Q2 and Q8, which see the values from before the edge */
      var j2=1-o[8];q[2]=jk(j2,1,o[2]);p.push("Q_1 fell → Q_2 has J = Q_8' = "+j2+', K = 1 → '+(q[2]!==o[2]?'toggles to '+q[2]:'stays 0'));
      var j8=o[2]&o[4];q[8]=jk(j8,1,o[8]);p.push('Q_8 has J = Q_2Q_4 = '+j8+', K = 1 → '+(q[8]!==o[8]?(q[8]?'sets to 1':'resets to 0'):'stays '+q[8]));
      if(o[2]===1&&q[2]===0){q[4]=1-o[4];p.push('Q_2 fell → Q_4 toggles to '+q[4])}
      if(o[8]===1&&q[8]===0){s.tens=(s.tens+1)%10;p.push('Q_8 fell → that is the carry: the tens digit goes up')}}
    var v=val();if(v===9)s.flag.nine=1;if(was===9&&v===0)s.flag.wrap=1;if(s.tens===1&&v===3)s.flag.t13=1;
    s.why='<b>'+was+' → '+v+'</b>. '+p.join('. ')+'.'});
  d.draw=function(){
    var g=d.G(560,250,'BCD ripple counter'),q=s.q,i,v=val();
    var F=[[1,'pulses','1','1'],[2,'Q_1',"Q_8'",'1'],[4,'Q_2','1','1'],[8,'Q_1','Q_2Q_4','1']];
    var jv={1:1,2:1-q[8],4:1,8:q[2]&q[4]};
    F.forEach(function(f,i){var x=14+112*i,on=q[f[0]];
      g.rect(x,60,100,118,{cls:'box'+(on?' cur':'')});
      g.text(x+50,86,'Q_'+f[0]+' = '+on,{cls:'t b'+(on?' c':'')});
      g.text(x+50,112,'clock: '+f[1],{cls:'t s m'});
      g.text(x+50,138,'J = '+f[2]+(f[2]==='1'?'':' = '+jv[f[0]]),{cls:'t s'});
      g.text(x+50,162,'K = 1',{cls:'t s'})});
    g.text(14,40,'Q_8 Q_4 Q_2 Q_1 = '+q[8]+' '+q[4]+' '+q[2]+' '+q[1],{a:'start',cls:'t b'});
    g.rect(470,28,34,44,{cls:'box soft'});g.rect(508,28,34,44,{cls:'box'});
    g.text(487,60,s.tens,{cls:'t b m',size:26});g.text(525,60,v,{cls:'t b c',size:26});
    g.text(487,22,'tens',{cls:'t s m',size:12});g.text(525,22,'units',{cls:'t s m',size:12});
    g.text(14,212,'All four are falling-edge JK flip-flops. Q_2 and Q_8 are both clocked by Q_1.',{a:'start',cls:'it'});
    g.text(14,236,'After 9 it must go to 0, not to 10: Q_8 blocks Q_2 and clears itself.',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){return s.why||'Press Count pulse. It counts 0, 1, 2 … 9 in binary, then goes back to 0.'};
  d.goals([
    {t:'Count up to 9 (1001).',ok:function(){return s.flag.nine}},
    {t:'One more pulse: 9 → 0. Read why Q_2 stays 0.',ok:function(){return s.flag.wrap}},
    {t:'Keep going to 13. The tens digit is a second decade counter.',ok:function(){return s.flag.t13}}
  ]);
};
})();

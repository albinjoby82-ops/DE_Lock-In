/* 8 Memory, programmable logic, transistors */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS;

/* address inputs + a 2-to-4 decoder; returns the y of each word line */
function decoder2(g,a1,a0,ys){
  var top=ys[0]-26,bot=ys[3]+26,sel=a1*2+a0,i;
  g.text(22,ys[1]+6,'A_1',{cls:'t b s'});g.val(58,ys[1],a1,{w:34,h:30});g.line([[75,ys[1]],[100,ys[1]]],a1);
  g.text(22,ys[2]+6,'A_0',{cls:'t b s'});g.val(58,ys[2],a0,{w:34,h:30});g.line([[75,ys[2]],[100,ys[2]]],a0);
  g.rect(100,top,78,bot-top,{cls:'box'});g.text(132,(top+bot)/2-4,'2-to-4',{cls:'t s b'});g.text(132,(top+bot)/2+14,'decoder',{cls:'t s m',size:13});
  for(i=0;i<4;i++)g.text(168,ys[i]+5,i,{cls:'t s m'});
  return sel;
}

/* ================================================================ a 4 x 3 RAM */
DEMOS.ram=function(d){
  var s=d.state({a1:0,a0:0,din:[1,0,1],mem:[[0,1,1],[1,0,0],[0,0,0],[0,1,0]],why:'',flag:{}});
  d.title('A 4 × 3 RAM: 4 words of 3 bits');
  function sel(){return s.a1*2+s.a0}
  function moved(){s.why='';if(s.flag.w3&&sel()!==3)s.flag.away=1;if(s.flag.away&&sel()===3&&s.mem[3].join('')==='101')s.flag.back=1}
  d.bit('a1','A_1',{after:moved});d.bit('a0','A_0',{after:moved});
  d.btn('Write data in → this word',function(){var k=sel();s.mem[k]=s.din.slice();if(k===3&&s.din.join('')==='101')s.flag.w3=1;
    s.why='<b>Write:</b> data in ('+s.din.join('')+') is stored in word '+k+'. The other three words are untouched.'});
  d.hint('Tap a data-in bit to flip it.');
  d.acts.din=function(k){s.din[+k]^=1};
  d.draw=function(){
    var g=d.G(560,310,'4 by 3 RAM'),ys=[84,128,172,216],cx=[290,360,430],i,j,k=decoder2(g,s.a1,s.a0,ys);
    g.text(232,34,'data in',{a:'end',cls:'t s m'});g.text(232,278,'data out',{a:'end',cls:'t s m'});
    for(j=0;j<3;j++){g.val(cx[j],28,s.din[j],{w:36,h:30,act:'din:'+j,label:'data in bit'});g.line([[cx[j],43],[cx[j],58]],undefined,{cls:'faint'});
      g.line([[cx[j],236],[cx[j],256]],s.mem[k][j]);g.val(cx[j],272,s.mem[k][j],{w:36,h:30})}
    for(i=0;i<4;i++){var on=i===k;
      g.line([[178,ys[i]],[cx[0]-26,ys[i]]],on);g.text(214,ys[i]-8,'word '+i,{cls:'t s'+(on?' c':' m'),size:13});
      if(on)g.rect(cx[0]-30,ys[i]-19,cx[2]-cx[0]+60,38,{cls:'hl'});
      for(j=0;j<3;j++){g.rect(cx[j]-22,ys[i]-15,44,30,{cls:'box'+(on?' cur':'')});g.text(cx[j],ys[i]+6,s.mem[i][j],{cls:'t b'+(s.mem[i][j]?' c':'')})}}
    g.text(478,ys[1]+4,'k address lines',{a:'start',cls:'it',size:13});g.text(478,ys[1]+22,'pick one of',{a:'start',cls:'it',size:13});g.text(478,ys[1]+40,'2^k words',{a:'start',cls:'it',size:13});
    return g;
  };
  d.say=function(){var k=sel();return s.why||'Address '+s.a1+' '+s.a0+' → the decoder turns on <b>word line '+k+'</b>. <b>Read:</b> that word appears on data out: <b>'+s.mem[k].join('')+'</b>.'};
  d.goals([
    {t:'Write 101 into word 3 (address 1 1).',ok:function(){return s.flag.w3}},
    {t:'Go to another address, then come back to word 3. Is 101 still there?',ok:function(){return s.flag.back}},
    {t:'Write 110 into word 0.',ok:function(){return s.mem[0].join('')==='110'}}
  ]);
};

/* ================================================================ ROM = decoder + OR gates + links */
DEMOS.rom=function(d){
  var s=d.state({a1:0,a0:0,link:[[0,1,1],[1,0,0],[1,0,1],[0,1,0]],seen:{0:1}});
  d.title('A 4 × 3 ROM: decoder + links + OR gates');
  function sel(){return s.a1*2+s.a0}
  function mark(){s.seen[sel()]=1}
  d.bit('a1','A_1',{after:mark});d.bit('a0','A_0',{after:mark});d.hint('Tap a crossing to make or break that link (programming the ROM).');
  d.acts.link=function(i,j){s.link[+i][+j]^=1};
  d.draw=function(){
    var g=d.G(560,330,'ROM as decoder, links and OR gates'),ys=[70,112,154,196],cx=[290,360,430],i,j,k=decoder2(g,s.a1,s.a0,ys);
    for(j=0;j<3;j++){var o=s.link[k][j];
      g.line([[cx[j],50],[cx[j],236]],o);g.rect(cx[j]-20,236,40,24,{cls:'box'+(o?' cur':'')});g.text(cx[j],254,'OR',{cls:'t s',size:13});
      g.line([[cx[j],260],[cx[j],276]],o);g.val(cx[j],292,o,{w:58,h:30,txt:'F_'+(2-j)+' = '+o})}
    for(i=0;i<4;i++){var on=i===k;g.line([[178,ys[i]],[cx[2]+34,ys[i]]],on);g.text(214,ys[i]-8,'word '+i,{cls:'t s'+(on?' c':' m'),size:13});
      for(j=0;j<3;j++)g.circle(cx[j],ys[i],9,{cls:(s.link[i][j]?'box fillc':'box dashb')+' tap',act:'link:'+i+':'+j,label:'link word '+i+' to output '+(2-j)})}
    g.text(478,ys[1]+26,'filled = linked',{a:'start',cls:'it',size:13});g.text(478,ys[1]+44,'= a stored 1',{a:'start',cls:'it',size:13});
    g.text(20,322,'stored words: '+s.link.map(function(w,i){return K.bits(i,2)+' → '+w.join('')}).join('   ·   '),{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){var k=sel(),w=s.link[k],on=[];w.forEach(function(v,j){if(v)on.push('F_'+(2-j))});
    return 'Address '+s.a1+' '+s.a0+' → word line '+k+' is on. It is linked to '+(on.length?on.join(' and '):'nothing')+', so the output is <b>'+w.join('')+'</b>.'};
  d.goals([
    {t:'Read all four addresses. A ROM is a stored truth table.',ok:function(){return s.seen[0]&&s.seen[1]&&s.seen[2]&&s.seen[3]}},
    {t:'Program it so that F_0 = A_1 XOR A_0.',ok:function(){return s.link.map(function(w){return w[2]}).join('')==='0110'}},
    {t:'Program F_2 = A_1 AND A_0.',ok:function(){return s.link.map(function(w){return w[0]}).join('')==='0001'}}
  ]);
};

/* ================================================================ PROM / PAL / PLA: which array can you program? */
DEMOS.pla=function(d){
  function blank(n,m){var a=[],i,j;for(i=0;i<n;i++){a.push([]);for(j=0;j<m;j++)a[i].push(0)}return a}
  var MINT=[[0,1,0,1],[0,1,1,0],[1,0,0,1],[1,0,1,0]]; /* columns A, A', B, B' : A'B', A'B, AB', AB */
  var s=d.state({dev:'PROM',a:0,b:0,
    and:{PROM:MINT,PAL:blank(4,4),PLA:blank(4,4)},
    or:{PROM:blank(4,2),PAL:[[1,0],[1,0],[0,1],[0,1]],PLA:blank(4,2)}});
  d.title('PROM, PAL, PLA: an AND array feeding an OR array');
  d.pick('dev',[['PROM','PROM'],['PAL','PAL'],['PLA','PLA']]);
  d.bit('a','A');d.bit('b','B');
  var LIT=['A',"A'",'B',"B'"];
  function canAnd(){return s.dev!=='PROM'}function canOr(){return s.dev!=='PAL'}
  d.acts.and=function(k,i){if(canAnd())s.and[s.dev][+k][+i]^=1};
  d.acts.or=function(k,j){if(canOr())s.or[s.dev][+k][+j]^=1};
  function prod(k,a,b){var r=s.and[s.dev][k],v=[a,1-a,b,1-b],any=false,i;for(i=0;i<4;i++)if(r[i]){any=true;if(!v[i])return 0}return any?1:0}
  function term(k){var r=s.and[s.dev][k],t='',i;for(i=0;i<4;i++)if(r[i])t+=LIT[i];return t}
  function out(j,a,b){for(var k=0;k<4;k++)if(s.or[s.dev][k][j]&&prod(k,a,b))return 1;return 0}
  function truth(j){return ''+out(j,0,0)+out(j,0,1)+out(j,1,0)+out(j,1,1)}
  function expr(j){var t=[],k;for(k=0;k<4;k++)if(s.or[s.dev][k][j]&&term(k))t.push(term(k));return t.length?t.join(' + '):'0'}
  d.draw=function(){
    var g=d.G(560,348,'AND array and OR array'),ix=[66,120,184,238],py=[98,142,186,230],ox=[428,500],v=[s.a,1-s.a,s.b,1-s.b],k,i,j;
    g.text(152,20,'AND array'+(canAnd()?': yours to program':': fixed'),{cls:'t s b'+(canAnd()?' c':' m')});
    g.text(464,20,'OR array'+(canOr()?': yours':': fixed'),{cls:'t s b'+(canOr()?' c':' m')});
    for(i=0;i<4;i++){g.text(ix[i],46,LIT[i],{cls:'t s b'});g.text(ix[i],64,v[i],{cls:'t s'+(v[i]?' c b':' m')});g.line([[ix[i],72],[ix[i],252]],v[i])}
    for(j=0;j<2;j++){var o=out(j,s.a,s.b);g.line([[ox[j],76],[ox[j],262]],o);g.rect(ox[j]-20,262,40,24,{cls:'box'+(o?' cur':'')});g.text(ox[j],280,'OR',{cls:'t s',size:13});
      g.line([[ox[j],286],[ox[j],298]],o);g.val(ox[j],314,o,{w:60,h:30,txt:'F_'+(j+1)+' = '+o})}
    for(k=0;k<4;k++){var p=prod(k,s.a,s.b),t=term(k);
      g.line([[44,py[k]],[276,py[k]]],p);var ag=g.gate('AND',276,py[k]-15,1,30,{w:40,on:p});g.line([ag.out,[ox[1]+26,py[k]]],p);
      g.text(366,py[k]-8,t||'not used',{cls:'t s'+(t?(p?' c b':''):' m'),size:13});
      for(i=0;i<4;i++){var c=s.and[s.dev][k][i];
        if(canAnd())g.circle(ix[i],py[k],8,{cls:(c?'box fillc':'box dashb')+' tap',act:'and:'+k+':'+i,label:'link '+LIT[i]+' to product line '+k});
        else if(c)g.dot(ix[i],py[k])}
      for(j=0;j<2;j++){var c2=s.or[s.dev][k][j];
        if(canOr())g.circle(ox[j],py[k],8,{cls:(c2?'box fillc':'box dashb')+' tap',act:'or:'+k+':'+j,label:'link product line '+k+' to output '+(j+1)});
        else if(c2)g.dot(ox[j],py[k])}}
    g.text(20,326,'circle = a link you can tap',{a:'start',cls:'it'});g.text(20,344,'small dot = a fixed link',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){var w={PROM:'the AND array is <b>fixed</b> (every minterm is already made). You program the <b>OR</b> array.',PAL:'you program the <b>AND</b> array. The OR array is fixed: two product lines per output.',PLA:'you program <b>both</b> arrays.'}[s.dev];
    return '<b>'+s.dev+':</b> '+w+'<br>F_1 = '+expr(0)+' · F_2 = '+expr(1)};
  d.goals([
    {t:'PROM: tap OR links to make F_1 = A XOR B.',ok:function(){return s.dev==='PROM'&&truth(0)==='0110'}},
    {t:'PAL: now only the AND array can be tapped. Make F_2 = A.',ok:function(){return s.dev==='PAL'&&truth(1)==='0011'}},
    {t:'PLA: make F_1 = AB using one product line.',ok:function(){return s.dev==='PLA'&&truth(0)==='0001'}}
  ]);
};

/* ================================================================ CMOS NOT / NAND / NOR */
/* one MOS transistor, drawn vertically. type 'n' or 'p'. v = gate value. Returns its top and bottom terminals */
function mos(g,x,y,type,v,label){
  var on=type==='n'?v===1:v===0,c=on?true:false;
  g.line([[x,y-24],[x,y-13],[x-8,y-13]],c);g.line([[x-8,y+13],[x,y+13],[x,y+24]],c);
  g.line([[x-8,y-13],[x-8,y+13]],c,on?{}:{dash:1});
  g.line([[x-15,y-11],[x-15,y+11]]);
  if(type==='p'){g.circle(x-20,y,4.5,{cls:'box'});g.line([[x-24.5,y],[x-44,y]],v)}else g.line([[x-15,y],[x-44,y]],v);
  g.text(x-50,y+6,label+' = '+v,{a:'end',cls:'t s'+(v?' c':'')});
  g.text(x+10,y+5,on?'ON':'off',{a:'start',cls:'t s'+(on?' c b':' m'),size:13});
  return {top:[x,y-24],bot:[x,y+24],on:on};
}
DEMOS.cmos=function(d){
  var s=d.state({kind:'NOT',a:0,b:0,seen:{}});
  d.title('CMOS gates: which transistors are on?');
  d.pick('kind',[['NOT','NOT'],['NAND','NAND'],['NOR','NOR']]);
  d.bit('a','A');var bB=d.bit('b','B');
  function Y(){return s.kind==='NOT'?1-s.a:s.kind==='NAND'?1-(s.a&s.b):1-(s.a|s.b)}
  d.draw=function(){
    bB.style.display=s.kind==='NOT'?'none':'';
    var g=d.G(560,340,'CMOS '+s.kind+' gate'),y=Y(),up=y===1,dn=y===0,X=290,p,n,pa,pb,na,nb;
    if(s.kind==='NOT')s.seen[s.a]=1;
    g.line([[190,30],[390,30]],up);g.text(400,36,'V_{DD} (logic 1)',{a:'start',cls:'t s m'});
    g.line([[190,306],[390,306]],dn);g.text(400,312,'ground (logic 0)',{a:'start',cls:'t s m'});
    g.text(30,84,'PMOS: on when',{cls:'t s m',size:13,a:'start'});g.text(30,102,'its gate is 0',{cls:'t s m',size:13,a:'start'});g.text(30,240,'NMOS: on when',{cls:'t s m',size:13,a:'start'});g.text(30,258,'its gate is 1',{cls:'t s m',size:13,a:'start'});
    if(s.kind==='NOT'){
      p=mos(g,X,100,'p',s.a,'A');n=mos(g,X,236,'n',s.a,'A');
      g.line([[X,30],p.top],p.on);g.line([p.bot,[X,168]],p.on);g.line([[X,168],n.top],n.on);g.line([n.bot,[X,306]],n.on);
    }else if(s.kind==='NAND'){
      pa=mos(g,230,92,'p',s.a,'A');pb=mos(g,370,92,'p',s.b,'B');na=mos(g,X,204,'n',s.a,'A');nb=mos(g,X,262,'n',s.b,'B');
      g.line([[230,30],pa.top],pa.on);g.line([[370,30],pb.top],pb.on);
      g.line([pa.bot,[230,136],[X,136]],pa.on);g.line([pb.bot,[370,136],[X,136]],pb.on);g.line([[X,136],[X,168]],up);
      g.line([[X,168],na.top],dn);g.line([na.bot,nb.top],dn);g.line([nb.bot,[X,306]],dn);
    }else{
      pa=mos(g,X,74,'p',s.a,'A');pb=mos(g,X,130,'p',s.b,'B');na=mos(g,230,244,'n',s.a,'A');nb=mos(g,370,244,'n',s.b,'B');
      g.line([[X,30],pa.top],up);g.line([pa.bot,pb.top],up);g.line([pb.bot,[X,168]],up);
      g.line([[X,168],[X,200]],dn);g.line([[X,200],[230,200],na.top],na.on);g.line([[X,200],[370,200],nb.top],nb.on);
      g.line([na.bot,[230,288],[X,288]],na.on);g.line([nb.bot,[370,288],[X,288]],nb.on);g.line([[X,288],[X,306]],dn);
    }
    g.dot(X,168,y);g.line([[X,168],[452,168]],y);g.val(486,168,y,{w:64,h:36,txt:'Y = '+y});
    return g;
  };
  d.say=function(){var y=Y(),ins=s.kind==='NOT'?'A = '+s.a:'A = '+s.a+', B = '+s.b;
    var how={NOT:'',NAND:' NMOS are in <b>series</b> (both must be on). PMOS are in <b>parallel</b> (one is enough).',NOR:' PMOS are in <b>series</b> (both must be on). NMOS are in <b>parallel</b> (one is enough).'}[s.kind];
    return ins+'. NMOS turns on with a 1, PMOS turns on with a 0.'+how+' Path to '+(y?'V_{DD}: yes':'ground: yes')+', so <b>Y = '+y+'</b>.'};
  d.goals([
    {t:'NOT: flip A both ways. Exactly one transistor is on each time.',ok:function(){return s.seen[0]&&s.seen[1]}},
    {t:'NAND: find the only input that gives Y = 0.',ok:function(){return s.kind==='NAND'&&s.a===1&&s.b===1}},
    {t:'NOR: find the only input that gives Y = 1.',ok:function(){return s.kind==='NOR'&&s.a===0&&s.b===0}}
  ]);
};
/* ================================================================ XOR from two transmission gates: A chooses B or B' */
DEMOS.tgxor=function(d){
  var s=d.state({a:0,b:0,seen:{}});
  d.title('XOR from two transmission gates');
  function mark(){s.seen[''+s.a+s.b]=1}
  d.bit('a','A',{after:mark});d.bit('b','B',{after:mark});
  d.hint('A picks the gate. B is what gets passed.');
  d.draw=function(){
    mark();
    var g=d.G(560,300,'XOR from two transmission gates'),c1=s.a===0,c2=s.a===1,nb=1-s.b,y=s.a^s.b,X=250,W=110,H=62,y1=60,y2=190;
    function tg(yy,name,closed,inLab,inVal,pass){
      g.rect(X,yy,W,H,{cls:'box'+(closed?' cur':'')});
      g.text(X+W/2,yy+26,name,{cls:'t b'});
      g.text(X+W/2,yy+46,closed?'CLOSED':'open',{cls:'t s'+(closed?' c b':' m'),size:13});
      g.line([[150,yy+H/2],[X,yy+H/2]],inVal);
      g.text(142,yy+H/2+6,inLab+' = '+inVal,{a:'end',cls:'t s'+(inVal?' c':'')});
      g.line([[X+W,yy+H/2],[430,yy+H/2]],closed?inVal:null,closed?{}:{dash:1});
      g.text(X+W+8,yy+H/2-8,closed?'passes '+pass:'blocked',{a:'start',cls:'it',size:13});
    }
    tg(y1,'TG1',c1,'B',s.b,'B');
    tg(y2,'TG2',c2,"B'",nb,"B'");
    g.text(X+W/2,y1-10,'closed when A = 0',{cls:'t s m',size:13});
    g.text(X+W/2,y2+H+18,'closed when A = 1',{cls:'t s m',size:13});
    g.line([[430,y1+H/2],[430,y2+H/2]],y);g.dot(430,156,y);g.line([[430,156],[470,156]],y);
    g.val(506,156,y,{w:64,h:36,txt:'Y = '+y});
    return g;
  };
  d.say=function(){var y=s.a^s.b;
    return 'A = '+s.a+' → '+(s.a?"TG2 is closed, so Y = B' = ":'TG1 is closed, so Y = B = ')+'<b>'+y+'</b>. The other gate is open, so the two outputs never fight.'};
  d.goals([
    {t:'Try all four input pairs. Only one gate is ever closed.',ok:function(){return s.seen['00']&&s.seen['01']&&s.seen['10']&&s.seen['11']}},
    {t:'Set A = 1. Y is now the opposite of B.',ok:function(){return s.a===1}},
    {t:'Find an input with Y = 1. The inputs are different: that is XOR.',ok:function(){return (s.a^s.b)===1}}
  ]);
};

/* ================================================================ static against dynamic: the latch stays, the capacitor drains */
DEMOS.dram=function(d){
  var s=d.state({bit:1,q:4,t:0,lost:0,kept:0,ref:0});
  d.title('Static stays. Dynamic drains.');
  d.btn('Time passes',function(){s.t++;if(s.bit===1&&s.q>0){s.q--;if(s.q===0)s.lost=1;else if(s.ref)s.kept++}});
  d.btn('Refresh',function(){if(s.bit===1&&s.q>0){s.q=4;s.ref=1}},'');
  d.btn('Write a 1 again',function(){s.bit=1;s.q=4;s.t=0;s.ref=0;s.kept=0},'');
  d.hint('Nothing moves until you press a button.');
  d.draw=function(){
    var g=d.G(560,250,'A static cell and a dynamic cell'),i,ok=s.q>0;
    g.text(140,26,'Static cell (SRAM)',{cls:'t b'});
    g.rect(80,56,120,84,{cls:'box cur'});g.text(140,88,'latch',{cls:'t b'});g.text(140,108,'6 transistors',{cls:'t s m',size:13});
    g.val(140,170,1,{w:92,h:34,txt:'holds 1'});
    g.text(140,214,'no refresh needed',{cls:'it',size:13});
    g.text(410,26,'Dynamic cell (DRAM)',{cls:'t b'});
    for(i=0;i<4;i++)g.rect(370,116-i*22,80,20,{cls:'box'+(i<s.q?' fillc':' dashb')});
    g.text(410,160,'charge on the capacitor',{cls:'t s m',size:13});
    g.text(464,90,s.q*25+'%',{a:'start',cls:'t b'+(ok?' c':'')});
    g.val(410,190,ok?1:0,{w:150,h:34,txt:ok?'reads 1':'reads 0: data lost'});
    g.text(410,232,'1 transistor + 1 capacitor',{cls:'it',size:13});
    g.line([[280,40],[280,236]],null,{dash:1});
    return g;
  };
  d.say=function(){
    if(s.q===0)return 'The charge has <b>leaked away</b>. The DRAM cell now reads 0, but the latch still holds its 1. That is why DRAM must be <b>refreshed</b>.';
    if(s.q===4)return 'Both cells hold a 1. Press <b>Time passes</b> and watch the capacitor.';
    return 'The latch still holds 1. The capacitor is down to <b>'+s.q*25+'%</b>. Press <b>Refresh</b> before it is gone.'};
  d.goals([
    {t:'Let time pass until the DRAM bit is lost.',ok:function(){return s.lost}},
    {t:'Write a 1 again, then keep it alive: refresh, and let time pass 3 more times.',ok:function(){return s.kept>=3&&s.q>0}}
  ]);
};
})();

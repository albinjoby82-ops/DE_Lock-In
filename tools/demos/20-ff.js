/* 3 Latches and flip-flops */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS;

/* a flip-flop box with named pins. pins: {l:[[name,y,value]], r:[...]}; clk: y of the clock pin, neg: bubble */
function ffBox(g,x,y,w,h,title,o){o=o||{};
  g.rect(x,y,w,h,{cls:'box'+(o.cur?' cur':'')});
  if(title)g.text(x+w/2,y+h/2+6,title,{cls:'t s m'});
  if(o.clk!=null){var cy=o.clk;g.add('<path d="M'+x+','+(cy-7)+' L'+(x+11)+','+cy+' L'+x+','+(cy+7)+'" class="w"/>');
    if(o.neg)g.circle(x-5,cy,4.5,{cls:'box'})}
}
K.ffBox=ffBox;

/* ================================================================ SR latch from two NOR gates */
DEMOS.srlatch=function(d){
  var s=d.state({s:0,r:0,q:0,qn:1,log:[['00',0]]});
  d.title('The SR latch (two NOR gates)');
  function settle(){for(var i=0;i<6;i++){s.q=(s.r||s.qn)?0:1;s.qn=(s.s||s.q)?0:1}s.log.push([''+s.s+s.r,s.q,s.qn]);if(s.log.length>9)s.log.shift()}
  d.bit('s','S',{after:settle});d.bit('r','R',{after:settle});
  d.draw=function(){
    var g=d.G(560,300,'SR latch built from two NOR gates'),i;
    var g1=g.gate('NOR',262,36,2,56,{on:s.q}),g2=g.gate('NOR',262,160,2,56,{on:s.qn});
    g.text(40,g1.ins[0][1]+6,'R',{cls:'t b'});g.val(82,g1.ins[0][1],s.r);g.line([[101,g1.ins[0][1]],g1.ins[0]],s.r);
    g.text(40,g2.ins[1][1]+6,'S',{cls:'t b'});g.val(82,g2.ins[1][1],s.s);g.line([[101,g2.ins[1][1]],g2.ins[1]],s.s);
    var qy=g1.out[1],ny=g2.out[1];
    g.line([g1.out,[452,qy]],s.q);g.val(488,qy,s.q,{w:72,h:36,txt:'Q = '+s.q});
    g.line([g2.out,[452,ny]],s.qn);g.val(488,ny,s.qn,{w:72,h:36,txt:"Q' = "+s.qn});
    /* cross-coupling: Q feeds the bottom gate, Q' feeds the top gate */
    g.line([[404,qy],[404,qy+34],[226,ny-46],[226,g2.ins[0][1]],g2.ins[0]],s.q);g.dot(404,qy,s.q);
    g.line([[380,ny],[380,ny-34],[226,qy+46],[226,g1.ins[1][1]],g1.ins[1]],s.qn);g.dot(380,ny,s.qn);
    g.line([[20,236],[540,236]],undefined,{cls:'faint'});
    g.text(66,262,'S R',{cls:'t s m',a:'end'});g.text(66,288,'Q',{cls:'t s m',a:'end'});
    for(i=0;i<s.log.length;i++){var x=100+50*i,last=i===s.log.length-1;
      if(last)g.rect(x-22,244,44,52,{cls:'hl'});
      g.text(x,262,s.log[i][0].split('').join(' '),{cls:'t s'+(last?' b':'')});g.text(x,288,s.log[i][1],{cls:'t s b'+(s.log[i][1]?' c':'')});
      if(i)g.text(x-25,275,'→',{cls:'t s m'})}
    return g;
  };
  d.say=function(){
    if(s.s&&s.r)return "S R = 1 1 → <b>not allowed</b>. Q and Q' are both 0, but they must be opposites.";
    if(s.s)return 'S = 1 → <b>set</b>. Q is forced to <b>1</b>.';
    if(s.r)return 'R = 1 → <b>reset</b>. Q is forced to <b>0</b>.';
    return 'S R = 0 0 → <b>hold</b>. Nothing is pushing, so Q stays <b>'+s.q+'</b>. That is the memory.'};
  d.goals([
    {t:'Set the latch: make Q = 1.',ok:function(){return s.q===1&&s.qn===0}},
    {t:'Put S back to 0. Q stays 1. It remembers.',ok:function(){return s._g[0]&&!s.s&&!s.r&&s.q===1}},
    {t:'Reset it, then let go of R. Q stays 0.',ok:function(){return s._g[1]&&!s.s&&!s.r&&s.q===0}},
    {t:'Find the input that is not allowed.',ok:function(){return s.s&&s.r}}
  ]);
};

/* ================================================================ D latch against D flip-flop, with waveforms */
DEMOS.dlatchff=function(d){
  var N=16,s=d.state({d:0,c:0,l:0,f:0,why:'',t:{c:[0],d:[0],l:[0],f:[0]},g1:0,g3:0});
  d.title('D latch against D flip-flop');
  function rec(){var t=s.t;t.c.push(s.c);t.d.push(s.d);t.l.push(s.l);t.f.push(s.f);if(t.c.length>N){t.c.shift();t.d.shift();t.l.shift();t.f.shift()}
    if(s.l===1&&s.f===0)s.g1=1}
  d.bit('d','D',{after:function(){
    if(s.c){s.l=s.d;s.why='CLK = 1, so the latch is <b>open</b>: its Q follows D at once. The flip-flop waits for the falling edge.'}
    else{s.g3=1;s.why='CLK = 0: the latch is shut and the flip-flop is waiting. <b>Neither Q moves.</b>'}
    rec()}});
  d.bit('c','CLK',{after:function(was){
    if(s.c){s.l=s.d;s.why='CLK went up. The latch <b>opens</b> and copies D = '+s.d+'. The flip-flop ignores a rising edge.'}
    else{s.f=s.d;s.why='<b>Falling edge.</b> The flip-flop copies D = '+s.d+' now. The latch shuts and holds '+s.l+'.'}
    rec()}});
  d.draw=function(){
    var g=d.G(560,330,'D latch and D flip-flop with waveforms'),t=s.t,i,x0=128,sw=26,n=t.c.length;
    g.text(24,52,'D',{cls:'t b'});g.val(62,46,s.d);g.text(22,98,'CLK',{cls:'t b s'});g.val(62,92,s.c);
    ffBox(g,150,24,116,90,'');g.text(214,62,'D latch',{cls:'t b s'});g.text(214,84,s.c?'open':'shut',{cls:'t s'+(s.c?' c':' m')});
    ffBox(g,376,24,116,90,'',{clk:92,neg:1});g.text(440,62,'D flip-flop',{cls:'t b s'});g.text(440,84,'edge ↓',{cls:'t s m'});
    g.line([[81,46],[150,46]],s.d);g.line([[81,92],[150,92]],s.c);
    g.line([[110,46],[110,12],[340,12],[340,46],[376,46]],s.d);g.dot(110,46,s.d);
    g.line([[124,92],[124,128],[354,128],[354,92],[366.5,92]],s.c);g.dot(124,92,s.c);
    g.text(161,51,'D',{cls:'t s m'});g.text(161,97,'C',{cls:'t s m'});g.text(387,51,'D',{cls:'t s m'});
    g.line([[266,69],[274,69]],s.l);g.val(302,69,s.l,{w:56,h:34,txt:'Q = '+s.l});
    g.line([[492,69],[498,69]],s.f);g.val(526,69,s.f,{w:56,h:34,txt:'Q = '+s.f});
    var rows=[['CLK',t.c,158,'k'],['D',t.d,200,'k'],['Q latch',t.l,246,''],['Q flip-flop',t.f,288,'']];
    for(i=0;i<n;i++)if(t.c[i])g.rect(x0+i*sw,150,sw,166,{cls:'hl'});
    for(i=1;i<n;i++)if(t.c[i-1]&&!t.c[i]){g.line([[x0+i*sw,150],[x0+i*sw,316]],undefined,{cls:'faint'});g.text(x0+i*sw,147,'↓',{cls:'t s c'})}
    rows.forEach(function(r){g.wave(x0,r[2],sw,22,r[1],r[0],{slots:N,cls:r[3]})});
    return g;
  };
  d.say=function(){return s.why||'Flip D and CLK. Shaded = CLK is 1 (latch open). ↓ = falling edge (flip-flop samples).'};
  d.goals([
    {t:'Make the latch Q = 1 while the flip-flop Q is still 0.',ok:function(){return s.g1===1}},
    {t:'Now make the flip-flop Q = 1 too.',ok:function(){return s._g[0]&&s.l===1&&s.f===1}},
    {t:'Change D while CLK = 0. Does either Q move?',ok:function(){return s.g3===1}}
  ]);
};

/* ================================================================ D, JK, T flip-flops: set inputs, clock, watch Q */
DEMOS.ffplay=function(d){
  var s=d.state({type:'JK',d:0,j:0,k:0,t:0,q:0,hist:[0],why:'',g:{}});
  d.title('D, JK and T flip-flops');
  d.pick('type',[['D','D'],['JK','JK'],['T','T']],function(){s.why=''});
  var bD=d.bit('d','D',{after:wait}),bJ=d.bit('j','J',{after:wait}),bK=d.bit('k','K',{after:wait}),bT=d.bit('t','T',{after:wait});
  function wait(){s.why='Inputs changed. <b>Q waits</b> for the clock edge.'}
  var TAB={D:[['0','0','copy D'],['1','1','copy D']],JK:[['0 0','Q','hold'],['0 1','0','reset'],['1 0','1','set'],['1 1',"Q'",'toggle']],T:[['0','Q','hold'],['1',"Q'",'toggle']]};
  function row(){return s.type==='D'?s.d:s.type==='T'?s.t:s.j*2+s.k}
  d.btn('Clock edge',function(){var was=s.q,r=row(),nm=TAB[s.type][r][2];
    if(s.type==='D')s.q=s.d;else if(s.type==='T')s.q=s.t?1-s.q:s.q;else s.q=s.j&&s.k?1-s.q:s.j?1:s.k?0:s.q;
    s.hist.push(s.q);if(s.hist.length>12)s.hist.shift();
    s.why=(s.type==='D'?'D = '+s.d:s.type==='T'?'T = '+s.t:'J K = '+s.j+' '+s.k)+' → <b>'+nm+'</b>. Q went '+was+' → <b>'+s.q+'</b>.';
    if(s.type==='JK'&&r===2)s.g.set=1;if(s.type==='JK'&&r===3)s.g.tog=1;if(s.type==='T'&&r===0)s.g.hold=1;if(s.type==='D'&&s.d===0)s.g.d0=1});
  d.draw=function(){
    bD.style.display=s.type==='D'?'':'none';bT.style.display=s.type==='T'?'':'none';bJ.style.display=bK.style.display=s.type==='JK'?'':'none';
    var g=d.G(560,250,s.type+' flip-flop and its characteristic table'),i,tab=TAB[s.type],r=row();
    ffBox(g,120,30,110,140,'',{clk:100});
    g.text(175,106,s.type,{cls:'t b'});g.text(92,106,'CLK',{cls:'t s m',a:'end'});g.line([[96,100],[120,100]]);
    var ins=s.type==='JK'?[['J',58,s.j],['K',142,s.k]]:s.type==='D'?[['D',58,s.d]]:[['T',58,s.t]];
    ins.forEach(function(p){g.val(60,p[1],p[2]);g.line([[79,p[1]],[120,p[1]]],p[2]);g.text(132,p[1]+6,p[0],{cls:'t s'})});
    g.text(218,64,'Q',{cls:'t s',a:'end'});g.line([[230,58],[250,58]],s.q);g.val(280,58,s.q,{w:60,h:34,txt:'Q = '+s.q});
    g.text(218,148,"Q'",{cls:'t s',a:'end'});g.line([[230,142],[250,142]],1-s.q);g.val(280,142,1-s.q,{w:60,h:34,txt:"Q' = "+(1-s.q)});
    var tx=350,ty=44;
    g.text(tx+24,ty,s.type==='JK'?'J K':s.type,{cls:'t b'});g.text(tx+90,ty,'Q^+',{cls:'t b'});g.line([[tx-6,ty+9],[tx+200,ty+9]]);
    for(i=0;i<tab.length;i++){var yy=ty+34+30*i;
      if(i===r)g.rect(tx-6,yy-21,206,30,{cls:'box cur'});
      g.text(tx+24,yy,tab[i][0]);g.text(tx+90,yy,tab[i][1],{cls:'t b'});g.text(tx+152,yy,tab[i][2],{cls:'t s'+(i===r?' c':' m')})}
    g.text(20,222,'Q after each edge:',{cls:'t s m',a:'start'});
    for(i=0;i<s.hist.length;i++){g.text(178+30*i,222,s.hist[i],{cls:'t b'+(s.hist[i]?' c':'')});if(i)g.text(163+30*i,222,'→',{cls:'t s m'})}
    return g;
  };
  d.say=function(){return s.why||'Set the inputs, then press <b>Clock edge</b>. Q only changes at the edge.'};
  d.goals([
    {t:'JK: set Q with J K = 1 0, then clock.',ok:function(){return s.g.set}},
    {t:'JK: make Q toggle with J K = 1 1.',ok:function(){return s.g.tog}},
    {t:'T: clock it with T = 0. Q holds.',ok:function(){return s.g.hold}},
    {t:'D: make Q = 0.',ok:function(){return s.g.d0}}
  ]);
};

/* ================================================================ excitation table: the same facts backwards */
DEMOS.excite=function(d){
  var s=d.state({q:0,w:1,j:0,k:0,xf:0});
  d.title('Excitation table: which inputs give the change you want?');
  d.bit('q','Q now');d.bit('w','Q wanted');d.brk();d.hint('Test it on a JK flip-flop:');
  d.bit('j','J',{after:function(){if(s.q===1&&nextq()===s.w)s.xf=1}});
  d.bit('k','K',{after:function(){if(s.q===0&&nextq()===s.w)s.xf=1}});
  var ROWS=[['0 → 0','0 x','0','0'],['0 → 1','1 x','1','1'],['1 → 0','x 1','0','1'],['1 → 1','x 0','1','0']];
  function nextq(){return s.j&&s.k?1-s.q:s.j?1:s.k?0:s.q}
  d.draw=function(){
    var g=d.G(560,236,'Excitation table with the wanted change highlighted'),i,r=s.q*2+s.w,tx=26,ty=44,nq=nextq(),ok=nq===s.w;
    ['Q → Q^+','J K','D','T'].forEach(function(h,j){g.text(tx+[50,150,222,274][j],ty,h,{cls:'t b'})});
    g.line([[tx,ty+9],[tx+300,ty+9]]);
    for(i=0;i<4;i++){var yy=ty+36+32*i;
      if(i===r)g.rect(tx,yy-22,300,32,{cls:'box cur'});
      ROWS[i].forEach(function(c,j){g.text(tx+[50,150,222,274][j],yy,c,{cls:'t'+(i===r?' b':'')})})}
    ffBox(g,410,50,96,120,'',{clk:110});g.text(458,116,'JK',{cls:'t b'});g.text(458,138,'Q = '+s.q,{cls:'t s'});
    g.val(366,74,s.j,{w:34,h:30});g.line([[383,74],[410,74]],s.j);g.text(421,80,'J',{cls:'t s'});
    g.val(366,146,s.k,{w:34,h:30});g.line([[383,146],[410,146]],s.k);g.text(421,152,'K',{cls:'t s'});
    g.text(458,198,'next Q = '+nq,{cls:'t b'+(ok?' c':'')});g.text(458,222,ok?'✓ what you wanted':'✗ you wanted '+s.w,{cls:'t s'+(ok?' c':' m')});
    return g;
  };
  d.say=function(){var r=s.q*2+s.w;
    return (s.q?"Q is 1, so only <b>K</b> matters. K = the opposite of the Q you want. J = x.":'Q is 0, so only <b>J</b> matters. J = the Q you want. K = x.')
      +'<br>J K = <b>'+ROWS[r][1]+'</b> · D = <b>'+ROWS[r][2]+'</b> · T = <b>'+ROWS[r][3]+'</b>'};
  d.goals([
    {t:'Pick Q: 1 → 0. Set J and K so the next Q is right.',ok:function(){return s.q===1&&s.w===0&&nextq()===0}},
    {t:'Now flip the x input. The next Q stays right.',ok:function(){return s.xf===1}},
    {t:'Find the change where D = 1 but T = 0.',ok:function(){return s.q===1&&s.w===1}}
  ]);
};
})();

/* 7 Asynchronous logic */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS;
var G2=['00','01','11','10'];

/* ================================================================ walk around a transition table */
var TT={
  osc:{title:"Transition table of Y = AB + Ay'",inputs:['A','B'],vars:['y'],Y:["AB + Ay'"],show:["Y = AB + Ay'"],
    goals:function(s,a){return [
      {t:'Make B = 1, then A = 1. Press Step until it is stable. Which row?',ok:function(){return a.col()==='11'&&s.row==='1'}},
      {t:'Now make B = 0 and press Step a few times. What does y do?',ok:function(){return s.flag.osc}},
      {t:'That column has no circle. Get back to a stable state.',ok:function(){return s.flag.osc&&a.stable()}}]}},
  two:{title:'Two state variables: four rows',inputs:['x'],vars:['y1','y2'],Y:["xy1 + x'y2","xy1' + x'y2"],show:["Y_1 = xy_1 + x'y_2","Y_2 = xy_1' + x'y_2"],
    goals:function(s,a){return [
      {t:'Change x to 1 and step until it is stable. It settles in row 01.',ok:function(){return a.col()==='1'&&s.row==='01'}},
      {t:'Change x back to 0 and step. It settles in 11, not where it started.',ok:function(){return a.col()==='0'&&s.row==='11'}},
      {t:'Keep going until it is back in row 00.',ok:function(){return s.row==='00'&&a.stable()}}]}},
  flow:{title:'Flow table → transition table → Y',inputs:['x1','x2'],vars:['y'],Y:["x1y + x1x2'"],z:'x1x2y',show:["Y = x_1y + x_1x_2'","z = x_1x_2y"],letters:{'0':'a','1':'b'},
    goals:function(s,a){return [
      {t:'Make x_1 = 1 and step. The circuit moves from state a to state b.',ok:function(){return s.row==='1'&&a.stable()}},
      {t:'Now make x_2 = 1 as well. The output z turns 1.',ok:function(){return s.row==='1'&&a.col()==='11'}},
      {t:'Switch to binary (a = 0, b = 1). The same grid is now the K-map of Y.',ok:function(){return s.view==='bin'}}]}}
};
DEMOS.asyncwalk=function(d){
  var T=TT[d.cfg.m],ni=T.inputs.length,nv=T.vars.length,cols=ni===2?G2:['0','1'],rows=nv===2?G2:['0','1'];
  var init={row:rows[0],i0:0,i1:0,last:null,steps:0,flag:{},view:T.letters?'let':'bin'},s=d.state(init);
  d.title(T.title);
  function col(){return ni===2?''+s.i0+s.i1:''+s.i0}
  function env(r,c){var e={},k;for(k=0;k<ni;k++)e[T.inputs[k]]=+c.charAt(k);for(k=0;k<nv;k++)e[T.vars[k]]=+r.charAt(k);return e}
  function entry(r,c){var e=env(r,c),o='',k;for(k=0;k<nv;k++)o+=K.sop(T.Y[k],e);return o}
  function stable(){return entry(s.row,col())===s.row}
  var api={col:col,stable:stable};
  function moved(){s.steps=0;s.last={r:s.row,c:s.prevc};s.msg=''}
  T.inputs.forEach(function(n,k){var key='i'+k;d.bit(key,K.sub(n),{after:function(was){var c=col();s.prevc=ni===2?(k===0?''+was+s.i1:''+s.i0+was):''+was;moved()}})});
  d.btn('Step (one loop delay)',function(){var c=col(),e=entry(s.row,c);
    if(e===s.row){s.msg='Already stable. Nothing moves until an input changes.';return}
    s.last={r:s.row,c:c};s.row=e;s.steps++;s.msg='';if(s.steps>=3&&!stable())s.flag.osc=1});
  if(T.letters)d.pick('view',[['let','Letters (flow table)'],['bin','Binary (transition table)']]);
  function name(r){return s.view==='let'&&T.letters?T.letters[r]:r}
  d.draw=function(){
    var cw=ni===2?82:110,ch=44,x0=ni===2?170:200,y0=64+24*T.show.length,g=d.G(560,y0+ch*rows.length+52,T.title),i,j,c=col();
    T.show.forEach(function(t,k){g.text(18,30+24*k,t,{a:'start',cls:'t'})});
    g.text(x0-14,y0-16,(s.view==='let'&&T.letters?'state':T.vars.map(K.sub).join(''))+' \\ '+T.inputs.map(K.sub).join(''),{a:'end',cls:'t s m'});
    for(j=0;j<cols.length;j++)g.text(x0+cw*j+cw/2,y0-16,cols[j],{cls:'t b'+(cols[j]===c?' c':'')});
    for(i=0;i<rows.length;i++){g.text(x0-14,y0+ch*i+ch/2+6,name(rows[i]),{a:'end',cls:'t b'+(rows[i]===s.row?' c':'')});
      for(j=0;j<cols.length;j++){var e=entry(rows[i],cols[j]),st=e===rows[i],cur=rows[i]===s.row&&cols[j]===c,cx=x0+cw*j+cw/2,cy=y0+ch*i+ch/2;
        g.rect(x0+cw*j,y0+ch*i,cw,ch,{cls:'box'+(cur?' cur':'')});
        var txt=name(e)+(T.z&&s.view==='let'?', '+K.sop(T.z,env(rows[i],cols[j])):'');
        if(st)g.add('<rect x="'+(cx-22-(txt.length>2?8:0))+'" y="'+(cy-14)+'" width="'+(44+(txt.length>2?16:0))+'" height="28" rx="14" ry="14" class="ring"/>');
        g.text(cx,cy+6,txt,{cls:'t'+(st?' b':'')})}}
    /* the last move, as an arrow from cell to cell */
    if(s.last&&s.last.c!=null){var a=[x0+cw*cols.indexOf(s.last.c)+cw/2,y0+ch*rows.indexOf(s.last.r)+ch/2],b=[x0+cw*cols.indexOf(c)+cw/2,y0+ch*rows.indexOf(s.row)+ch/2];
      if(a[1]===b[1]&&a[0]!==b[0]){var sx=b[0]>a[0]?1:-1;g.arrow([[a[0]+sx*28,a[1]],[b[0]-sx*28,b[1]]],true)}
      else if(a[1]!==b[1]){var sy=b[1]>a[1]?1:-1,ax=b[0]+cw/2-13;g.arrow([[ax,a[1]+sy*2],[ax,b[1]-sy*9]],true)}}
    g.text(x0,y0+ch*rows.length+26,'circled = stable (the entry equals its own row)',{a:'start',cls:'it'});
    if(s.view==='bin'&&T.letters)g.text(x0,y0+ch*rows.length+46,'rows y, columns x_1x_2, entries Y: group the 1s like any K-map',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){if(s.msg)return s.msg;var c=col(),e=entry(s.row,c),nm=T.inputs.map(K.sub).join(' '),vn=T.vars.map(K.sub).join(''),YN=nv===2?'Y_1Y_2':'Y';
    var head=nm+' = '+c.split('').join(' ')+', '+vn+' = '+s.row+'. The table gives '+YN+' = <b>'+e+'</b>. ';
    if(e===s.row)return head+'It equals '+vn+', so this state is <b>stable</b>.'+(T.z?' Output z = <b>'+K.sop(T.z,env(s.row,c))+'</b>.':'');
    if(s.flag.osc&&s.steps>=3)return head+'Still not stable. This column has <b>no circle</b>, so it never settles: it <b>oscillates</b>.';
    return head+'It is different from '+vn+', so the state is <b>not stable</b>. Press Step: '+vn+' becomes '+e+'.'};
  d.goals(T.goals(s,api));
};

/* ================================================================ races: which state variable changes first? */
var RACE={
  1:{name:'Example 1',col:{'00':'11','01':'01','11':'01','10':'11'}},
  2:{name:'Example 2',col:{'00':'11','01':'11','11':'11','10':'10'}}
};
DEMOS.race=function(d){
  var s=d.state({ex:1,path:null,who:'',ends:{1:{},2:{}}});
  d.title('A race: two state variables must change at once');
  d.pick('ex',[[1,'Example 1'],[2,'Example 2']],function(){s.path=null;s.who=''});
  var ORD=[['y1','y_1 changes first','10'],['y2','y_2 changes first','01'],['both','Both together','11']];
  ORD.forEach(function(o){d.btn(o[1],function(){var R=RACE[s.ex].col,p=['00',o[2]],r=o[2],n=0;
    while(R[r]!==r&&n++<6){r=R[r];p.push(r)}
    s.path=p;s.who=o[0];s.ends[s.ex][o[0]]=r},'plain')});
  d.draw=function(){
    var R=RACE[s.ex].col,g=d.G(560,300,'Transition table with a race'),x0=190,y0=70,cw=96,ch=44,i,j;
    g.text(x0-14,y0-16,'y_1y_2 \\ x',{a:'end',cls:'t s m'});g.text(x0+cw/2,y0-16,'0',{cls:'t b'});g.text(x0+cw*1.5,y0-16,'1',{cls:'t b c'});
    for(i=0;i<4;i++){var r=G2[i];g.text(x0-14,y0+ch*i+ch/2+6,r,{a:'end',cls:'t b'});
      for(j=0;j<2;j++){var e=j?R[r]:(i===0?'00':''),st=e===r,cx=x0+cw*j+cw/2,cy=y0+ch*i+ch/2,k=s.path&&j===1?s.path.lastIndexOf(r):-1,end=s.path&&j===1&&r===s.path[s.path.length-1];
        g.rect(x0+cw*j,y0+ch*i,cw,ch,{cls:'box'+(end?' cur':k>=0?' tint':'')});
        if(st)g.add('<rect x="'+(cx-22)+'" y="'+(cy-14)+'" width="44" height="28" rx="14" ry="14" class="ring"/>');
        g.text(cx,cy+6,e||'–',{cls:'t'+(st?' b':'')+(e?'':' m')});
        if(k>0)g.text(x0+cw*j+cw-12,y0+ch*i+16,k,{cls:'t s c',size:13})}}
    if(s.path)g.arrow([[x0+cw/2+26,y0+ch/2],[x0+cw+20,y0+ch/2]],true);
    g.text(x0+2*cw+16,y0+16,'start: stable in 00',{a:'start',cls:'it'});g.text(x0+2*cw+16,y0+38,'with x = 0.',{a:'start',cls:'it'});
    g.text(x0+2*cw+16,y0+66,'Then x → 1 and the',{a:'start',cls:'it'});g.text(x0+2*cw+16,y0+88,'table asks for 11:',{a:'start',cls:'it'});g.text(x0+2*cw+16,y0+110,'both bits must flip.',{a:'start',cls:'it'});
    var en=s.ends[s.ex],yy=y0+ch*4+30;
    g.text(20,yy,'ends in:',{a:'start',cls:'t s m'});
    ORD.forEach(function(o,q){g.text(110+150*q,yy,o[1].replace(' changes','').replace('Both together','both')+': '+(en[o[0]]||'?'),{a:'start',cls:'t s'+(en[o[0]]?' b':' m')})});
    return g;
  };
  d.say=function(){if(!s.path)return 'Both y_1 and y_2 have to change. They never switch at exactly the same moment. Pick which one is faster.';
    var en=s.ends[s.ex],v=[],k,same=true;for(k in en)v.push(en[k]);for(k=1;k<v.length;k++)if(v[k]!==v[0])same=false;
    var t=s.path.join(' → ')+'. It ends in <b>'+s.path[s.path.length-1]+'</b>.';
    if(v.length<2)return t+' Now try another order.';
    return t+(same?(v.length===3?' All three orders end in the same state: a <b>non-critical</b> race. Harmless.':' Same end so far. Try the last order.'):' Different orders end in <b>different states</b>: a <b>critical</b> race. It must be removed.')};
  function count(e){var n=0,k;for(k in e)n++;return n}
  d.goals([
    {t:'Example 1: try all three orders. Is the end state always the same?',ok:function(){return count(s.ends[1])===3}},
    {t:'Example 2: find two orders that end in different states.',ok:function(){var e=s.ends[2],v=[],k;for(k in e)v.push(e[k]);return v.length>=2&&v.some(function(x){return x!==v[0]})}}
  ]);
};

/* ================================================================ static-1 hazard, one gate delay at a time */
DEMOS.hazard=function(d){
  var N=15,s=d.state({x:1,inv:0,a1:1,a2:0,f:1,extra:0,msg:'',tr:{x:[1,1],inv:[0,0],a1:[1,1],a2:[0,0],f:[1,1]},flag:{},run:0});
  d.title("Static-1 hazard in F = XY + X'Z (with Y = Z = 1)");
  function push(){var t=s.tr,k;['x','inv','a1','a2','f'].forEach(function(n){t[n].push(s[n]);if(t[n].length>N)t[n].shift()})}
  d.bit('x','X',{after:function(was){s.msg='X changed to '+s.x+'. The gates have not reacted yet. Press <b>Step</b> to let one gate delay pass.';s.run=1;s.dip=0}});
  d.btn('Step: one gate delay',function(){
    var ni=1-s.x,n1=s.x,n2=s.inv,nf=(s.a1||s.a2||s.extra)?1:0,ch=[];
    if(ni!==s.inv)ch.push("X' → "+ni);if(n1!==s.a1)ch.push('XY → '+n1);if(n2!==s.a2)ch.push("X'Z → "+n2);if(nf!==s.f)ch.push('F → '+nf);
    var bothOff=!s.a1&&!s.a2;
    s.inv=ni;s.a1=n1;s.a2=n2;s.f=nf;push();
    if(!ch.length){s.msg='Nothing changed: the circuit has <b>settled</b>. F = '+s.f+'.'+(s.run&&s.dip?' F dipped to 0 on the way. That dip is the hazard.':'');s.run=0;return}
    s.msg=ch.join(' · ')+'. ';
    if(nf===0){s.dip=1;s.flag.glitch=1;s.msg+="Both AND gates were 0 for a moment (X' was late), so <b>F dips to 0</b>. That is the glitch."}
    else if(bothOff&&s.extra){s.flag.safe=1;s.msg+='Both AND gates were 0 for a moment, but <b>YZ is still 1</b>, so F stays 1.'}
    else if(n1===0&&ni===1)s.msg+="XY switched off at once. X' has only just become 1, so X'Z is still 0.";
    else if(nf===1&&s.dip&&ch.length===1)s.msg+="X'Z has caught up, so F is back to 1."});
  d.bit('extra','Extra gate YZ',{after:function(){s.msg=s.extra?'Added the gate YZ. It is 1 the whole time X changes, so it covers the gap.':'Removed the extra gate.';if(s.extra)s.f=1}});
  d.draw=function(){
    var g=d.G(560,426,'AND-OR circuit with an inverter, and its timing'),t=s.tr,j;
    g.text(24,72,'X',{cls:'t b'});g.val(58,66,s.x);
    var a1=g.gate('AND',300,50,2,48,{on:s.a1}),nt=g.gate('NOT',156,151,1,30),a2=g.gate('AND',300,142,2,48,{on:s.a2});
    var or=g.gate('OR',430,72,s.extra?3:2,s.extra?96:78,{on:s.f});
    g.line([[77,66],[300,66]],s.x);g.dot(118,66,s.x);g.line([[118,66],[118,166],[156,166]],s.x);
    g.line([nt.out,[240,166],[240,158],[300,158]],s.inv);g.text(214,150,"X' = "+s.inv,{cls:'t s'+(s.inv?' c':'')});
    g.text(262,88,'Y = 1',{a:'end',cls:'t s'});g.line([[268,82],[300,82]],1);
    g.text(262,180,'Z = 1',{a:'end',cls:'t s'});g.line([[268,174],[300,174]],1);
    g.wire(a1.out,or.ins[0],388,s.a1);g.text(322,79,'XY',{cls:'t s'+(s.a1?' c b':''),size:13});
    g.wire(a2.out,or.ins[1],s.extra?400:388,s.a2);g.text(322,171,"X'Z",{cls:'t s'+(s.a2?' c b':''),size:13});
    if(s.extra){var a3=g.gate('AND',300,212,2,44,{on:1});g.text(262,227,'Y',{a:'end',cls:'t s'});g.text(262,249,'Z',{a:'end',cls:'t s'});
      g.line([[268,a3.ins[0][1]],a3.ins[0]],1);g.line([[268,a3.ins[1][1]],a3.ins[1]],1);g.wire(a3.out,or.ins[2],412,1);g.text(322,239,'YZ',{cls:'t s c b',size:13})}
    else g.text(300,240,'(no third gate)',{a:'start',cls:'it'});
    g.line([or.out,[506,or.out[1]]],s.f);g.val(530,or.out[1],s.f,{w:54,h:36,txt:'F = '+s.f});
    [['X',t.x,'k'],["X'",t.inv,'k'],['XY',t.a1,'k'],["X'Z",t.a2,'k'],['F',t.f,'']].forEach(function(r,j){g.wave(110,286+28*j,28,18,r[1],r[0],{slots:N,cls:r[2]})});
    g.text(530,274,'one slot = one gate delay',{a:'end',cls:'it'});
    return g;
  };
  d.say=function(){return s.msg||'F should stay 1 when X changes (Y = Z = 1). Flip X to 0, then press Step to watch the change travel through the gates.'};
  d.goals([
    {t:'Flip X to 0 and step until it settles. Did F stay at 1 the whole time?',ok:function(){return s.flag.glitch&&!s.run}},
    {t:'Turn on the extra gate YZ. Set X back to 1 and let it settle.',ok:function(){return s.extra&&s.x===1&&!s.run&&s.a1===1&&s.inv===0}},
    {t:'Flip X to 0 again and step. This time F never dips.',ok:function(){return s.flag.safe&&!s.run}}
  ]);
};
})();

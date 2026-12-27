'use strict';
const assert=require('node:assert/strict');
const {modes,build,fit,guide,csv}=require('./layout.js');
const defaults={width:1080,height:1920,gap:18,margin:36,mode:'rows'};
const basic=build(defaults);
assert.deepEqual(basic.panels[0],{id:1,x:36,y:36,w:324,h:604});
assert.deepEqual(basic.panels[3],{id:4,x:36,y:658,w:495,h:604});
assert.equal(guide(basic,true).match(/<rect /g).length,14);
assert.equal(guide(basic,false).match(/<rect /g).length,7);
assert.equal(csv(basic).trim().split('\r\n').length,8);
for(const bad of [{mode:'other'},{width:NaN},{height:Infinity},{height:239},{gap:-1},{margin:2.5},{width:16385},{gap:1080},{margin:600}]) {
  assert.throws(()=>build({...defaults,...bad}),RangeError);
}
let checks=0;
for(const mode of modes)for(const width of [240,241,540,719,720,1080,1171,1920,3840,16384]){
 for(const height of [240,243,718,960,1080,1349,1350,1920,2160,16384]){
  for(const margin of [0,1,6,17,36,55])for(const gap of [0,1,3,8,16,18,33]){
    const {panels:ps}=build({width,height,margin,gap,mode});
    assert.equal(ps.length,mode==='proof'?4:7);
    let bottom=margin;
    for(const y of new Set(ps.map(p=>p.y))){
      assert.equal(y,bottom);
      const row=ps.filter(p=>p.y===y);
      let x=margin;
      for(const p of row) {
        assert.equal(p.x,x);
        assert.equal(p.h,row[0].h);
        assert.ok(p.w>0 && p.h>0 && Math.abs(p.w-row[0].w)<=1);
        x+=p.w+gap;
        const f=fit(p);
        assert.ok(f.w>0 && f.h>0 && f.x>=p.x && f.y>=y);
        assert.ok(f.x+f.w<=p.x+p.w && f.y+f.h<=p.y+p.h);
        assert.ok(f.w===p.w || f.h===p.h);
      }
      assert.equal(x-gap,width-margin);
      bottom+=row[0].h+gap;
    }
    assert.equal(bottom-gap,height-margin);
    checks++;
  }
 }
}
console.log(checks+' layouts passed, including panel edges and 9:16 fitting. Export examples and 9 invalid inputs passed.');

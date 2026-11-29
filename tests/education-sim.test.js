import test from 'node:test';
import assert from 'node:assert/strict';
import {educationProfile,simulateDecade,scenarios} from '../dist/education-sim.js';
test('educational diagnosis is bounded by readiness and flags missing reserves',()=>{
  for(const [i,persona] of ['beginner','standard','patrimonial'].entries()){
    assert.equal(educationProfile([2,i,2,2]).personaId,persona);
    assert.equal(educationProfile([2,i,2,2]).reserveWarning,i===0);
  }
  assert.deepEqual(Object.keys(educationProfile([1,2,0,2])).sort(),['level','personaId','reserveWarning','riskProfile']);
  assert.throws(()=>educationProfile([0,1,2]));
});
test('FICTÍCIO · decade uses integer cents, compound FX effects and buy-and-hold sleeves',()=>{
  for(const scenario of Object.keys(scenarios)){
    const rows=simulateDecade(1020001,7000,scenario);
    assert.deepEqual(rows,simulateDecade(1020001,7000,scenario));
    assert.deepEqual(rows.map(r=>r.year),Array.from({length:11},(_,i)=>i));
    assert.ok(rows.every(r=>Object.values(r).every(Number.isSafeInteger)));
    assert.equal(simulateDecade(1020001,0,scenario)[10].mixed,rows[10].usd);
    assert.equal(simulateDecade(1020001,10000,scenario)[10].mixed,rows[10].brl);
  }
  assert.deepEqual(simulateDecade(10000,5000,'adverse')[1],{year:1,brl:9900,usd:9024,mixed:9462});
  assert.ok(simulateDecade(10000,7000,'adverse')[10].mixed<10000);
  assert.throws(()=>simulateDecade(1.2));assert.throws(()=>simulateDecade(100,10001));
});

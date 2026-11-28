import test from 'node:test';
import assert from 'node:assert/strict';
import {validateReserveSnapshot} from '../server/reserve-attestor.mjs';

const address='0x1111111111111111111111111111111111111111';
const context={chainId:11155111,contractAddress:address,now:1000};
const snapshot=()=>({chainId:11155111,contractAddress:address,validUntil:2000,assets:[0,1,2,3].map(asset=>({asset,custodyUnits:100}))});
test('reserve snapshot requires four unique nonnegative positions, matching chain and bounded validity',()=>{
  assert.equal(validateReserveSnapshot(snapshot(),context).length,4);
  assert.throws(()=>validateReserveSnapshot({...snapshot(),chainId:1},context));
  assert.throws(()=>validateReserveSnapshot({...snapshot(),validUntil:999},context));
  assert.throws(()=>validateReserveSnapshot({...snapshot(),assets:[{asset:1,custodyUnits:1},{asset:1,custodyUnits:2}]},context));
  const negative=snapshot();negative.assets[0].custodyUnits=-1;
  assert.throws(()=>validateReserveSnapshot(negative,context));
});

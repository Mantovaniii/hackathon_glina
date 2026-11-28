import test from 'node:test';
import assert from 'node:assert/strict';
import { validateOnboarding, projectTokenEvents, validateSuccession, nextPaymentState, canTransfer, verifyChannel, answerPolicy } from '../dist/prototype.js';

test('D04 requires fictional checklist fields and human review', () => {
  assert.equal(validateOnboarding({name:'Ana Demo',country:'Brasil',address:true,source:'salary'}).readyForHumanReview,true);
  assert.equal(validateOnboarding({name:'',country:'Brasil',address:false,source:''}).readyForHumanReview,false);
});

test('D05 projects only final chain events', () => {
  const result=projectTokenEvents([{id:'a',type:'mint',shares:10,final:true},{id:'b',type:'transfer-out',shares:3,final:true},{id:'c',type:'mint',shares:5,final:false}]);
  assert.equal(result.balance,7);
  assert.equal(result.pending,1);
});

test('D06 blocks execution on dispute and requires two guardians', () => {
  const base={beneficiaries:[60,40],guardians:['g1','g2'],humanApproved:true,disputed:false};
  assert.equal(validateSuccession(base).canExecute,true);
  assert.equal(validateSuccession({...base,disputed:true}).canExecute,false);
  assert.equal(validateSuccession({...base,guardians:['g1']}).canExecute,false);
});

test('D07 abstains outside approved demo policies', () => {
  assert.equal(answerPolicy('Can I transfer a share?','en').kind,'answer');
  assert.equal(answerPolicy('What is the tax in France?','en').kind,'insufficient');
});

test('D08 payment demo follows explicit states', () => {
  assert.equal(nextPaymentState('idle','start'),'pending');
  assert.equal(nextPaymentState('pending','confirm'),'confirmed');
  assert.equal(nextPaymentState('confirmed','receipt'),'receipt');
  assert.throws(()=>nextPaymentState('idle','receipt'));
});

test('D09 transfer checks eligibility, balance and lockup', () => {
  const base={sellerEligible:true,buyerEligible:true,balance:25,shares:10,lockupExpired:true};
  assert.equal(canTransfer(base).allowed,true);
  assert.equal(canTransfer({...base,buyerEligible:false}).allowed,false);
  assert.equal(canTransfer({...base,shares:30}).allowed,false);
});

test('D10 matches exact local identifiers only', () => {
  assert.equal(verifyChannel('demo.damlu.local').status,'known');
  assert.equal(verifyChannel('demo.damlu.local.evil.test').status,'unknown');
  assert.equal(verifyChannel('https://demo.damlu.local').status,'unknown');
});

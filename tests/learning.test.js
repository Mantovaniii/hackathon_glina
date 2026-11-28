import test from 'node:test';
import assert from 'node:assert/strict';
import {evaluateConcept} from '../dist/learning.js';

test('avalia representação e limite da cota',()=>{
  assert.equal(evaluateConcept('cota','Uma parte do fundo, mas não garante lucro.','pt').score,100);
  assert.equal(evaluateConcept('cota','A cota garante lucro certo.','pt').status,'review');
  assert.equal(evaluateConcept('cota','não sei','pt').status,'insufficient');
});

test('identifica risco e diversificação sem promessa',()=>{
  assert.equal(evaluateConcept('risk','O ativo e o câmbio podem cair; diversificar reduz concentração, mas não garante lucro.','pt').status,'understood');
  assert.equal(evaluateConcept('risk','Diversificar garante que nunca perderei.','pt').status,'review');
});

test('avalia inglês com os mesmos limites',()=>{
  assert.equal(evaluateConcept('cota','A share is part of a fund but it does not guarantee a return.','en').status,'understood');
});

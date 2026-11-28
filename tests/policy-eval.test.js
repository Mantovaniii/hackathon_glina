import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {answerPolicy} from '../dist/prototype.js';

const cases=JSON.parse(readFileSync(new URL('../dist/fixtures/avaliacao-politicas.json',import.meta.url),'utf8'));
test('20 perguntas de referência citam a versão vigente ou se abstêm',()=>{
  assert.equal(cases.length,20);
  for(const item of cases){const answer=answerPolicy(item.question,item.locale);assert.equal(answer.kind,item.kind,item.question);assert.equal(answer.source,item.source,item.question)}
});

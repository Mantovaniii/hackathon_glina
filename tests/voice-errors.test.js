import test from 'node:test';
import assert from 'node:assert/strict';
import {voiceFailureMessage} from '../dist/voice-errors.js';

test('mostra orientação específica para falhas de microfone e áudio',()=>{
  assert.match(voiceFailureMessage({stage:'microphone-preflight',error:{name:'NotAllowedError'}},'pt'),/permissão do microfone foi negada/);
  assert.match(voiceFailureMessage({stage:'microphone-preflight',error:{name:'NotFoundError'}},'pt'),/Nenhum microfone/);
  assert.match(voiceFailureMessage({type:'audio-start-failed'},'pt'),/reprodução de áudio/);
  assert.match(voiceFailureMessage({type:'start-method-error'},'en'),/Vapi could not connect/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {startLinaSession} from '../dist/vapi-session.js';

test('botão de chamada envia ID, voz Clara e instruções da Lina ao SDK',async()=>{
  let received;
  const client={start:async(...args)=>{received=args;return {id:'demo-call'}}};
  const call=await startLinaSession(client,'assistant-example','pt','teen','cota');
  assert.equal(call.id,'demo-call');
  assert.equal(received[0],'assistant-example');
  assert.equal(received[1].voice.provider,'vapi');
  assert.equal(received[1].voice.voiceId,'Clara');
  assert.match(received[1].firstMessage,/sou a Lina/);
  assert.match(received[1].model.messages[0].content,/adolescente de escola pública/);
});

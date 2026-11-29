import test from 'node:test';
import assert from 'node:assert/strict';
import Vapi from '../dist/vapi-sdk.js';
import { buildLinaAppPrompt } from '../dist/groq-chat.js';
import { voiceAssistantOverrides } from '../dist/voice-learning.js';

test('bundle da Vapi exporta o construtor usado no navegador', () => {
  assert.equal(typeof Vapi, 'function');
});

test('Lina recebe contexto da tela para chat e voz sem forçar lição', () => {
  const context = { page: 'simulation', visibleText: 'IOF, spread e tarifa aparecem no resultado.' };
  const prompt = buildLinaAppPrompt('pt', context.page, context.visibleText);
  assert.match(prompt, /simulation/);
  assert.match(prompt, /IOF, spread e tarifa/);
  assert.match(prompt, /Não force uma lição/);
  const voice = voiceAssistantOverrides('pt', 'adult', 'cota', [], context);
  assert.equal(voice.model.provider, 'groq');
  assert.match(voice.model.messages[0].content, /IOF, spread e tarifa/);
  assert.match(voice.firstMessage, /qualquer parte da Damlu/);
});

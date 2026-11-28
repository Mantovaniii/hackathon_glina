import {voiceAssistantOverrides} from './voice-learning.js';

export function startLinaSession(client,assistantId,locale,profile,concept){
  return client.start(assistantId,voiceAssistantOverrides(locale,profile,concept));
}

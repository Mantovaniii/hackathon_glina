import {voiceAssistantOverrides} from './voice-learning.js';

export function startLinaSession(client,assistantId,locale,profile,concept,conversationHistory=[],appContext=null){
  return client.start(assistantId,voiceAssistantOverrides(locale,profile,concept,conversationHistory,appContext));
}

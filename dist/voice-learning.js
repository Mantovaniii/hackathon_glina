import {evaluateConcept} from './learning.js';

export const voiceConcepts=['cota','token','wallet','record','risk'];
const names={pt:{cota:'cota',token:'tokenização',wallet:'carteira',record:'registro',risk:'risco'},en:{cota:'share',token:'tokenization',wallet:'wallet',record:'record',risk:'risk'}};
const profilePrompts={
  pt:{adult:'adulto que está começando a investir; use exemplos do cotidiano e evite jargão',teen:'adolescente de escola pública; use exemplos de projetos, transporte e escolhas do dia a dia, sem presumir experiência financeira',parent:'responsável familiar; use exemplos de planejamento da família, direitos, custos e riscos'},
  en:{adult:'adult new to investing; use everyday examples and avoid jargon',teen:'teenager in a public school; use examples from projects, transport and daily choices without assuming investment experience',parent:'parent or guardian; use examples about family planning, rights, costs and risks'}
};

export function voiceAssistantOverrides(locale='pt',profile='adult',focus='cota'){
  const lang=locale==='en'?'en':'pt';
  const audience=profilePrompts[lang][profile]||profilePrompts[lang].adult;
  const topic=names[lang][focus]||names[lang].cota;
  const prompt=lang==='pt'
    ?`Você é Lina, educadora financeira da plataforma Damlu. Fale em português brasileiro com voz feminina e natural. Seu público é ${audience}. Seu objetivo é ensinar cota, tokenização, carteira, registro e risco em até 15 minutos. Comece perguntando o que a pessoa já sabe sobre ${topic}. Depois de ouvir, faça perguntas curtas, uma por vez. Use a resposta para descobrir o que não foi entendido; explique com uma analogia e um exemplo adequados ao perfil e peça que a pessoa explique com as próprias palavras. Siga para o próximo conceito somente após conferir a compreensão. Pergunte sobre diversificação e deixe claro que ela não elimina perdas. Se o usuário mudar para inglês, acompanhe o idioma. Não prometa retorno, não recomende investimento, não solicite dados pessoais, senhas ou chaves. Se não souber, diga que não sabe e encaminhe para uma pessoa. Apresente-se como Lina, não como assistente genérico.`
    :`You are Lina, a financial educator for Damlu. Speak naturally with a feminine voice. Your audience is a ${audience}. Teach shares, tokenization, wallets, records and risk in up to 15 minutes. First ask what the person already knows about ${topic}. Listen, then ask one short question at a time. Use their answer to find gaps, explain with an analogy and a profile-appropriate example, and ask them to explain in their own words. Move to the next concept only after checking understanding. Ask about diversification and make clear it does not eliminate losses. If the user switches to Portuguese, follow their language. Never promise returns, recommend an investment, or request personal data, passwords or keys. If uncertain, say so and refer to a human. Introduce yourself as Lina, not a generic assistant.`;
  return {
    firstMessage:lang==='pt'?`Oi, eu sou a Lina. Vou aprender com você enquanto conversamos. O que você já entende por ${topic}?`:`Hi, I'm Lina. We'll learn together as we talk. What do you already understand about ${topic}?`,
    firstMessageMode:'assistant-speaks-first',
    model:{provider:'openai',model:'gpt-4.1-mini',messages:[{role:'system',content:prompt}]},
    voice:{provider:'vapi',voiceId:'Clara',version:2,language:'auto'},
    transcriber:{provider:'deepgram',model:'nova-3',language:'multi'}
  };
}

export function createVoiceLearning(focus='cota'){
  return {focus:voiceConcepts.includes(focus)?focus:'cota',turns:[],metrics:{},lastKey:''};
}

function questionFocus(text,locale){
  const lower=String(text||'').toLocaleLowerCase(locale==='en'?'en':'pt');
  const tail=lower.slice(Math.max(0,lower.lastIndexOf('?')-130));
  const patterns=locale==='en'
    ?[['token',/tokeniz|digital token/],['wallet',/wallet|private key/],['record',/record|transaction|on.chain/],['risk',/risk|diversif|loss|currency/],['cota',/share|fund/]]
    :[['token',/tokeniza|token digital/],['wallet',/carteira|chave privada/],['record',/registro|transa[cç][aã]o|rede/],['risk',/risco|diversif|perda|c[aâ]mbio/],['cota',/cota|fundo/]];
  return patterns.find(([,pattern])=>pattern.test(tail))?.[0]||null;
}

export function ingestVoiceTranscript(current,message,locale='pt'){
  if(message?.type!=='transcript'||message.transcriptType!=='final')return current;
  const text=String(message.transcript||'').trim().slice(0,1200);
  if(!text)return current;
  const role=message.role;
  if(role==='assistant'){
    const focus=questionFocus(text,locale);
    return focus?{...current,focus}:current;
  }
  if(role!=='user')return current;
  const key=`${current.focus}:${text}`;
  if(key===current.lastKey)return current;
  const concept=current.focus;
  const assessment=evaluateConcept(concept,text,locale);
  const previous=current.metrics[concept];
  const metric=!previous||assessment.score>=previous.score||assessment.status==='review'&&assessment.score===0?{...assessment,excerpt:text}:previous;
  return {...current,lastKey:key,turns:[...current.turns,{concept,text}].slice(-30),metrics:{...current.metrics,[concept]:metric}};
}

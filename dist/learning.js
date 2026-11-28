const rubrics={
  pt:{
    cota:[/parte|fatia|participa/,/fundo|estrutura/,/n[aã]o garant|sem garanti|pode perder/],
    token:[/token|digital/,/registro|representa/,/n[aã]o garant|depende de|documento|regra/],
    wallet:[/carteira|chave/,/assin|control|acesso/,/proteg|n[aã]o compart|confer/],
    record:[/registro|transa[cç][aã]o|rede/,/evento|transfer|emiss[aã]o/,/n[aã]o prov|confer|documento|n[aã]o garant/],
    risk:[/ativo|c[aâ]mbio|liquid|perda/,/diversif|divid|concentra/,/n[aã]o garant|pode perder|n[aã]o elimina/]
  },
  en:{
    cota:[/part|portion|share/,/fund|structure/,/not guarante|no guarante|can lose|loss/],
    token:[/token|digital/,/record|represent/,/not guarante|depend|document|rule/],
    wallet:[/wallet|key/,/sign|control|access/,/protect|never shar|review|check/],
    record:[/record|transaction|network/,/event|transfer|issu/,/not prove|check|document|not guarante/],
    risk:[/asset|fx|currency|liquid|loss/,/diversif|split|concentrat/,/not guarante|can lose|does not eliminat/]
  }
};

export function evaluateConcept(concept,text,locale='pt'){
  const lang=locale==='en'?'en':'pt';
  const normalized=String(text||'').toLocaleLowerCase(lang==='en'?'en':'pt').normalize('NFC');
  const criteria=rubrics[lang][concept];
  if(!criteria)throw new RangeError('unknown concept');
  if(normalized.trim().length<12)return {score:0,status:'insufficient',evidence:[],missing:[0,1,2]};
  const misconception=lang==='pt'?/(?:garante|garantido|sem risco|nunca perd)/.test(normalized)&&!/(?:n[aã]o garant|sem garanti|n[aã]o elimina|pode perder)/.test(normalized):/(?:guaranteed|guarantees|no risk|never lose)/.test(normalized)&&!/(?:not guarante|no guarante|can lose|does not eliminat)/.test(normalized);
  const evidence=criteria.map((pattern,i)=>pattern.test(normalized)?i:null).filter(i=>i!==null);
  const missing=[0,1,2].filter(i=>!evidence.includes(i));
  const score=misconception?0:Math.round(evidence.length/3*100);
  return {score,status:misconception?'review':score===100?'understood':score===0?'insufficient':'review',evidence,missing};
}

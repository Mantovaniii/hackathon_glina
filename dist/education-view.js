import {scenarios,simulateDecade,educationProfile} from './education-sim.js';

export function educationLab({T,fmt,apply,render}) {
  let picks=[],diagnosis=null,value=10200,ratio=5000,scenario='base';
  const names=()=>[T('Fundamentos','Foundations'),T('Diversificação','Diversification'),T('Planejamento patrimonial','Long-term wealth planning')];
  function view() {
    const questions=[
      [T('Objetivo e horizonte','Goal and horizon'),T('Entender o próximo ano','Understand the next year'),T('Planejar 2–5 anos','Plan for 2–5 years'),T('Planejar mais de 5 anos','Plan beyond 5 years')],
      [T('Reserva de emergência','Emergency savings'),T('Ainda sem reserva','No savings yet'),T('Em formação','Building savings'),T('Já organizada','Already set aside')],
      [T('Como reagiria a uma queda cambial temporária?','How would you respond to a temporary FX loss?'),T('Preciso entender a perda','I need to understand the loss'),T('Reviso meu prazo','I review my horizon'),T('Comparo os fatores de risco','I compare risk factors')],
      [T('Familiaridade com ferramentas digitais','Digital familiarity'),T('Preciso de orientação','I need guidance'),T('Uso com ajuda','I use them with help'),T('Uso com autonomia','I use them independently')]
    ];
    const rows=simulateDecade(Math.round(value*100),ratio,scenario),last=rows.at(-1),max=Math.max(last.brl,last.usd,last.mixed);
    const [dom,usd,fx]=scenarios[scenario];
    return `<section class="surface journey"><h2>${T('Seu perfil de aprendizagem','Your learning profile')}</h2><form id="education-profile">
    ${questions.map(([title,...items],i)=>`<label class="field">${title}<select required name="q${i}"><option value="">—</option>${items.map((s,j)=>`<option value="${j}" ${picks[i]===j?'selected':''}>${s}</option>`).join('')}</select></label>`).join('')}<button class="btn">${T('Ver diagnóstico','View assessment')}</button></form>
    ${diagnosis?`<div class="result" role="status"><strong>${names()[diagnosis.level]}</strong><p>${T('A resposta de nível mais inicial define o ponto de partida da trilha.','The lowest readiness answer sets your learning starting point.')}
    ${diagnosis.reserveWarning?T('Sem reserva de emergência declarada. Comece pelo conceito de liquidez.','No emergency savings declared. Start with the concept of liquidity.'):''}</p><button class="tab" data-apply-profile>${T('Aplicar à minha jornada','Apply to my journey')}</button></div>`:''}</section>
    <section class="surface journey"><h2>${T('Dez anos em três alocações','Ten years across three allocations')}</h2><form id="decade"><label class="field">${T('Aporte inicial FICTÍCIO (BRL)','FICTIONAL opening amount (BRL)')}<input required type="number" name="value" min=".01" max="100000000" step=".01" value="${value}"></label>
    <label class="field">${T('Proporção inicial BRL / USD','Opening BRL / USD weights')}<select name="ratio">${[3000,5000,7000].map(r=>`<option value="${r}" ${r===ratio?'selected':''}>${r/100}% / ${100-r/100}%</option>`).join('')}</select></label>
    <label class="field">${T('Cenário FICTÍCIO','FICTIONAL scenario')}<select name="scenario">${Object.keys(scenarios).map((s,i)=>`<option value="${s}" ${s===scenario?'selected':''}>${[T('Base didática','Teaching baseline'),T('Estresse cambial BRL','BRL currency stress'),T('Queda internacional e valorização do real','International decline and BRL appreciation')][i]}</option>`).join('')}</select></label><button class="btn">${T('Comparar','Compare')}</button></form>
    <p>${T('Hipóteses anuais fixas','Fixed annual assumptions')} · BRL ${dom/100}% · USD ${usd/100}% · FX ${fx/100}%. ${T('Sem taxas, novos aportes ou rebalanceamento. Valores nominais em reais, arredondados ao centavo por parcela e ano.','No fees, new deposits or rebalancing. Nominal BRL, rounded to cents per sleeve each year.')}</p>
    <h3>${T('Saldo no ano 10','Year 10 balance')}</h3>${['brl','usd','mixed'].map((k,i)=>`<label class="allocation">${['100% BRL','100% USD',T('Mista','Mixed')][i]} <meter min="0" max="${max}" value="${last[k]}"></meter> ${fmt(last[k]/100)}</label>`).join('')}
    <p>${T('Dividir a exposição reduz o impacto de uma queda isolada. Se as duas parcelas caírem, a carteira mista também perde.','Splitting exposure softens a decline in one sleeve. If both decline, the mixed portfolio loses value too.')}</p>
    <div class="table-wrap"><table class="data-table"><caption>${T('Trajetória em BRL','Path in BRL')}</caption><thead><tr><th>${T('Ano','Year')}</th><th>100% BRL</th><th>100% USD</th><th>${T('Mista','Mixed')}</th></tr></thead><tbody>${rows.map(r=>`<tr><th>${r.year}</th>${[r.brl,r.usd,r.mixed].map(c=>`<td>${fmt(c/100)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
  }
  function submit(e) {
    if (!['education-profile','decade'].includes(e.target.id)) return false;
    e.preventDefault(); const data=new FormData(e.target);
    if(e.target.id==='decade'){value=Number(data.get('value'));ratio=Number(data.get('ratio'));scenario=data.get('scenario');}
    else {picks=Array.from({length:4},(_,i)=>Number(data.get('q'+i)));diagnosis=educationProfile(picks);}
    render();return true;
  }
  return {view,submit,apply(){if(diagnosis) apply({riskProfile:diagnosis.riskProfile,personaId:diagnosis.personaId});}};
}
const points={
  cota:[['participação','participation'],['fundo ou estrutura','fund or structure'],['risco de perda','risk of loss']],
  token:[['token digital','digital token'],['direito registrado','recorded right'],['regras e documentos','rules and documents']],
  wallet:[['chave da carteira','wallet key'],['assinatura','signature'],['proteção da chave','key protection']],
  record:[['registro na rede','network record'],['evento de transferência','transfer event'],['conferência documental','document checks']],
  risk:[['risco do ativo ou câmbio','asset or FX risk'],['diversificação','diversification'],['perdas possíveis','possible losses']]
};
const analogies={
  cota:{
    adult:['Uma fração de uma loja dá participação no negócio. O caixa da loja pode cair.','A fraction of a shop gives you a stake in the business. Its cash balance can fall.'],
    teen:['Se a turma divide uma barraca da feira em dez partes, sua parte continua sendo uma em dez mesmo que a feira dê prejuízo.','If your class splits a fair stall ten ways, you still own one tenth even if the stall loses money.'],
    parent:['Duas cotas de um fundo da família representam duas partes. O orçamento deve comportar uma possível perda.','Two shares in a family fund represent two portions. The household budget must allow for a possible loss.']},
  token:{
    adult:['Um ingresso digital registra a entrada. O regulamento diz onde você pode sentar.','A digital ticket records admission. The terms say where you can sit.'],
    teen:['O ingresso digital da festa da escola registra seu acesso. As regras da festa dizem se pode passá-lo a outra pessoa.','A digital school dance ticket records access. The event rules say whether you can pass it on.'],
    parent:['Uma credencial digital registra a inscrição da família. O contrato descreve os direitos de cada pessoa.','A digital pass records family enrollment. The agreement describes each person’s rights.']},
  wallet:{
    adult:['A chave autoriza a assinatura, como o acesso ao aplicativo do banco. Confira o destino antes de assinar.','The key authorizes a signature, like access to your bank app. Check the destination before signing.'],
    teen:['A chave do armário dá acesso ao conteúdo. Na carteira digital, a chave permite assinar. Quem a recebe pode agir em seu lugar.','A locker key opens the locker. A wallet key lets you sign. Someone who gets it could act in your place.'],
    parent:['Assim como a senha do orçamento familiar, a chave deve ficar protegida. Confira o efeito de cada assinatura.','Like the household budget password, the key needs protection. Check what each signature allows.']},
  record:{
    adult:['O rastreio registra a entrega de uma caixa. A nota e o conteúdo precisam de conferência separada.','Tracking records a box being delivered. The invoice and contents need a separate check.'],
    teen:['O placar registra um gol. Para saber se o jogo valeu no campeonato, consulte o regulamento.','The scoreboard records a goal. To know whether the match counted, check the tournament rules.'],
    parent:['O protocolo escolar registra a entrega dos papéis. A família ainda precisa conferir o parecer da escola.','A school receipt records that papers arrived. The family still needs to check the school’s decision.']},
  risk:{
    adult:['Se o ativo em dólar cai e o real sobe, as duas mudanças reduzem o valor dessa parte em reais.','If the dollar asset falls and the real strengthens, both changes reduce that sleeve’s BRL value.'],
    teen:['Dividir o dinheiro da viagem em duas moedas muda qual parte sente a oscilação. As duas partes ainda podem perder poder de compra.','Splitting trip money across two currencies changes which part feels a swing. Both parts can still lose purchasing power.'],
    parent:['Dividir a reserva de uma viagem familiar reduz dependência de uma moeda. O ativo e o câmbio ainda podem cair juntos.','Splitting a family travel budget reduces dependence on one currency. Asset and exchange values can still fall together.']}
};
export function lessonGap(T,id,metric,profile) {
  if(!metric || metric.status==='understood') return '';
  const missing=metric.missing.map(i=>T(...points[id][i])).join(', ');
  return T(...analogies[id][profile])+ ' '+(missing?T('Inclua na resposta','Include in your answer')+' · '+missing:T('Reveja a afirmação de garantia.','Revisit the claim of a guarantee.'));
}

import {fixtures,docTypes,createCase,validateIdentity,uploadDocument,confirmDocument,submitCase,vaultView,askVault,reviewCase} from './kyc-vault.js';

export function kycJourney({T,esc,getContext,switchInvestor,project,onSubmitted,onReviewed,render,storage}) {
  let cases={},step=0,started=0,answer=null,feedback='',selected=null;
  try {cases=JSON.parse(storage?.getItem('damlu-fictional-cases-v1'))||{};} catch {}
  const drafts={};
  const labels=()=>({registration:T('Ficha cadastral','Registration form'),address:T('Comprovante de endereço','Address proof'),funds:T('Declaração de origem dos recursos','Source of funds declaration')});
  const statusText=s=>({not_started:T('Em preparação','Draft'),pending_review:T('Elegibilidade pendente de revisão humana','Eligibility pending human review'),needs_documents:T('Reenvio solicitado','Replacement requested'),approved:T('Aprovado pelo analista','Approved by analyst'),rejected:T('Rejeitado pelo analista','Rejected by analyst'),quarantine:T('Quarentena','Quarantine'),validated:T('Validado','Validated'),flagged:T('Vencido ou ilegível','Expired or illegible')})[s];
  const options=(pairs,value)=>pairs.map(([k,v])=>`<option value="${esc(k)}" ${k===value?'selected':''}>${esc(v)}</option>`).join('');
  const field=(name,title,body)=>`<label class="field">${title}<select name="${name}">${body}</select></label>`;
  const input=(name,title,value,type='text')=>`<label class="field">${title}<input required type="${type}" name="${name}" value="${esc(value)}"></label>`;
  const button=(id,title)=>`<button type="submit" class="btn" name="action" value="${id}">${title}</button>`;
  const sourceOptions=()=>[['salary',T('Salário','Salary')],['savings',T('Poupança','Savings')],['business',T('Empresa','Business')]];
  const demoTag=()=>T('FICTÍCIO','FICTIONAL');
  function save(c) {
    cases={...cases,[c.investorRef]:c};
    try {storage?.setItem('damlu-fictional-cases-v1',JSON.stringify(cases));} catch {}
    project(c);
  }
  function clock() {return Math.max(0,Math.floor((Date.now()-started)/1000));}
  function investor() {
    if (!started) started=Date.now();
    const id=getContext().investorRef,c=cases[id]||createCase(id),f=fixtures[id],d=drafts[id]||f;
    const names=labels();
    let content='';
    if (c.status==='not_started'||c.status==='needs_documents') {
      const index=c.status==='needs_documents'?docTypes.indexOf(c.requested)+1:step;
      const type=docTypes[index-1],doc=c.documents[type];
      const stages=[T('Identificação','Identity'),...Object.values(names),T('Conferência','Review')];
      content=`<progress max="5" value="${index+1}"></progress><h2>${index+1}/5 · ${stages[index]}</h2>`;
      if (!index) content+=input('cpf',T('CPF sintético · distinguir cadastros','Synthetic CPF · distinguish applications'),d.cpf)+input('cep',T('CEP fictício · conferir endereço','Fictional postal code · verify address'),d.cep)+input('birth',T('Nascimento · verificar maioridade','Birth date · check legal age'),d.birth,'date')+field('country',T('Residência fiscal · definir jurisdição','Tax residence · determine jurisdiction'),options([['BR',T('Brasil','Brazil')],['PT','Portugal']],d.country))+field('source',T('Origem dos recursos · verificar consistência','Source of funds · check consistency'),options(sourceOptions(),d.source))+button('identity',T('Conferir dados','Check details'));
      else if(type) {
        const value=type==='registration'?f.name:type==='address'?d.cep:d.source;
        content+=`<p>${T('Anexo simulado para confrontar a declaração com o documento.','Simulated attachment to cross-check the declaration.')} ${doc?esc(doc.id)+' · '+statusText(doc.status):''}</p>`;
        if (!doc || c.status==='needs_documents' && doc.version<=c.requestedVersion) {
          content+=field('file',T('Arquivo de teste','Test file'),options([['pdf','PDF · 24 KB'],['png','PNG · 24 KB'],['exe',T('Extensão inválida','Invalid extension')],['large','PDF · 3 MB']], 'pdf'))+button('upload',T('Simular anexo em quarentena','Simulate quarantined upload'));
        } else if(doc.status==='quarantine') {
          content+=`<p>${T('OCR simulado. Compare o campo extraído com sua declaração.','Simulated OCR. Compare the extracted field with your declaration.')}</p>`+
            (type==='funds'?field('ocr',names[type],options(sourceOptions(),value)):input('ocr',names[type],value))+button('confirm',T('Confirmar extração','Confirm extraction'));
        } else content+=button('replace',T('Corrigir anexo','Correct attachment'))+button(c.status==='needs_documents'?'submit':'next',T('Continuar','Continue'));
      } else content+=`<ul>${docTypes.map(t=>`<li>${names[t]} · ${statusText(c.documents[t].status)} · v${esc(c.documents[t].version)}</li>`).join('')}</ul>`+button('submit',T('Enviar para revisão humana','Submit for human review'));
      if(index>0 && c.status==='not_started') content+=button('back',T('Voltar','Back'));
    } else content=`<h2>${T('Verificações automáticas concluídas','Automated checks completed')}</h2><p role="status">${statusText(c.status)}</p>`;
    const last=c.audit.at(-1);
    return `<section class="surface journey"><h1>${T('Cadastro com revisão humana','Human-reviewed onboarding')}</h1><p>${demoTag()} · ${T('Tempo de cadastro','Application time')} <span id="${c.status==='not_started'?'kyc-elapsed':'kyc-finished'}">${esc(c.elapsedSeconds??clock())}</span> s</p>
      <div class="button-row">${Object.entries(fixtures).map(([k,v])=>`<button class="tab" data-fixture="${k}">${v.name} · ${demoTag()}</button>`).join('')}</div>
      <h3>${f.name} · ${demoTag()}</h3><p>${T('Data de referência da simulação: 29/11/2026. Use apenas dados de teste.','Simulation reference date: 2026-11-29. Use test data only.')}</p>${last?`<p>${esc(last.reason)} · ${names[last.documentType]||statusText(c.status)}</p>`:''}
      <form id="kyc-case">${content}</form><p role="alert">${esc(feedback)}</p></section>`;
  }
  function analyst() {
    const ctx=getContext(), queue=Object.values(cases).filter(c=>vaultView(ctx,c).status==='ok');
    const c=queue.find(c=>c.id===selected)||queue[0];
    if (!c) return `<section class="surface"><h1>${T('Fila de casos KYC','KYC case queue')}</h1><p>${T('Fila vazia. Envie um cadastro fictício pelo perfil Iniciante.','Empty queue. Submit a fictional application from the Beginner profile.')}</p></section>`;
    const view=vaultView(ctx,c),names=labels();
    return `<section class="surface journey"><h1>${T('Cofre do analista','Analyst vault')}</h1><label class="field">${T('Fila atribuída','Assigned queue')}<select id="case-select">${options(queue.map(c=>[c.id,c.id+' · '+statusText(c.status)]),c.id)}</select></label>
    <h2>${T('Dossiê e checklist','Dossier and checklist')} · ${demoTag()}</h2><ul>${view.docs.map(d=>`<li>${names[d.type]} · ${esc(d.type==='funds'?sourceOptions().find(([key])=>key===d.value)?.[1]:d.value)} · ${esc(d.mime)} · ${esc(d.size)} B · ${statusText(d.status)} · ${esc(d.id)}</li>`).join('')}</ul>
    <form id="vault-query">${input('question',T('Pergunte sobre a origem ou as pendências','Ask about funds or missing documents'),'')}${button('ask',T('Consultar','Ask'))}</form>
    ${answer?`<p role="status">${esc(answer.text)} ${answer.sources.map(esc).join(' · ')}</p>`:''}
    <h2>${T('Parecer assistido','Assisted review')}</h2><dl>
    <dt>${T('Consistência','Consistency')}</dt><dd>${T('Campos declarados confrontados com OCR confirmado.','Declared fields cross-checked against confirmed OCR.')}</dd>
    <dt>${T('Lacunas documentais','Document gaps')}</dt><dd>${view.gaps.map(esc).join(', ')||T('Checklist completo','Checklist complete')}</dd>
    <dt>${T('Fontes públicas fictícias','Fictional public sources')}</dt><dd>${view.matches.map(m=>esc(m.id)+' · '+(m.type==='pep'?T('Homônimo PEP','PEP namesake'):T('Origem a esclarecer','Origin needs clarification'))).join(', ')||T('Sem correspondência na fixture','No fixture match')}</dd>
    <dt>${T('Atenção sugerida','Suggested attention')}</dt><dd>${({routine:T('Habitual','Routine'),enhanced:T('Diligência reforçada','Enhanced diligence'),document:T('Conferência documental','Document review')})[view.attention]}</dd></dl>
    <strong>${T('Decisão exclusiva do analista humano','Human analyst alone decides')}</strong>
    ${c.status==='pending_review'?`<form id="case-review" data-revision="${esc(c.revision)}">${input('reason',T('Justificativa fictícia (5–160 caracteres)','Fictional rationale (5–160 characters)'),'')}${field('documentType',T('Documento para reenvio','Document to replace'),options(Object.entries(names),'address'))}<div class="button-row">${button('approved',T('Aprovar elegibilidade','Approve eligibility'))}${button('needs_documents',T('Solicitar reenvio','Request replacement'))}${button('rejected',T('Rejeitar','Reject'))}</div></form>`:''}
    <p role="alert">${esc(feedback)}</p><ol>${c.audit.map(e=>`<li>${esc(e.at)} · ${esc(e.actorId)} · ${statusText(e.status)} · ${esc(e.reason)}</li>`).join('')}</ol>
    ${c.eligibility?`<code>${esc(JSON.stringify(c.eligibility))}</code>`:''}</section>`;
  }
  function choose(id) {switchInvestor(id);step=0;started=Date.now();feedback='';render();}
  function select(id) {selected=id;answer=null;feedback='';render();}
  function submit(e) {
    const form=e.target;
    if (!['kyc-case','vault-query','case-review'].includes(form.id)) return false;
    e.preventDefault();
    const ctx=getContext(),data=Object.fromEntries(new FormData(form)),action=e.submitter?.value;
    feedback='';
    try {
      if(form.id==='kyc-case') {
        const id=ctx.investorRef,c=cases[id]||createCase(id), d=drafts[id]||{...fixtures[id],country:c.jurisdictionCode,cep:c.documents.address?.value||fixtures[id].cep,source:c.documents.funds?.value||fixtures[id].source};
        const type=c.status==='needs_documents'?c.requested:docTypes[step-1];
        if(action==='identity') {
          const errors=validateIdentity(data);
          if(data.cpf!==fixtures[id].cpf && !errors.includes('cpf'))errors.push('cpf');
          if(errors.length) feedback=errors.includes('minor')?T('Menor de 18 anos. Procure representação legal.','Under 18. Seek legal representation.'):T('Revise os campos','Review fields')+' · '+errors.join(', ');
          else if(!/^00000-\d{3}$/.test(data.cep)) feedback=T('Use o prefixo 00000 do CEP fictício.','Use the fictional postal code prefix 00000.');
          else {drafts[id]=data;step++;}
        } else if(action==='upload') {
          save(uploadDocument(ctx,c,type,{extension:data.file==='large'?'pdf':data.file,mime:data.file==='png'?'image/png':'application/pdf',size:data.file==='large'?3000000:24000,quality:id==='bruno'&&type==='address'&&!c.documents.address?'expired':'clear'}));
        } else if(action==='confirm') save(confirmDocument(ctx,c,type,data.ocr));
        else if(action==='replace') save(uploadDocument(ctx,c,type,{extension:'pdf',mime:'application/pdf',size:24000}));
        else if(action==='back') step--;
        else if(action==='next') step++;
        else if(action==='submit') {const submitted={...submitCase(ctx,c,d),elapsedSeconds:clock()};save(submitted);onSubmitted?.(submitted,d);}
      } else {
        const c=Object.values(cases).find(c=>c.id===document.querySelector('#case-select')?.value);
        if(form.id==='vault-query') answer=askVault(ctx,c,data.question,ctx.lang);
        else {const reviewed=reviewCase(ctx,c,{...data,status:action,expectedRevision:Number(form.dataset.revision)});save(reviewed);onReviewed?.(reviewed,{...data,status:action,expectedRevision:c.revision});}
      }
    } catch {feedback=T('Confira formato, tamanho, campos confirmados e pendências antes de continuar. Decisões exigem justificativa.','Check format, size, confirmed fields and open issues. Decisions require a rationale.');}
    render();return true;
  }
  return {investor,analyst,choose,select,submit,clock,caseFor:id=>cases[id],clearMessages(){answer=null;feedback='';},reset(){answer=null;feedback='';selected=null;step=0;}};
}

import Vapi from "../vapi-sdk.js";
import { evaluateConcept } from "../learning.js";
import { createVoiceLearning, ingestVoiceTranscript } from "../voice-learning.js";
import { startLinaSession } from "../vapi-session.js";
import { voiceFailureMessage, voiceFailureCode } from "../voice-errors.js";

export function createEducationPage({ app, $, T, image, heading, esc, toast, shell }) {
  const state = {
    profile: "adult",
    eduStage: "pre",
    lesson: 0,
    pre: {},
    post: {},
    feedback: "",
    voiceTranscript: "",
    voiceLearning: createVoiceLearning(),
    voiceStatus: "idle",
    voiceError: "",
    voiceDiagnostic: ""
  };
  const lessons = [
    { id: "cota", icon: "◈", pt: { title: "O que é uma cota?", intro: "Uma cota representa uma fração de participação em um fundo ou estrutura. Os direitos exatos dependem dos documentos do produto.", analogy: "Pense em uma pizza dividida em fatias: a cota é sua fatia, mas o cardápio de regras diz o que cada fatia permite.", example: "Se um fundo emite 100 cotas e você tem 2, possui 2 cotas; isso não garante 2% de lucro.", question: "Explique com suas palavras o que uma cota representa e o que ela não garante.", help: "Uma cota é participação; não é promessa de retorno.", keywords: ["particip", "parte", "fatia", "fundo", "lucro", "retorno"] }, en: { title: "What is a share?", intro: "A share represents a portion of a fund or structure. Its exact rights depend on the product documents.", analogy: "Think of a pizza cut into slices: the share is your slice, while the rulebook explains what that slice allows.", example: "If a fund has 100 shares and you hold 2, you own 2 shares; this does not guarantee a profit.", question: "In your own words, what does a share represent and what does it not guarantee?", help: "A share means participation; it is not a promise of returns.", keywords: ["part", "share", "fund", "profit", "return"] } },
    { id: "token", icon: "◇", pt: { title: "O que é tokenização?", intro: "Tokenização é representar um direito ou registro com um token digital. O token não substitui os documentos e regras.", analogy: "É como um ingresso digital: o QR code ajuda a registrar e verificar, mas as condições do evento continuam valendo.", example: "Uma cota tokenizada pode ter transferência registrada na rede, mas pode estar sujeita a restrições.", question: "O que o token registra e o que ele não garante sozinho?", help: "O token registra; direitos e garantias dependem das regras.", keywords: ["registro", "digital", "direito", "garant", "regra", "documento"] }, en: { title: "What is tokenization?", intro: "Tokenization represents a right or record with a digital token. It does not replace the legal documents.", analogy: "Like a digital ticket: the QR code helps verify it, while the event rules still apply.", example: "A tokenized share can have transfers recorded on a network, subject to restrictions.", question: "What does a token record, and what can it not guarantee by itself?", help: "It records a claim; rights depend on the rules.", keywords: ["record", "digital", "right", "guarantee", "rule", "document"] } },
    { id: "wallet", icon: "▣", pt: { title: "Para que serve a carteira?", intro: "A carteira ajuda a controlar as chaves usadas para assinar ações sobre tokens. Ela não é o investimento em si.", analogy: "É como uma chave de acesso ao armário: guardar a chave é diferente de saber o valor do que está dentro.", example: "Você pode ver o token na carteira; uma transferência pode exigir elegibilidade e assinatura.", question: "Por que proteger a carteira e conferir o que você assina?", help: "A carteira controla assinaturas; nunca compartilhe chaves.", keywords: ["chave", "assin", "acesso", "proteg", "transfer"] }, en: { title: "What is a wallet for?", intro: "A wallet helps control the keys used to sign token actions. It is not the investment itself.", analogy: "Like a locker key: keeping the key safe differs from valuing what is inside.", example: "You may see a token in a wallet; a transfer can still require eligibility and a signature.", question: "Why should you protect the wallet and review what you sign?", help: "A wallet controls signatures; never share keys.", keywords: ["key", "sign", "access", "protect", "transfer"] } },
    { id: "record", icon: "▤", pt: { title: "O que o registro mostra?", intro: "O registro mostra eventos como emissão e transferência; ele não prova, sozinho, a qualidade do ativo.", analogy: "Como o rastreio de uma encomenda: indica por onde passou, mas não diz se o conteúdo está em bom estado.", example: "Um evento na rede pode mostrar uma transferência; o extrato e os documentos explicam o contexto.", question: "O que uma transação registrada prova e o que ainda precisa ser conferido?", help: "O registro comprova um evento; valor e direitos exigem outras fontes.", keywords: ["evento", "transfer", "prova", "confer", "document", "rede"] }, en: { title: "What does a record show?", intro: "A record shows events such as issuance and transfers; by itself it does not prove asset quality.", analogy: "Like parcel tracking: it shows where the parcel went, not whether its contents are sound.", example: "A network event may show a transfer; statements and documents add context.", question: "What does a recorded transaction prove, and what still needs checking?", help: "It proves an event; value and rights need other sources.", keywords: ["event", "transfer", "prove", "check", "document", "network"] } },
    { id: "risk", icon: "⚑", pt: { title: "Onde está o risco?", intro: "O valor pode cair por mudanças do ativo ou do câmbio. Também há risco de liquidez, contraparte e operação.", analogy: "Uma viagem com várias conexões: não basta olhar o destino; cada etapa pode atrasar ou falhar.", example: "Dividir recursos entre moedas e ativos reduz concentração, mas não elimina perdas.", question: "Cite dois riscos e explique por que diversificar pode ajudar sem garantir lucro.", help: "Ativo, câmbio, liquidez e operação podem causar perda.", keywords: ["perd", "câmbio", "ativo", "divers", "garant", "liquid"] }, en: { title: "Where is the risk?", intro: "Value can fall because of the asset or FX. There are also liquidity, counterparty and operational risks.", analogy: "A trip with connections: each leg can be delayed even if the destination looks good.", example: "Splitting across currencies and assets reduces concentration, but cannot remove losses.", question: "Name two risks and explain why diversification can help without guaranteeing a profit.", help: "Asset, FX, liquidity and operations can cause loss.", keywords: ["loss", "fx", "asset", "divers", "guarantee", "liquid"] } }
  ];

  function score(text, lesson) {
    return evaluateConcept(lesson.id, text, app.lang).score;
  }

  function learningMetrics() {
    const voice = state.voiceLearning.metrics;
    const needsReview = lessons.filter((l) => voice[l.id] && voice[l.id].status !== "understood");
    return `<div style="margin-top:17px"><b>${T("Métricas por lição", "Metrics by lesson")}</b><div class="table-wrap"><table class="data-table"><thead><tr><th>${T("Conceito", "Concept")}</th><th>${T("Antes", "Before")}</th><th>${T("Depois", "After")}</th><th>${T("Conversa", "Conversation")}</th></tr></thead><tbody>${lessons.map((l) => `<tr><td>${l[app.lang].title}</td><td>${state.pre[l.id] ?? "—"}${l.id in state.pre ? "%" : ""}</td><td>${state.post[l.id] ?? "—"}${l.id in state.post ? "%" : ""}</td><td>${voice[l.id] ? `${voice[l.id].score}% · ${voice[l.id].status === "understood" ? T("Compreendido", "Understood") : T("Revisar", "Review")}` : "—"}</td></tr>`).join("")}</tbody></table></div>${needsReview.length ? `<div class="result warn"><strong>${T("Conceitos para revisar na conversa", "Concepts to revisit in the conversation")}</strong><p>${needsReview.map((l) => l[app.lang].title).join(" · ")}</p></div>` : ""}<p class="tiny">${T("A avaliação usa apenas falas finais do usuário transcritas pela Vapi; é indicativa e pode errar.", "Assessment uses only final user speech transcribed by Vapi; it is indicative and may be wrong.")}</p></div>`;
  }
  let vapiClient = null;

  function voiceClient() {
    if (vapiClient) return vapiClient;
    vapiClient = new Vapi(window.DAMLU_VAPI.publicKey);
    vapiClient.on("call-start", () => {
      state.voiceStatus = "live";
      state.voiceError = "";
      if (app.page === "education") shell();
    });
    vapiClient.on("call-end", () => {
      if (state.voiceStatus !== "error") state.voiceStatus = "idle";
      if (app.page === "education") shell();
    });
    vapiClient.on("message", (message) => {
      const updated = ingestVoiceTranscript(state.voiceLearning, message, app.lang);
      if (updated !== state.voiceLearning) {
        state.voiceLearning = updated;
        if (message?.role === "user") state.voiceTranscript = updated.turns.at(-1)?.text || "";
        if (app.page === "education" || app.page === "home") shell();
      }
    });
    vapiClient.on("call-start-failed", (failure) => {
      state.voiceStatus = "error";
      state.voiceError = voiceFailureMessage(failure, app.lang);
      state.voiceDiagnostic = voiceFailureCode(failure);
      if (app.page === "education") shell();
    });
    vapiClient.on("error", (error) => {
      console.error("Vapi call error", error);
      state.voiceStatus = "error";
      state.voiceError = voiceFailureMessage(error, app.lang);
      state.voiceDiagnostic = voiceFailureCode(error);
      if (app.page === "education") shell();
    });
    return vapiClient;
  }
  async function startVapi() {
    const config = window.DAMLU_VAPI;
    if (!config?.publicKey || !config?.assistantId) {
      toast(T("Voz indisponível: configuração pendente.", "Voice unavailable: setup pending."));
      return;
    }
    if (state.voiceStatus === "connecting" || state.voiceStatus === "live") return;
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      state.voiceStatus = "error";
      state.voiceError = T("Este navegador não oferece acesso seguro ao microfone. Abra o endereço no Chrome ou Edge.", "This browser does not provide secure microphone access. Open the address in Chrome or Edge.");
      shell();
      return;
    }
    state.voiceLearning = { ...state.voiceLearning, focus: lessons[state.lesson].id };
    state.voiceStatus = "connecting";
    state.voiceError = "";
    state.voiceDiagnostic = "";
    shell();
    try {
      const call = await startLinaSession(voiceClient(), config.assistantId, app.lang, state.profile, lessons[state.lesson].id);
      if (!call) {
        if (state.voiceStatus === "connecting") {
          state.voiceStatus = "error";
          state.voiceError = voiceFailureMessage({}, app.lang);
          if (app.page === "education") shell();
        }
        return;
      }
      const actualVoice = call?.assistant?.voice?.voiceId;
      if (actualVoice && String(actualVoice).toLowerCase() !== "clara") {
        vapiClient?.stop();
        state.voiceStatus = "error";
        state.voiceError = T("A Vapi retornou outra voz. A chamada foi encerrada para evitar a voz masculina.", "Vapi returned a different voice. The call was ended to avoid the masculine voice.");
        if (app.page === "education") shell();
      }
    } catch (error) {
      console.error("Vapi start error", error);
      state.voiceStatus = "error";
      state.voiceError = voiceFailureMessage(error, app.lang);
      state.voiceDiagnostic = voiceFailureCode(error);
      if (app.page === "education") shell();
    }
  }

  function stopVapi() {
    if (state.voiceStatus !== "live") return;
    vapiClient?.stop();
    state.voiceStatus = "idle";
    if (app.page === "education") shell();
  }

  function render() {
    const lesson = lessons[state.lesson];
    const data = lesson[app.lang];
    const completed = completedLessons();
    const stage = state.eduStage;
    const profileNames = { adult: T("Adulto iniciante", "First-time adult"), teen: T("Adolescente", "Teen"), parent: T("Responsável familiar", "Parent or guardian") };
    return `${heading(T("EDUCAÇÃO", "LEARNING"), T("Aprender é o primeiro passo.", "Understanding comes first."), T("Cinco conceitos, exemplos do cotidiano e uma explicação que muda conforme suas dúvidas.", "Five concepts, everyday examples, and explanations that adapt to your questions."), "explicando")}<div class="split"><div class="surface"><div class="scenario-head"><span class="pill">${T("Lição", "Lesson")} ${state.lesson + 1} / 5</span><span class="tiny">${T("Meta: até 15 minutos", "Goal: within 15 minutes")}</span></div><div class="progress" style="margin:13px 0 23px"><span style="width:${Math.max(7, completed / 5 * 100)}%"></span></div><div class="tabs">${lessons.map((l, i) => `<button class="tab ${i === state.lesson ? "active" : ""}" data-lesson="${i}">${i + 1}. ${l[app.lang].title}</button>`).join("")}</div><div class="lesson-top"><span class="lesson-num">${lesson.icon}</span><div><div class="eyebrow">${stage === "pre" ? T("ANTES DA LIÇÃO", "BEFORE THE LESSON") : stage === "post" ? T("DEPOIS DA LIÇÃO", "AFTER THE LESSON") : T("EXPLICAÇÃO", "EXPLANATION")}</div><h2 style="font-size:1.8rem;margin:4px 0">${data.title}</h2></div></div>${stage === "learn" || stage === "complete" ? `<p style="margin-top:22px">${data.intro}</p><div class="quote">“${data.analogy}”</div><p style="margin-top:17px"><b>${T("Exemplo:", "Example:")}</b> ${data.example}</p><div class="callout">${T("Perfil escolhido:", "Chosen profile:")} <b>${profileNames[state.profile]}</b>. ${state.profile === "teen" ? T("Imagine dividir um projeto da escola em partes: o registro mostra quem tem cada parte, mas não promete que o projeto vai dar lucro.", "Imagine splitting a school project into shares: the record shows ownership, but does not promise profit.") : state.profile === "parent" ? T("Antes de decidir pela família, confira direitos, custos e riscos nos documentos.", "Before making a family decision, review rights, costs and risks in the documents.") : T("Você pode avançar no seu ritmo e voltar a qualquer conceito.", "Move at your own pace and revisit any concept.")}</div>` : ""}${stage === "pre" || stage === "post" ? `<div class="field"><label for="lesson-answer">${data.question}</label><textarea id="lesson-answer" placeholder="${T("Responda com suas palavras...", "Answer in your own words...")}"></textarea></div><div class="button-row"><button class="btn" data-action="check-lesson">${T("Verificar resposta", "Check answer")} ↗</button><button class="btn outline" data-action="dictate-answer">${T("Falar resposta", "Dictate answer")} ◉</button></div>` : ""}${stage === "learn" ? `<div class="button-row"><button class="btn" data-action="to-post">${T("Agora quero explicar", "Let me explain it now")} ↗</button><button class="btn outline" data-action="start-vapi">${T("Ouvir e conversar com a Lina", "Listen and talk with Lina")}</button></div>` : ""}${state.feedback ? `<div class="result ${state.feedback.startsWith("✓") ? "" : "warn"}" role="status">${esc(state.feedback)}</div>` : ""}${stage === "complete" ? `<div class="button-row"><button class="btn" data-action="next-lesson">${state.lesson === 4 ? T("Ver meu resultado", "See my results") : T("Próxima lição", "Next lesson")} ↗</button></div>` : ""}</div><div><div class="surface"><div class="eyebrow">${T("AJUSTE SUA EXPERIÊNCIA", "MAKE IT YOURS")}</div><div class="field"><label for="profile">${T("Para quem a Lina está explicando?", "Who is Lina speaking to?")}</label><select id="profile"><option value="adult" ${state.profile === "adult" ? "selected" : ""}>${profileNames.adult}</option><option value="teen" ${state.profile === "teen" ? "selected" : ""}>${profileNames.teen}</option><option value="parent" ${state.profile === "parent" ? "selected" : ""}>${profileNames.parent}</option></select></div><div class="lina-panel"><img src="${image("pensando")}" alt="Lina"><div><b>${T("Seu mapa de compreensão", "Your learning map")}</b><p class="tiny">${T("Pré e pós avaliação por conceito. Revise o que ainda não ficou claro.", "Before/after checks by concept. Review what is not clear yet.")}</p></div></div><div class="badge-list" style="margin-top:15px">${lessons.map((l) => `<span class="concept-badge ${state.post[l.id] >= 68 || state.voiceLearning.metrics[l.id]?.status === "understood" ? "good" : l.id in state.post || l.id in state.voiceLearning.metrics ? "review" : ""}">${l[app.lang].title} ${state.post[l.id] >= 68 || state.voiceLearning.metrics[l.id]?.status === "understood" ? "✓" : l.id in state.post || l.id in state.voiceLearning.metrics ? "↺" : "·"}</span>`).join("")}</div>${state.voiceTranscript ? `<div class="result"><b>${T("Última fala transcrita", "Latest transcribed speech")}</b><p>${esc(state.voiceTranscript)}</p><button class="btn light" data-action="use-transcript">${T("Usar como resposta da lição", "Use as lesson answer")}</button></div>` : ""}${learningMetrics()}<div class="tiny" style="margin-top:12px">${T("Avaliação automática demonstrativa por critérios de conceito e risco; confirme o resultado com pessoas.", "Demo automated assessment using concept and risk criteria; validate results with people.")}</div><div style="margin-top:16px;border-top:1px solid var(--line);padding-top:14px"><b>${T("Conversa com a Lina", "Talk with Lina")}</b><p class="tiny">${T("A Lina se apresenta, faz perguntas e usa suas respostas transcritas para atualizar o mapa de aprendizagem. O áudio é processado pela Vapi. Use dados fictícios.", "Lina introduces herself, asks questions and uses your transcribed answers to update the learning map. Audio is processed by Vapi. Use fictional data.")}</p><div class="voice-controls"><button class="btn outline" data-action="${state.voiceStatus === "live" ? "stop-vapi" : "start-vapi"}" ${state.voiceStatus === "connecting" || !window.DAMLU_VAPI?.publicKey || !window.DAMLU_VAPI?.assistantId ? "disabled" : ""}>${state.voiceStatus === "live" ? T("Encerrar conversa", "End conversation") : state.voiceStatus === "connecting" ? T("Conectando…", "Connecting…") : T("Fale com a Lina", "Talk with Lina")}</button><span class="pill ${state.voiceStatus === "error" ? "orange" : ""}" role="status">${state.voiceStatus === "live" ? T("Conversa em andamento", "Conversation in progress") : state.voiceStatus === "connecting" ? T("Conectando microfone", "Connecting microphone") : state.voiceStatus === "error" ? T("Falha na chamada", "Call failed") : T("Pronta para conversar", "Ready to talk")}</span></div>${state.voiceError ? `<div class="result warn" role="alert">${esc(state.voiceError)}${state.voiceDiagnostic ? `<div class="tiny">${T("Código", "Code")}: ${esc(state.voiceDiagnostic)}</div>` : ""}</div>` : ""}<p class="tiny">${T("Voz solicitada à Vapi: Clara · feminina · PT/EN", "Voice requested from Vapi: Clara · feminine · PT/EN")}</p></div></div><div class="surface" style="margin-top:16px"><h3>${T("Diversificar muda o risco", "Diversification changes risk")}</h3><p>${T("Guardar tudo em uma moeda ou ativo concentra o resultado. Dividir pode reduzir a exposição a uma única queda, mas também pode perder valor.", "Holding everything in one currency or asset concentrates the outcome. Splitting can reduce exposure to a single drop, yet losses remain possible.")}</p><div class="flow-steps"><div class="flow-step"><b>100% BRL</b><small>${T("Risco concentrado no real", "Concentrated BRL risk")}</small></div><div class="flow-step"><b>100% USD</b><small>${T("Risco concentrado no dólar", "Concentrated USD risk")}</small></div><div class="flow-step"><b>50/50</b><small>${T("Risco distribuído, não eliminado", "Risk spread, not removed")}</small></div></div></div></div></div>`;
  }

  function onClick(el) {
    const action = el.dataset.action;
    if (el.dataset.lesson !== void 0) {
      state.lesson = Number(el.dataset.lesson);
      state.eduStage = state.post[lessons[state.lesson].id] !== void 0 ? "learn" : state.pre[lessons[state.lesson].id] !== void 0 ? "learn" : "pre";
      state.feedback = "";
      shell();
      return;
    }
    if (action === "check-lesson") {
      const answer = $("#lesson-answer")?.value.trim();
      if (!answer) {
        toast(T("Escreva uma resposta primeiro.", "Write an answer first."));
        return;
      }
      const l = lessons[state.lesson], points = score(answer, l);
      if (state.eduStage === "pre") {
        state.pre[l.id] = points;
        state.eduStage = "learn";
        state.feedback = T("Resposta inicial registrada. Leia a explicação e tente novamente.", "Initial answer recorded. Read the explanation and try again.");
      } else {
        state.post[l.id] = points;
        state.eduStage = "complete";
        state.feedback = points >= 68 ? T(`✓ Você conectou ideias importantes. Antes: ${state.pre[l.id]}%, agora: ${points}%.`, `✓ You connected key ideas. Before: ${state.pre[l.id]}%, now: ${points}%.`) : T(`Vamos revisar: ${l.pt.help} Antes: ${state.pre[l.id]}%, agora: ${points}%.`, `Let's review: ${l.en.help} Before: ${state.pre[l.id]}%, now: ${points}%.`);
      }
      shell();
      return;
    }
    if (action === "to-post") {
      state.eduStage = "post";
      state.feedback = "";
      shell();
      return;
    }
    if (action === "dictate-answer") {
      const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Recognition) {
        toast(T("Ditado indisponível neste navegador. Digite sua resposta.", "Dictation unavailable in this browser. Type your answer."));
        return;
      }
      window.speechSynthesis?.cancel();
      const recognition = new Recognition();
      recognition.lang = app.lang === "pt" ? "pt-BR" : "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const input = $("#lesson-answer");
        if (input) input.value = event.results[0][0].transcript;
      };
      recognition.onerror = () => toast(T("Não consegui transcrever. Digite sua resposta.", "I could not transcribe. Type your answer."));
      recognition.start();
      return;
    }
    if (action === "use-transcript") {
      const input = $("#lesson-answer");
      if (input) input.value = state.voiceTranscript;
      else toast(T("Abra a pergunta da lição para usar a transcrição.", "Open the lesson question to use the transcript."));
      return;
    }
    if (action === "start-vapi") {
      startVapi();
      return;
    }
    if (action === "stop-vapi") {
      stopVapi();
      return;
    }
    if (action === "next-lesson") {
      if (state.lesson < 4) {
        state.lesson++;
        state.eduStage = state.pre[lessons[state.lesson].id] !== void 0 ? "learn" : "pre";
        state.feedback = "";
        shell();
      } else {
        state.lesson = 0;
        state.eduStage = "learn";
        state.feedback = T("Trilha concluída. Revise os conceitos marcados com ↺.", "Trail completed. Review concepts marked ↺.");
        shell();
        toast(T("Trilha concluída", "Trail complete"));
      }
      return;
    }
    if (action === "speak-lesson") {
      if (!("speechSynthesis" in window)) {
        toast(T("Áudio indisponível neste navegador.", "Audio unavailable in this browser."));
        return;
      }
      speechSynthesis.cancel();
      const l = lessons[state.lesson][app.lang];
      const utterance = new SpeechSynthesisUtterance(`${l.title}. ${l.intro} ${l.analogy}`);
      utterance.lang = app.lang === "pt" ? "pt-BR" : "en-US";
      speechSynthesis.speak(utterance);
      return;
    }
  }

  function onChange(e) {
    if (e.target.id === "profile") {
      state.profile = e.target.value;
      shell();
    }
  }

  function completedLessons() {
    return (new Set([...Object.keys(state.post), ...Object.keys(state.voiceLearning.metrics)])).size;
  }
  return { render, onClick, onChange, completedLessons };
}

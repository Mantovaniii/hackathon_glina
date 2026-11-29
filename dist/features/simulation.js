import { simulate, FEE_SCHEDULE } from "../domain.js";
import { mountLinaGuide } from "../lina-guide.js";

export function createSimulationPage({ app, $, T, fmt, nfmt, heading, esc, toast, shell }) {
  const state = {
    amount: 10200,
    quote: 500,
    sim: null,
    chat: []
  };
  let linaGuide = null;
  let fxGuideOpen = false;

  function render() {
    let s = state.sim;
    let comparisons = [];
    try {
      comparisons = [simulate(state.amount, 500), simulate(state.amount, 550)];
    } catch {
    }
    return `${heading(T("SIMULADOR", "SIMULATOR"), T("Cada etapa. Sem letras miúdas.", "Every step. No fine print."), T("Informe um valor fictício em reais e acompanhe câmbio, IOF, spread, tarifa e cotas.", "Enter a fictional BRL amount and see FX, IOF, spread, fee and shares."), "cofrinho")}<div class="split"><div class="surface"><div class="eyebrow">${T("SEU APORTE FICTÍCIO", "YOUR FICTIONAL CONTRIBUTION")}</div><div class="field"><label for="amount">${T("Quanto você quer simular?", "How much would you like to simulate?")}</label><input id="amount" type="number" min="1" max="100000000" step="0.01" value="${esc(state.amount)}" inputmode="decimal"></div><div class="field"><label for="quote">${T("Cenário de câmbio fictício", "Fictional FX scenario")}</label><select id="quote"><option value="500" ${state.quote === 500 ? "selected" : ""}>A · R$ 5,00 / USD</option><option value="550" ${state.quote === 550 ? "selected" : ""}>B · R$ 5,50 / USD</option></select></div><button class="btn" data-action="simulate">${T("Calcular caminho do dinheiro", "Calculate money path")} ↗</button>${s ? `<div class="flow-steps"><div class="flow-step"><b>${fmt(s.inputBRL)}</b><small>${T("Aporte", "Contribution")}</small></div><div class="flow-step"><b>${fmt(s.afterIofBRL)}</b><small>${T("Após IOF", "After IOF")}</small></div><div class="flow-step"><b>${fmt(s.usdBeforeFee, "USD")}</b><small>${T("Após câmbio", "After FX")}</small></div><div class="flow-step"><b>${nfmt(s.shares)} ${T("cotas", "shares")}</b><small>${T("Resultado", "Result")}</small></div></div><h3>${T("Seu recibo explicado", "Your explained receipt")}</h3><ul class="line-list"><li><span>${T("Aporte", "Contribution")}</span><span>${fmt(s.inputBRL)}</span></li><li><span>IOF ${T("fictício (1%)", "fictional (1%)")}</span><span>− ${fmt(s.iofBRL)}</span></li><li><span>${T("Saldo após IOF", "After IOF")}</span><span>${fmt(s.afterIofBRL)}</span></li><li id="fx-base-row"><span>${T("Cotação base", "Base quote")}</span><span>${fmt(s.quoteBRL)}/USD</span></li><li id="fx-effective-row"><span>Spread ${T("fictício (2%)", "fictional (2%)")} → ${T("câmbio efetivo", "effective FX")} <button type="button" class="fx-explain-button" data-action="explain-fx">${T("Explicar câmbio", "Explain exchange rate")}</button></span><span>${fmt(s.effectiveQuoteBRL)}/USD</span><div id="fx-guide-dock" hidden></div></li><li><span>${T("Dólares convertidos", "Converted dollars")}</span><span>${fmt(s.usdBeforeFee, "USD")}</span></li><li><span>${T("Taxa da estrutura", "Structure fee")}</span><span>− ${fmt(s.feeUSD, "USD")}</span></li><li><span>${T("Preço por cota", "Share price")}</span><span>${fmt(s.sharePriceUSD, "USD")}</span></li><li><span>${T("Cotas inteiras", "Whole shares")}</span><span>${s.shares}</span></li><li><span>${T("Residual em USD", "USD residual")}</span><span>${fmt(s.residualUSD, "USD")}</span></li></ul><div class="result"><strong>${nfmt(s.shares)} ${T("cotas fictícias", "fictional shares")}</strong><div class="tiny">${T("Versão dos parâmetros", "Parameter version")}: ${s.feeScheduleVersion} · ${T("Cálculo reproduzível", "Reproducible calculation")}</div></div>` : ""}</div><div><div class="surface"><h3>${T("Parâmetros da demonstração", "Demo parameters")}</h3><ul class="line-list"><li><span>IOF</span><span>1% BRL</span></li><li><span>Spread</span><span>2% ${T("sobre a cotação", "on quote")}</span></li><li><span>${T("Tarifa fixa", "Fixed fee")}</span><span>US$ 10</span></li><li><span>${T("Preço da cota", "Share price")}</span><span>US$ 10</span></li></ul><p class="tiny">${T("IOF arredondado ao centavo; USD truncado ao centavo; cotas inteiras; residual em USD. Nenhuma cotação real é consultada.", "IOF rounded to cents; USD truncated to cents; whole shares; USD residual. No live exchange rate is used.")}</p><p><a href="./fixtures/tabela-cambio-custos.md" target="_blank" rel="noopener">${T("Tabela e memória de cálculo", "Rates and calculation method")}</a> · <a href="./fixtures/kyc-ficticio.md" target="_blank" rel="noopener">${T("Documentos e checklist KYC", "KYC documents and checklist")}</a></p>${comparisons.length ? `<h3>${T("Compare os cenários", "Compare scenarios")}</h3><div class="grid two">${comparisons.map((c, i) => `<div class="metric"><span>${T("Cenário", "Scenario")} ${i ? "B" : "A"} · ${fmt(c.quoteBRL)}/USD</span><strong>${c.shares} ${T("cotas", "shares")}</strong><span>${fmt(c.usdBeforeFee, "USD")} ${T("convertidos", "converted")}</span></div>`).join("")}</div>` : ""}</div><div class="surface" style="margin-top:16px"><div class="lina-panel"><div id="lina-guide-home"></div><div><b>${T("Pergunte à Lina", "Ask Lina")}</b><p class="tiny">${T("Ela explica o recibo. Perguntas sobre extrato estão na área Extrato.", "She explains the receipt. Statement questions are in the Statement area.")}</p></div></div><div class="chat">${state.chat.map((m) => `<div class="bubble ${m.role === "me" ? "me" : ""}">${esc(m.text)}</div>`).join("")}</div><form class="chat-form" id="receipt-chat"><input name="question" placeholder="${T("Ex.: Por que recebi menos cotas?", "E.g. Why did I get fewer shares?")}" aria-label="${T("Pergunta sobre recibo", "Receipt question")}"><button class="btn" type="submit">→</button></form></div></div></div>`;
  }

  function askReceipt(q) {
    const lower = q.toLowerCase();
    const s = state.sim;
    if (!s) return T("Calcule uma simulação primeiro para eu explicar o recibo.", "Run a simulation first so I can explain the receipt.");
    if (/iof/.test(lower)) return T(`O IOF fictício de 1% foi ${fmt(s.iofBRL)} sobre o aporte.`, `The fictional 1% IOF was ${fmt(s.iofBRL)} on the contribution.`);
    if (/spread|câmbio|cambio|exchange|d[oó]lar|dollar/.test(lower)) return T(`A cotação de ${fmt(s.quoteBRL)} recebeu spread fictício de 2%, chegando a ${fmt(s.effectiveQuoteBRL)} por dólar.`, `The ${fmt(s.quoteBRL)} quote has a fictional 2% spread, resulting in ${fmt(s.effectiveQuoteBRL)} per dollar.`);
    if (/taxa|fee|cost|custo/.test(lower)) return T(`Além do IOF, a tarifa fictícia da estrutura foi ${fmt(s.feeUSD, "USD")}.`, `Besides IOF, the fictional structure fee was ${fmt(s.feeUSD, "USD")}.`);
    if (/cota|share|less|menos/.test(lower)) return T(`Depois dos custos, ${fmt(s.usdForShares, "USD")} compram ${s.shares} cotas inteiras a ${fmt(s.sharePriceUSD, "USD")}. Residual: ${fmt(s.residualUSD, "USD")}.`, `After costs, ${fmt(s.usdForShares, "USD")} buys ${s.shares} whole shares at ${fmt(s.sharePriceUSD, "USD")}. Residual: ${fmt(s.residualUSD, "USD")}.`);
    return T("Posso explicar IOF, spread, taxa e quantidade de cotas deste recibo.", "I can explain IOF, spread, fees and share quantity in this receipt.");
  }

  function onClick(el) {
    const action = el.dataset.action;
    if (action === "explain-fx") {
      linaGuide?.activate();
      return;
    }
    if (action === "simulate") {
      try {
        state.amount = Number($("#amount").value);
        state.quote = Number($("#quote").value);
        state.sim = simulate(state.amount, state.quote);
        fxGuideOpen = false;
        shell();
      } catch {
        toast(T("Informe um aporte válido acima da tarifa fixa.", "Enter a valid contribution above the fixed fee."));
      }
      return;
    }
  }

  function onSubmit(e) {
    if (e.target.id === "receipt-chat") {
      e.preventDefault();
      const q = e.target.elements.question.value.trim();
      if (!q) return;
      const explainFx = /spread|câmbio|cambio|exchange|d[oó]lar|dollar|fx/i.test(q) && !!state.sim;
      state.chat.push({ role: "me", text: q }, { role: "lina", text: askReceipt(q) });
      shell();
      if (explainFx) linaGuide?.activate();
    }
  }
  function beforeRender() {
    linaGuide?.dispose();
    linaGuide = null;
    if (app.page !== "simulation") fxGuideOpen = false;
  }
  function afterRender() {
    if (!state.sim) return;
    linaGuide = mountLinaGuide({
      result: state.sim,
      spreadBps: FEE_SCHEDULE.spreadBps,
      lang: app.lang,
      format: fmt,
      active: fxGuideOpen,
      onActiveChange: value => { fxGuideOpen = value; }
    });
  }
  function contextData() {
    const result = state.sim;
    return result ? { amount: result.inputBRL, shares: result.shares } : {};
  }

  return { render, onClick, onSubmit, beforeRender, afterRender, contextData };
}

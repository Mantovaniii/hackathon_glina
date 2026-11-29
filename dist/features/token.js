import { projectTokenEvents, describeTokenEvents } from "../prototype.js";

export function createTokenPage({ app, T, image, heading, esc, shell }) {
  const state = {
    wallet: "alpha",
    tokenData: null
  };

  function render() {
    const all = state.tokenData?.wallets || {};
    const events = all[state.wallet] || [];
    const final = events.filter((e) => e.type !== "blocked");
    let projected = { balance: 0, pending: 0 };
    try {
      projected = projectTokenEvents(final);
    } catch {
      projected = { balance: 0, pending: 0, error: true };
    }
    const timeline = describeTokenEvents(events, app.lang);
    return `${heading(T("COTAS E REGISTROS", "SHARES AND RECORDS"), T("A história da sua cota.", "Your share, explained."), T("Veja eventos traduzidos para linguagem simples e confira quando uma informação ainda não foi confirmada.", "See events in plain language and know when a detail is not yet confirmed."), "bracos-cruzados")}<div class="split"><div class="surface"><div class="field"><label for="wallet">${T("Carteira de exemplo", "Example wallet")}</label><select id="wallet"><option value="alpha" ${state.wallet === "alpha" ? "selected" : ""}>${T("Carteira A · movimentações", "Wallet A · activity")}</option><option value="beta" ${state.wallet === "beta" ? "selected" : ""}>${T("Carteira B · recebimento", "Wallet B · receiving")}</option><option value="empty" ${state.wallet === "empty" ? "selected" : ""}>${T("Carteira C · sem eventos", "Wallet C · no events")}</option></select></div><div class="metric-grid" style="grid-template-columns:1fr 1fr"><div class="metric"><span>${T("SALDO CONFIRMADO", "CONFIRMED BALANCE")}</span><strong>${projected.balance}</strong><span>${T("cotas no histórico local", "shares in local history")}</span></div><div class="metric"><span>${T("PENDENTE", "PENDING")}</span><strong>${projected.pending}</strong><span>${T("evento não finalizado", "unfinalized event")}</span></div></div><div class="section-heading"><h2>${T("Linha do tempo", "Timeline")}</h2></div>${timeline.length ? `<ol class="timeline">${timeline.map((e) => `<li><small>${esc(e.date)} · ${esc(e.id)}</small><b>${esc(e.text)}</b><span class="pill ${e.final ? "" : "orange"}">${e.final ? T("Confirmado na fixture", "Confirmed in fixture") : T("Pendente", "Pending")}</span></li>`).join("")}</ol>` : `<div class="result warn">${T("Nenhum evento encontrado para esta carteira. Não é possível confirmar um saldo.", "No events found for this wallet. A balance cannot be confirmed.")}</div>`}</div><div class="surface"><div class="lina-panel"><img src="${image("explicando")}" alt="Lina"><div><b>${T("O que o registro comprova", "What the record proves")}</b><p class="tiny">${T("O evento mostra o movimento da cota. Direitos, pagamento e lastro exigem outras fontes.", "An event shows share movement. Rights, payment and reserves require other sources.")}</p></div></div><p style="margin-top:18px">${T("Este histórico vem de eventos sintéticos locais. Não há contrato em testnet nem link de explorador verificável nesta versão.", "This history uses local synthetic events. There is no testnet contract or verifiable explorer link in this version.")}</p><a class="pill" href="./fixtures/eventos-cotas-ficticios.json" target="_blank" rel="noopener">${T("Abrir eventos de origem", "Open source events")}</a><div class="callout" style="margin-top:18px">${T("Uma transferência bloqueada aparece na linha do tempo, mas não diminui o saldo. Eventos pendentes também não alteram o saldo confirmado.", "A blocked transfer appears in the timeline but does not reduce balance. Pending events do not change confirmed balance.")}</div></div></div>`;
  }

  function onChange(e) {
    if (e.target.id === "wallet") {
      state.wallet = e.target.value;
      shell();
    }
  }

  function loadEvents() {
    fetch("./fixtures/eventos-cotas-ficticios.json").then((r) => r.ok ? r.json() : null).then((data) => {
      state.tokenData = data;
      if (app.page === "token") shell();
    }).catch(() => {
    });
  }
  return { render, onChange, loadEvents };
}

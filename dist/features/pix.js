import { localDemoWallet } from "../demo-wallet.js";

export function createPixPage({ app, $, T, fmt, heading, esc, shell }) {
  const state = {
    pixProfile: null,
    pixChallenge: null,
    pixEmail: "ana@example.test",
    pixAmount: 10200,
    pixOrder: null,
    pixNotice: "",
    pixError: "",
    pixBusy: false,
    pixIntent: null,
    pixRedemption: null,
    pixRedeemShares: 1
  };

  function render() {
    const order = state.pixOrder;
    const receipt = order?.receipt;
    const statusLabels = { PENDING: T("Aguardando Pix fictício", "Awaiting fictional Pix"), PAYMENT_CONFIRMED: T("Pix confirmado", "Pix confirmed"), MINT_PENDING: T("Preparando cotas", "Preparing shares"), SUBMITTED: T("Emissão enviada", "Issuance submitted"), CONFIRMED: T("Cotas confirmadas", "Shares confirmed"), RECEIPT_READY: T("Cotas recebidas", "Shares received"), REQUIRES_REVIEW: T("Confirmação pendente de revisão", "Confirmation needs review"), REJECTED: T("Pagamento rejeitado", "Payment rejected") };
    const steps = ["PENDING", "PAYMENT_CONFIRMED", "MINT_PENDING", "SUBMITTED", "CONFIRMED", "RECEIPT_READY"];
    const statusIndex = steps.indexOf(order?.status);
    return `${heading(T("PIX À COTA", "PIX TO SHARE"), T("Do aporte às suas cotas.", "From contribution to shares."), T("Uma jornada funcional de demonstração com cobrança Pix fictícia, confirmação autenticada e recibo verificável dentro do serviço local.", "A functional demo journey with a fictional Pix charge, authenticated confirmation and a receipt verifiable in the local service."), "cofrinho")}<div class="surface"><div class="flow-steps">${[T("Entrar", "Sign in"), T("Criar cobrança", "Create charge"), T("Confirmar Pix", "Confirm Pix"), T("Receber cotas", "Receive shares")].map((label, i) => `<div class="flow-step"><b>${i + 1}. ${label}</b><small>${i === 0 && state.pixProfile || i === 1 && order || i === 2 && order && statusIndex >= 1 || i === 3 && receipt ? "✓" : T("Pendente", "Pending")}</small></div>`).join("")}</div>${state.pixError ? `<div class="result warn" role="alert">${esc(state.pixError)}</div>` : ""}${state.pixNotice ? `<div class="result" role="status">${esc(state.pixNotice)}</div>` : ""}${state.pixBusy ? `<div class="pill orange" role="status">${T("Processando…", "Processing…")}</div>` : ""}</div>
    ${!state.pixProfile ? `<div class="split" style="margin-top:18px"><div class="surface"><h2>${T("Entre para começar", "Sign in to begin")}</h2><p>${T("Use um e-mail inventado. O código de acesso é exibido aqui somente nesta demonstração; nenhum e-mail real é enviado.", "Use an invented email. The access code appears here only in this demo; no real email is sent.")}</p><div class="field"><label for="pix-email">E-mail ${T("fictício", "fictional")}</label><input id="pix-email" type="email" value="${esc(state.pixEmail)}" placeholder="ana@example.test"></div><button class="btn" data-action="pix-login-start" ${state.pixBusy ? "disabled" : ""}>${T("Gerar código de acesso", "Generate access code")}</button>${state.pixChallenge ? `<div class="result"><b>${T("Código da demonstração", "Demo code")}: ${esc(state.pixChallenge.demoCode)}</b><p class="tiny">${T("Não use este fluxo como autenticação de produção.", "Do not use this flow as production authentication.")}</p></div><div class="field"><label for="pix-code">${T("Código de seis dígitos", "Six-digit code")}</label><input id="pix-code" inputmode="numeric" value="${esc(state.pixChallenge.demoCode)}"></div><button class="btn outline" data-action="pix-login-verify" ${state.pixBusy ? "disabled" : ""}>${T("Entrar", "Sign in")}</button>` : ""}</div><div class="surface"><h3>${T("Controle no seu dispositivo", "Control on your device")}</h3><p>${T("Ao entrar, o navegador cria uma credencial de assinatura não exportável e guarda apenas no dispositivo. Nenhuma frase de recuperação aparece. O serviço recebe só a chave pública.", "On sign in, the browser creates a non-extractable signing credential and keeps it on this device. No recovery phrase is shown. The service receives only the public key.")}</p><div class="callout">${T("Esta credencial é demonstrativa e não é uma carteira EVM de testnet.", "This is a demo credential, not an EVM testnet wallet.")}</div></div></div>` : `<div class="split" style="margin-top:18px"><div class="surface"><div class="eyebrow">${T("CONTA DE DEMONSTRAÇÃO", "DEMO ACCOUNT")}</div><h2>${esc(state.pixProfile.email)}</h2><p class="source">${esc(state.pixProfile.walletId)}</p><p class="tiny">${T("Sua credencial de assinatura fica no navegador. Em caso de perda do dispositivo, esta demo exige novo acesso; a recuperação real requer desenho de custódia e revisão humana.", "Your signing credential stays in this browser. If the device is lost, this demo requires a new login; real recovery needs custody design and human review.")}</p></div><div class="surface"><h3>${T("Seu aporte fictício", "Your fictional contribution")}</h3><div class="field"><label for="pix-amount">${T("Quanto quer investir? (R$)", "How much would you like to invest? (BRL)")}</label><input id="pix-amount" type="number" min="100" max="100000" step="0.01" value="${state.pixAmount}"></div><p class="tiny">${T("A cotação e as taxas são congeladas quando a cobrança é criada. Nenhum Pix real é solicitado.", "The exchange rate and fees are frozen when the charge is created. No real Pix is requested.")}</p><button class="btn" data-action="pix-create-order" ${state.pixBusy || order ? "disabled" : ""}>${T("Criar cobrança fictícia", "Create fictional charge")}</button></div></div>`}
    ${order ? `<div class="split" style="margin-top:18px"><div class="surface"><div class="eyebrow">${T("COBRANÇA FICTÍCIA", "FICTIONAL CHARGE")}</div><h2>${statusLabels[order.status] || esc(order.status)}</h2><ul class="line-list"><li><span>TxID</span><span class="source">${esc(order.txid)}</span></li><li><span>${T("Valor", "Amount")}</span><b>${fmt(order.amountCents / 100)}</b></li><li><span>${T("Cotas previstas", "Expected shares")}</span><b>${order.shares}</b></li><li><span>${T("Vence em", "Expires at")}</span><span>${new Date(order.expiresAt).toLocaleTimeString(app.lang === "pt" ? "pt-BR" : "en-US")}</span></li><li><span>${T("Tempo da jornada", "Journey time")}</span><b id="pix-elapsed">${Math.max(0, Math.round((Date.now() - Date.parse(order.journeyStartedAt || order.createdAt)) / 1e3))} s</b></li></ul><div class="callout">${T("QR apenas ilustrativo: DEMO · sem chave Pix, conta ou instrução de pagamento.", "Illustrative QR only: DEMO · no Pix key, account or payment instruction.")}</div>${order.status === "PENDING" ? `<div class="button-row"><button class="btn" data-pix-scenario="confirmed" ${state.pixBusy ? "disabled" : ""}>${T("Simular confirmação Pix", "Simulate Pix confirmation")}</button><button class="btn outline" data-pix-scenario="network_unavailable" ${state.pixBusy ? "disabled" : ""}>${T("Simular rede indisponível", "Simulate network outage")}</button></div><details><summary>${T("Testar erros de pagamento", "Test payment failures")}</summary><div class="button-row"><button class="btn light" data-pix-scenario="wrong_amount">${T("Valor divergente", "Wrong amount")}</button><button class="btn light" data-pix-scenario="invalid_signature">${T("Assinatura falsa", "Invalid signature")}</button><button class="btn light" data-pix-scenario="expired">${T("Pagamento atrasado", "Late payment")}</button><button class="btn light" data-pix-scenario="rejected">${T("Pagamento rejeitado", "Rejected payment")}</button></div></details>` : ""}${order.status === "REQUIRES_REVIEW" ? `<div class="result warn">${T("O pagamento foi confirmado, mas a emissão não foi concluída. Reconcilie sem duplicar a operação.", "Payment was confirmed, but issuance did not complete. Reconcile without duplicating the operation.")}</div><button class="btn" data-action="pix-reconcile">${T("Reconciliar emissão", "Reconcile issuance")}</button>` : ""}${receipt ? `<button class="btn light" data-pix-scenario="duplicate">${T("Repetir webhook para testar idempotência", "Repeat webhook to test idempotency")}</button>` : ""}</div><div class="surface"><h3>${T("Etapas registradas", "Recorded steps")}</h3><ol class="timeline">${order.timeline.map((item) => `<li><small>${new Date(item.at).toLocaleTimeString(app.lang === "pt" ? "pt-BR" : "en-US")}</small><b>${statusLabels[item.state] || esc(item.state)}</b></li>`).join("")}</ol><p class="tiny">${T("O sucesso só aparece depois da confirmação da emissão. Um webhook repetido mantém o mesmo recibo.", "Success appears only after issuance confirmation. A repeated webhook keeps the same receipt.")}</p></div></div>` : ""}
    ${receipt ? `<div class="surface" style="margin-top:18px"><div class="eyebrow">${T("RECIBO FINAL · DADOS FICTÍCIOS", "FINAL RECEIPT · FICTIONAL DATA")}</div><h2>${T("Suas cotas chegaram.", "Your shares arrived.")}</h2><div class="grid three"><div class="metric"><span>${T("PAGO", "PAID")}</span><strong>${fmt(receipt.amountCents / 100)}</strong></div><div class="metric"><span>${T("COTAS", "SHARES")}</span><strong>${receipt.shares}</strong></div><div class="metric"><span>${T("TEMPO", "TIME")}</span><strong>${receipt.elapsedSeconds} s</strong></div></div><ul class="line-list"><li><span>${T("Recibo", "Receipt")}</span><span class="source">${esc(receipt.id)}</span></li><li><span>${T("Pagamento fictício", "Fictional payment")}</span><span class="source">${esc(receipt.paymentId)}</span></li><li><span>${T("Registro da emissão", "Issuance record")}</span><span class="source">${esc(receipt.transactionId)}</span></li><li><span>${T("Ambiente", "Environment")}</span><span>${T("Simulação local; ainda sem testnet", "Local simulation; no testnet yet")}</span></li></ul><a class="pill" href="/api/orders/${order.id}" target="_blank" rel="noopener">${T("Conferir registro original", "Inspect source record")}</a><div class="result ${receipt.elapsedSeconds > 60 ? "warn" : ""}">${receipt.elapsedSeconds <= 60 ? T("Meta de 60 segundos cumprida nesta execução local.", "60-second goal met in this local run.") : T("Esta execução passou de 60 segundos; o tempo real é mostrado sem ajuste.", "This run exceeded 60 seconds; actual time is shown without adjustment.")}</div></div>` : ""}
    ${order && ["RECEIPT_READY", "REJECTED"].includes(order.status) ? `<div class="surface" style="margin-top:18px"><button class="btn outline" data-action="pix-new-order">${T("Fazer outra simulação", "Start another simulation")}</button></div>` : ""}
    ${receipt ? `<div class="surface" style="margin-top:18px"><h3>${T("Quando quiser resgatar", "When you want to redeem")}</h3><p>${T("Antes de assinar, confira o que será autorizado. A assinatura usa a credencial guardada neste navegador. Nenhum pagamento real é feito.", "Before signing, review what will be authorized. The signature uses the credential stored in this browser. No real payment is made.")}</p><div class="field"><label for="pix-redeem-shares">${T("Cotas a resgatar", "Shares to redeem")}</label><input id="pix-redeem-shares" type="number" min="1" max="${receipt.shares}" value="${state.pixRedeemShares}"></div><button class="btn outline" data-action="pix-prepare-redemption" ${state.pixBusy ? "disabled" : ""}>${T("Preparar autorização", "Prepare authorization")}</button>${state.pixIntent ? `<div class="result warn"><strong>${T("Leia antes de assinar", "Read before signing")}</strong><p>${T(`Você autoriza o resgate fictício de ${state.pixIntent.shares} cotas da posição ${order.txid}. A operação ficará registrada e não pode ser desfeita nesta demonstração.`, `You authorize fictional redemption of ${state.pixIntent.shares} shares from position ${order.txid}. The operation will be recorded and cannot be undone in this demo.`)}</p><button class="btn" data-action="pix-sign-redemption">${T("Li e quero assinar", "I have read and want to sign")}</button></div>` : ""}${state.pixRedemption ? `<div class="result"><b>${T("Resgate fictício registrado", "Fictional redemption recorded")}</b><p class="source">${esc(state.pixRedemption.transactionId)}</p><p>${T("Pagamento de saída simulado somente após confirmação da operação.", "Exit payment simulated only after operation confirmation.")}</p></div>` : ""}</div>` : ""}`;
  }
  async function pixApi(path, { method = "GET", data, headers = {} } = {}) {
    const response = await fetch(path, { method, credentials: "same-origin", headers: { ...data ? { "Content-Type": "application/json" } : {}, ...headers }, body: data ? JSON.stringify(data) : void 0 });
    let result;
    try {
      result = await response.json();
    } catch {
      result = {};
    }
    if (!response.ok) throw new Error(result.message || T("Falha na operação fictícia.", "Demo operation failed."));
    return result;
  }
  async function runPix(action) {
    state.pixBusy = true;
    state.pixError = "";
    state.pixNotice = "";
    if (app.page === "pix") shell();
    try {
      await action();
    } catch (error) {
      state.pixError = String(error.message || error);
    } finally {
      state.pixBusy = false;
      if (app.page === "pix") shell();
    }
  }
  async function loadPixSession() {
    try {
      const result = await pixApi("/api/session");
      state.pixProfile = result.profile;
      const orders = await pixApi("/api/orders");
      state.pixOrder = orders.orders[0] || null;
      if (app.page === "pix") shell();
    } catch {
    }
  }

  function onClick(el) {
    const action = el.dataset.action;
    if (el.dataset.pixScenario) {
      const scenario = el.dataset.pixScenario;
      const id = state.pixOrder?.id;
      if (id) runPix(async () => {
        const result = await pixApi(`/api/orders/${id}/demo-confirm`, { method: "POST", data: { scenario } });
        state.pixOrder = result.order;
        state.pixNotice = scenario === "duplicate" ? T("Webhook repetido ignorado; o recibo e a quantidade de cotas ficaram iguais.", "Repeated webhook ignored; receipt and share count stayed the same.") : "";
      });
      return;
    }
    if (action === "pix-new-order") {
      state.pixOrder = null;
      state.pixIntent = null;
      state.pixRedemption = null;
      state.pixError = "";
      state.pixNotice = "";
      shell();
      return;
    }
    if (action === "pix-login-start") {
      const email = $("#pix-email")?.value.trim();
      state.pixEmail = email;
      runPix(async () => {
        state.pixChallenge = await pixApi("/api/auth/start", { method: "POST", data: { email } });
      });
      return;
    }
    if (action === "pix-login-verify") {
      const code = $("#pix-code")?.value.trim();
      runPix(async () => {
        const wallet = await localDemoWallet();
        const result = await pixApi("/api/auth/verify", { method: "POST", data: { challengeId: state.pixChallenge.challengeId, code, publicKey: wallet.publicKey } });
        state.pixProfile = result.profile;
        state.pixChallenge = null;
      });
      return;
    }
    if (action === "pix-create-order") {
      const amountBRL = Number($("#pix-amount")?.value);
      state.pixAmount = amountBRL;
      runPix(async () => {
        const result = await pixApi("/api/orders", { method: "POST", data: { amountBRL }, headers: { "Idempotency-Key": crypto.randomUUID() } });
        state.pixOrder = result.order;
      });
      return;
    }
    if (action === "pix-reconcile") {
      const id = state.pixOrder?.id;
      runPix(async () => {
        const result = await pixApi(`/api/orders/${id}/reconcile`, { method: "POST" });
        state.pixOrder = result.order;
      });
      return;
    }
    if (action === "pix-prepare-redemption") {
      const shares = Number($("#pix-redeem-shares")?.value);
      state.pixRedeemShares = shares;
      runPix(async () => {
        const result = await pixApi("/api/redemptions/prepare", { method: "POST", data: { orderId: state.pixOrder.id, shares } });
        state.pixIntent = result.intent;
      });
      return;
    }
    if (action === "pix-sign-redemption") {
      runPix(async () => {
        const wallet = await localDemoWallet();
        const signature = await wallet.sign(state.pixIntent.payload);
        const result = await pixApi("/api/redemptions/confirm", { method: "POST", data: { intentId: state.pixIntent.id, signature } });
        state.pixRedemption = result.redemption;
        state.pixIntent = null;
      });
      return;
    }
  }

  function init() {
    setInterval(() => {
      const node = document.getElementById("pix-elapsed");
      if (node && state.pixOrder) node.textContent = `${Math.max(0, Math.round((Date.now() - Date.parse(state.pixOrder.journeyStartedAt || state.pixOrder.createdAt)) / 1e3))} s`;
    }, 1e3);
    loadPixSession();
  }
  return { render, onClick, init };
}

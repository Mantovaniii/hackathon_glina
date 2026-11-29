import { verifySignedRegistry, checkRegisteredIdentifier, previewTransaction } from "../trust.js";

export function createTrustPage({ app, $, T, heading, esc, shell }) {
  const state = {
    trustResult: null,
    trustRegistry: null,
    trustRegistryValid: false,
    transactionPreview: null
  };

  function render() {
    const registryStatus = state.trustRegistryValid ? T("Assinatura do registro demonstrativo válida", "Demo registry signature valid") : T("Registro indisponível ou inválido", "Registry unavailable or invalid");
    const result = state.trustResult;
    const preview = state.transactionPreview;
    return `${heading(T("CENTRO DE CONFIANÇA", "TRUST CENTER"), T("Antes de clicar, confira.", "Check before you click."), T("Compare identificadores com um registro assinado e entenda uma chamada de contrato antes de assinar.", "Compare identifiers with a signed registry and understand a contract call before signing."), "alerta")}<div class="split"><div class="surface"><h3>${T("Conferir canal", "Check channel")}</h3><div class="pill ${state.trustRegistryValid ? "" : "orange"}">${registryStatus}</div><p class="tiny">${T("Registro fictício assinado com Ed25519. Exemplos: demo.damlu.local e demo-001.", "Fictional Ed25519 signed registry. Examples: demo.damlu.local and demo-001.")}</p><div class="field"><label for="trust-input">${T("Endereço, código ou domínio fictício", "Fictional address, code or domain")}</label><input id="trust-input" placeholder="demo.damlu.local"></div><button class="btn" data-action="trust-check">${T("Verificar exemplo", "Check example")} →</button>${result ? `<div class="result ${result === "known" ? "" : "warn"}"><strong>${result === "known" ? T("Identificador presente no registro assinado", "Identifier in signed registry") : result === "invalid" ? T("Registro inválido", "Invalid registry") : T("Identificador não reconhecido", "Identifier not recognized")}</strong><p>${result === "known" ? T("É apenas um canal fictício desta demonstração.", "This is only a fictional channel in this demo.") : T("Não clique nem assine. Confirme o canal por fonte independente.", "Do not click or sign. Confirm the channel independently.")}</p></div>` : ""}</div><div class="surface"><h3>${T("Prévia de transação", "Transaction preview")}</h3><p class="tiny">${T("Aceita calldata ERC-20 de transfer ou approve para o contrato fictício 0x111…111. Nada é enviado à rede.", "Accepts ERC-20 transfer or approve calldata for fictional contract 0x111…111. Nothing is sent to a network.")}</p><div class="field"><label for="tx-to">${T("Contrato de destino", "Destination contract")}</label><input id="tx-to" value="0x1111111111111111111111111111111111111111"></div><div class="field"><label for="tx-data">Calldata</label><textarea id="tx-data" placeholder="0x095ea7b3…"></textarea></div><button class="btn outline" data-action="preview-transaction">${T("Analisar chamada", "Analyze call")}</button>${preview ? `<div class="result ${preview.risk === "danger" ? "warn" : ""}"><strong>${esc(preview.functionName)} · ${esc(preview.risk)}</strong><p>${esc(preview.reason)}${preview.recipient ? ` · ${esc(preview.recipient)}` : ""}${preview.amount ? ` · ${esc(preview.amount)}` : ""}</p></div>` : ""}</div></div><div class="surface" style="margin-top:18px"><h3>${T("Se recebeu uma mensagem suspeita", "If you received a suspicious message")}</h3><ol><li>${T("Pare: não clique, não assine e não compartilhe chaves ou códigos.", "Stop: do not click, sign or share keys or codes.")}</li><li>${T("Abra o canal oficial digitando o endereço conhecido por conta própria.", "Open the official channel by typing the known address yourself.")}</li><li>${T("Guarde evidências sem expor chaves e peça revisão humana.", "Keep evidence without exposing keys and request human review.")}</li><li>${T("Se já assinou uma aprovação, considere revogá-la pelo canal confiável e acompanhar a carteira.", "If you already signed an approval, consider revoking it through a trusted channel and monitor the wallet.")}</li></ol><p class="tiny">${T("O laboratório defensivo oficial ainda depende do link/autorização do organizador.", "The official defensive lab still depends on the organizer’s link and authorization.")}</p></div>`;
  }

  function onClick(el) {
    const action = el.dataset.action;
    if (action === "trust-check") {
      const value = $("#trust-input").value.trim();
      state.trustResult = state.trustRegistryValid ? checkRegisteredIdentifier(state.trustRegistry, value).status : "invalid";
      shell();
      return;
    }
    if (action === "preview-transaction") {
      state.transactionPreview = previewTransaction({ to: $("#tx-to").value, data: $("#tx-data").value });
      shell();
      return;
    }
  }

  function init() {
    fetch("./fixtures/registro-assinado.json").then((r) => r.ok ? r.json() : null).then(async (data) => {
      state.trustRegistry = data;
      state.trustRegistryValid = await verifySignedRegistry(data);
      if (app.page === "trust") shell();
    }).catch(() => {
      state.trustRegistryValid = false;
    });
  }
  return { render, onClick, init };
}

import { validateSuccession } from "../prototype.js";

export function createSuccessionPage({ $, T, heading, esc, shell }) {
  const state = {
    beneficiaries: [50, 50],
    successionStatus: "draft"
  };

  function render() {
    const total = state.beneficiaries.reduce((a, b) => a + b, 0);
    const rule = validateSuccession({ beneficiaries: state.beneficiaries, guardians: [], humanApproved: false, disputed: state.successionStatus === "disputed_blocked" });
    return `${heading(T("SUCESSÃO", "SUCCESSION"), T("Um plano que pode ser conferido.", "A plan people can verify."), T("Defina percentuais fictícios e veja por que contestação e revisão humana importam.", "Set fictional percentages and see why disputes and human review matter."), "pensando")}<div class="split"><div class="surface"><h3>${T("Beneficiários fictícios", "Fictional beneficiaries")}</h3><div class="field"><label for="benef-a">${T("Pessoa A · percentual", "Person A · percentage")}</label><input id="benef-a" type="number" min="0" max="100" value="${state.beneficiaries[0]}"></div><div class="field"><label for="benef-b">${T("Pessoa B · percentual", "Person B · percentage")}</label><input id="benef-b" type="number" min="0" max="100" value="${state.beneficiaries[1]}"></div><div class="result ${total !== 100 ? "warn" : ""}"><strong>${T("Total", "Total")}: ${total}%</strong><p>${total === 100 ? T("A divisão fecha em 100%.", "The split totals 100%.") : T("A divisão precisa fechar em 100%.", "The split must total 100%.")}</p></div><div class="button-row"><button class="btn" data-action="succession-review" ${total !== 100 ? "disabled" : ""}>${T("Enviar para revisão simulada", "Send to simulated review")}</button><button class="btn outline" data-action="succession-dispute">${T("Simular contestação", "Simulate dispute")}</button></div></div><div class="surface"><h3>${T("Estado do caso", "Case status")}</h3><span class="pill orange">${esc(state.successionStatus.toUpperCase())}</span><p class="tiny">${T("Percentuais válidos", "Valid percentages")}: ${rule.percentagesValid ? "✓" : "○"} · ${T("Dois guardiões", "Two guardians")}: ${rule.guardiansValid ? "✓" : "○"} · ${T("Aprovado por humano", "Human approved")}: ${rule.humanApproved ? "✓" : "○"}</p><p style="margin-top:20px">${T("Um caso real exigiria documentos, validação do evento, guardiões, decisão humana e janela de contestação antes de qualquer execução.", "A real case would require documents, event validation, guardians, human decision and a dispute window before execution.")}</p><div class="callout">${T("Não há execução ou efeito patrimonial nesta simulação.", "This simulation has no execution or financial effect.")}</div></div></div>`;
  }

  function onClick(el) {
    const action = el.dataset.action;
    if (action === "succession-review") {
      state.successionStatus = "human_review_demo";
      shell();
      return;
    }
    if (action === "succession-dispute") {
      state.successionStatus = "disputed_blocked";
      shell();
      return;
    }
  }

  function onChange(e) {
    if (e.target.id === "benef-a" || e.target.id === "benef-b") {
      const a = Number($("#benef-a").value), b = Number($("#benef-b").value);
      state.beneficiaries = [a, b];
      shell();
    }
  }
  return { render, onClick, onChange };
}

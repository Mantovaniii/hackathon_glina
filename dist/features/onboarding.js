import { validateOnboarding } from "../prototype.js";

export function createOnboardingPage({ $, T, heading, esc, shell }) {
  const state = {
    onboardingStep: 0,
    onboarding: { name: "", country: "Brasil", address: true, source: "salary" }
  };

  function render() {
    const steps = T(["Dados básicos", "Residência", "Origem de recursos", "Conferência"], ["Basics", "Residence", "Source of funds", "Review"]);
    return `${heading(T("CADASTRO", "ONBOARDING"), T("Cadastro sem adivinhação.", "Onboarding without guesswork."), T("Quatro etapas simuladas. Cada informação tem um motivo e uma pessoa revisa a decisão final.", "Four simulated steps. Every field has a reason, and a person reviews the final decision."), "prancheta")}<div class="surface"><div class="flow-steps">${steps.map((s, i) => `<div class="flow-step" style="border-color:${i <= state.onboardingStep ? "var(--orange)" : ""}"><b>0${i + 1} · ${s}</b><small>${i < state.onboardingStep ? "✓" : i === state.onboardingStep ? T("Agora", "Now") : T("Depois", "Later")}</small></div>`).join("")}</div><div class="callout">${T("Use somente dados inventados. Nenhum documento é enviado ou armazenado nesta demonstração.", "Use invented data only. No document is uploaded or stored in this demo.")}</div>${state.onboardingStep === 0 ? `<div class="grid two"><div class="field"><label>${T("Nome fictício — para identificar o cadastro", "Fictional name — identifies the application")}</label><input id="kyc-name" placeholder="Ana Exemplo" value="${esc(state.onboarding.name)}"></div><div class="field"><label>${T("Objetivo — para adequar a explicação", "Goal — tailors the explanation")}</label><select id="kyc-goal"><option>${T("Entender antes de decidir", "Understand before deciding")}</option><option>${T("Diversificação", "Diversification")}</option></select></div></div>` : state.onboardingStep === 1 ? `<div class="grid two"><div class="field"><label>${T("País de residência fiscal — determina regras aplicáveis", "Tax residence — determines applicable rules")}</label><select id="kyc-country"><option>Brasil</option><option>${T("Outro (simulado)", "Other (simulated)")}</option></select></div><div class="field"><label>${T("Documento de endereço (simulado)", "Address document (simulated)")}</label><select id="kyc-address"><option value="present" ${state.onboarding.address ? "selected" : ""}>${T("Presente", "Present")}</option><option value="pending" ${!state.onboarding.address ? "selected" : ""}>${T("Pendente", "Pending")}</option></select></div></div>` : state.onboardingStep === 2 ? `<div class="field"><label>${T("Origem fictícia dos recursos — exigência de conferência", "Fictional source of funds — review requirement")}</label><select id="kyc-source"><option>${T("Salário", "Salary")}</option><option>${T("Poupança", "Savings")}</option><option>${T("Outro", "Other")}</option></select></div>` : `<div class="result ${validateOnboarding(state.onboarding).readyForHumanReview ? "" : "warn"}"><strong>${validateOnboarding(state.onboarding).readyForHumanReview ? T("Pronto para revisão humana", "Ready for human review") : T("Dados pendentes para revisão", "Missing data before review")}</strong><p>${T("O envio desta demonstração não aprova identidade nem investimento. Campos e documentos seriam verificados por um analista.", "Submitting this demo does not approve identity or investments. Fields and documents would be reviewed by an analyst.")}</p></div>`}<div class="button-row"><button class="btn" data-action="kyc-next">${state.onboardingStep === 3 ? T("Recomeçar simulação", "Restart demo") : T("Continuar", "Continue")} →</button></div></div>`;
  }

  function onClick(el) {
    const action = el.dataset.action;
    if (action === "kyc-next") {
      if (state.onboardingStep === 0) state.onboarding.name = $("#kyc-name")?.value.trim() || "";
      if (state.onboardingStep === 1) {
        state.onboarding.country = $("#kyc-country")?.value || "";
        state.onboarding.address = $("#kyc-address")?.value === "present";
      }
      if (state.onboardingStep === 2) state.onboarding.source = $("#kyc-source")?.value || "";
      state.onboardingStep = (state.onboardingStep + 1) % 4;
      shell();
      return;
    }
  }
  return { render, onClick };
}

# Relatório de Refinamento da Frente 1 — Controles de Shell, UX e Segurança HTTP (Branch `teste`)

Este relatório documenta as alterações aplicadas sobre a branch `teste` de `hackathon_glina` para resolver os **4 pontos de atenção identificados na revisão da Frente 1** e incorporar os **2 novos controles globais de interface** (botão sanduíche superior esquerdo e alternador de modo noturno/diurno superior direito), preservando `contexto_glina` 100% somente leitura.

---

## 1. Resumo das 6 Entregas Realizadas

### 1.1 Botão "Sanduíche" (`☰`) no Canto Superior Esquerdo
- **Onde entrou:** Início do cabeçalho superior (`.topbar-left` → `#sidebar-toggle-btn`) em [app.js](file:///home/lucao/faculdade/hackathon_glina/dist/app.js) e [styles.css](file:///home/lucao/faculdade/hackathon_glina/dist/styles.css).
- **Comportamento Desktop/Tablet (`> 700px`):** Recolhe suavemente o `.app-shell` (`246px` → `76px` com `.sidebar-collapsed`), minimizando os botões da barra lateral esquerda para pílulas compactas de ícones centralizados com `title` e `aria-label` preservados, e persiste o estado em `localStorage['damlu-ui-prefs-v1']`.
- **Comportamento Mobile (`<= 700px`):** Abre e fecha a barra lateral esquerda como uma gaveta sobreposta (`.mobile-drawer-open`) com backdrop clicável (`.sidebar-backdrop`), fechando automaticamente ao navegar para uma rota.
- **Acessibilidade:** Atributos `aria-controls="main-sidebar"`, `aria-expanded` dinâmico e foco de teclado preservado.

### 1.2 Alternador Modo Noturno / Diurno (`☾` / `☀`) no Canto Superior Direito
- **Onde entrou:** Extremidade direita da `topbar` (`.top-actions` → `#theme-toggle-btn`), ao lado do seletor `PT / EN`.
- **Implementação técnica:**
  - Script inicial leve no `<head>` de [index.html](file:///home/lucao/faculdade/hackathon_glina/dist/index.html) aplica `document.documentElement.dataset.theme = 'dark'` antes do primeiro *paint* quando salvo, evitando clarão branco ao recarregar.
  - Funções puras `uiPrefs`, `readUiPrefs` e `saveUiPrefs` em [user-context.js](file:///home/lucao/faculdade/hackathon_glina/dist/user-context.js) garantem normalização imutável (`Object.freeze`) e fallback seguro de armazenamento.
  - Tema escuro completo (`html[data-theme="dark"]`) adicionado em [styles.css](file:///home/lucao/faculdade/hackathon_glina/dist/styles.css) cobrindo superfícies, hero, tabelas, inputs, badges, recibos, alertas, bolhas de chat da Lina e barra móvel com contraste adequado.

### 1.3 Seletor Global e Padronização de Titular Fictício (`Ana Silva`, `Bruno Costa`, `Clara Mendes`)
- **Problema resolvido:** Antes, trocar o titular ativo exigia abrir os botões de fixture da página `onboarding` (restrita ao perfil `beginner`), além de haver divergência de nomes entre o Extrato (`Ana`/`Bruno`/`Clara`) e o KYC (`Marina`/`Roberto`/`Carlos`).
- **Solução:** Unificados os nomes em todas as telas (`domain.js`, `kyc-vault.js` e `holderNames` em `user-context.js`) para **`Ana Silva`**, **`Bruno Costa`** e **`Clara Mendes`** (mantendo IDs internos `ana`/`bruno`/`clara` e o alias `CM` de homônimo PEP), com seletor direto na `topbar`, no menu mobile e na página de Extrato ([app.js](file:///home/lucao/faculdade/hackathon_glina/dist/app.js)).

### 1.4 Restauração da `home()` Rica e Contextual por Persona
- **Problema resolvido:** A tela inicial havia perdido seus indicadores resumidos e descrições de módulos ao filtrar rotas.
- **Solução:** `home()` em [app.js](file:///home/lucao/faculdade/hackathon_glina/dist/app.js) voltou a exibir:
  - **Hero completo** com órbita visual da Lina, mensagem adaptada à persona e **2 CTAs diretos** para as ações prioritárias daquele perfil;
  - **Grid de 4 métricas dinâmicas**: para investidores, mostra Posição Simulada do titular ativo, Cotas/USD, Aprendizagem (`X/5`) e Status KYC da Ponte 1; para perfis institucionais, mostra Tenant (`tenant-sp`), Papel Operacional, Volume/Fila Autorizada e Trava de Governança Humana;
  - **Cards detalhados (`challenge-card`)** com descrição clara PT/EN e tags por módulo permitido na Revelação Progressiva.

### 1.5 Ampliação das Consultas NL Consolidadas do Assessor/Gestor
- **Problema resolvido:** Perguntas consolidadas sem citar nome de cliente exigiam string rígida (`"saldo"` / `"total"`).
- **Solução:** `askAuthorizedPortfolio` em [advisor-portal.js](file:///home/lucao/faculdade/hackathon_glina/dist/advisor-portal.js) agora interpreta perguntas naturais em PT e EN sobre:
  - **Patrimônio/saldo consolidado** (ex.: *"Qual o patrimônio total da agência?"*, *"What is the agency total balance?"*);
  - **Taxas consolidadas no ano** (ex.: *"How much in fees did clients pay in 2026?"*);
  - **Desempenho/variação econômica consolidada** (ex.: *"Quanto rendeu a carteira da agência em 2026?"*);
  - Mantendo bloqueio estrito `404` (`forbidden`) ao citar clientes/tenants fora do vínculo e abstenção (`insufficient`) para anos inexistentes (ex.: `2030`), clientes desconhecidos ou tentativas de *prompt injection*.

### 1.6 RBAC HTTP por Sessão e Ponte 1 (`KYC → Pix`) no Servidor Node
- **Problema resolvido:** O isolamento RBAC e o status de elegibilidade da Ponte 1 existiam apenas em memória/`sessionStorage` no navegador.
- **Solução ([payment-service.mjs](file:///home/lucao/faculdade/hackathon_glina/server/payment-service.mjs) e [server.mjs](file:///home/lucao/faculdade/hackathon_glina/server/server.mjs)):**
  - `createAppHandler` exportável com sessões HttpOnly (`SameSite=Strict`) vinculando `personaId`, `role`, `actorId`, `tenantId` e `investorRef` no servidor (`/api/auth/demo-actor` e `/api/auth/verify`), sem confiar em parâmetros de autorização vindos do cliente.
  - **Rotas protegidas com `404` uniforme fora do escopo:** `GET /api/statements/:investorRef`, `GET /api/portfolio`, `POST /api/portfolio/query`, `GET /api/kyc/cases` e `POST /api/kyc/cases/:investorRef/(submit|review|query)`.
  - **Ponte 1 imposta no Core:** Quando um dossiê KYC é submetido (`/api/kyc/cases/:investorRef/submit`), a carteira entra em `approved: false` (`pending_review`) e **bloqueia novas cobranças Pix (`403`)** até que o analista autenticado aprove o caso (`/api/kyc/cases/:investorRef/review`) com controle otimista de versão (`expectedRevision`) e idempotência por `decisionId` — preservando o modo rápido `< 60s` quando nenhum caso pendente/rejeitado foi aberto.
  - **Sincronização transparente na UI:** [app.js](file:///home/lucao/faculdade/hackathon_glina/dist/app.js) e [kyc-view.js](file:///home/lucao/faculdade/hackathon_glina/dist/kyc-view.js) sincronizam ator, dossiê KYC, revisão do analista e consultas de carteira com o servidor HTTP, mantendo fallback local caso rodado apenas via servidor estático.

---

## 2. Inventário de Arquivos Criados e Modificados

| Arquivo | Tipo | Responsabilidade da alteração |
| :--- | :--- | :--- |
| [index.html](file:///home/lucao/faculdade/hackathon_glina/dist/index.html) | Modificado | Inicialização sem *flash* do atributo `data-theme="dark"` a partir de `damlu-ui-prefs-v1`. |
| [user-context.js](file:///home/lucao/faculdade/hackathon_glina/dist/user-context.js) | Modificado | Mapa `holderNames` e funções puras congeladas `uiPrefs`, `readUiPrefs` e `saveUiPrefs`. |
| [app.js](file:///home/lucao/faculdade/hackathon_glina/dist/app.js) | Modificado | Botão sanduíche (`#sidebar-toggle-btn`), botão de tema (`#theme-toggle-btn`), seletor global de titular, `home()` contextual rica, badge da Ponte 1 no Pix e sincronização HTTP com fallback. |
| [styles.css](file:///home/lucao/faculdade/hackathon_glina/dist/styles.css) | Modificado | Estilos de colapso lateral desktop (`.sidebar-collapsed`), gaveta mobile (`.mobile-drawer-open`) e paleta completa de modo noturno (`html[data-theme="dark"]`). |
| [advisor-portal.js](file:///home/lucao/faculdade/hackathon_glina/dist/advisor-portal.js) | Modificado | Consultas NL consolidadas PT/EN para patrimônio, taxas e desempenho com citação de fontes e guardas de escopo. |
| [advisor-view.js](file:///home/lucao/faculdade/hackathon_glina/dist/advisor-view.js) | Modificado | Orientação visual e placeholder para perguntas consolidadas da agência. |
| [kyc-view.js](file:///home/lucao/faculdade/hackathon_glina/dist/kyc-view.js) | Modificado | Callbacks `onSubmitted` e `onReviewed` para espelhar submissão e decisão humana no backend HTTP. |
| [payment-service.mjs](file:///home/lucao/faculdade/hackathon_glina/server/payment-service.mjs) | Modificado | Sessões com contexto RBAC, leitura autorizada de extratos/carteiras, persistência KYC e trava idempotente da Ponte 1 em `createOrder` e `mint`. |
| [server.mjs](file:///home/lucao/faculdade/hackathon_glina/server/server.mjs) | Modificado | `createAppHandler` exportável e rotas REST `/api/auth/demo-actor`, `/api/statements/:id`, `/api/portfolio`, `/api/portfolio/query` e `/api/kyc/cases/...`. |
| [COBERTURA.md](file:///home/lucao/faculdade/hackathon_glina/docs/COBERTURA.md) | Modificado | Atualização da matriz auditada de D03 e D04 com RBAC HTTP e Ponte 1 no servidor. |
| [user-context.test.js](file:///home/lucao/faculdade/hackathon_glina/tests/user-context.test.js) | Modificado | Testes de normalização, imutabilidade e persistência de tema e colapso da sidebar. |
| [advisor-portal.test.js](file:///home/lucao/faculdade/hackathon_glina/tests/advisor-portal.test.js) | Modificado | Testes de perguntas NL consolidadas (patrimônio, taxas, variação e abstenção em `2030`). |
| [server-rbac.test.js](file:///home/lucao/faculdade/hackathon_glina/tests/server-rbac.test.js) | Novo | Testes HTTP ponta a ponta de RBAC (`401`/`404` entre titulares, assessores, gestores e tenants) e ciclo completo da Ponte 1 (`submit` → `403` Pix → `404` auto-aprovação → `200` analista idempotente → `201` Pix liberado). |

---

## 3. Evidência de Verificação e Testes

- **Ambiente:** Node.js `v22.14.0`, branch `teste` em `/home/lucao/faculdade/hackathon_glina` (`contexto_glina` verificado limpo sem alterações).
- **Comandos executados:**
  ```bash
  for f in dist/*.js server/*.mjs tests/*.js; do node --check "$f" || exit 1; done
  npm test
  git diff --check
  ```
- **Resultado real de `npm test`:**
  - `DamluShares compiled.` / `DamluMarket compiled.`
  - **`56` testes executados · `56` aprovados · `0` falhas** (`duration_ms 6769.50`).

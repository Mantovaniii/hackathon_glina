# Frente 1 — Jornada do cliente e portal institucional

Branch local `teste`, criada de `lucao` em `ca3e4d1`. O estado inicial estava limpo. A implementação está em `hackathon_glina`. O repositório `contexto_glina` foi usado para leitura. Dados, documentos, moedas e decisões da demonstração são FICTÍCIOS / FICTIONAL.

## Evidência de execução

Node v22.14.0, npm 10.9.2, Firefox headless 158.0. Comandos de governança e verificação executados a partir do repositório de implementação:

```sh
git status --short --branch
git checkout -b teste
node -v
npm -v
npm test
node tests/market-contract.test.js
node --experimental-test-isolation=none --test tests/*.test.js
for f in dist/*.js; do node --check "$f" || exit 1; done
git diff --check
python3 /tmp/damlu-frente1-browser.py
```

Trechos da saída real da execução final de `npm test`:

```text
DamluShares compiled.
DamluMarket compiled.
1..17
# tests 17
# suites 0
# pass 17
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 10494.369828
```

O executor isolado reportou os 17 arquivos (13 anteriores e quatro novos). A execução sem isolamento contou os casos individualmente:

```text
1..53
# tests 53
# suites 0
# pass 53
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 11372.134784
```

A primeira execução expôs uma instabilidade no teste legado da EVM. Uma estimativa podia ser reutilizada por 250 ms entre transações consecutivas do Ganache. O teste passou a desativar esse cache e a aguardar o recibo ao verificar rejeições. As asserções continuam exigindo rejeição e preservação dos saldos. A compilação usou os contratos versionados.

O smoke temporário usou WebDriver, perfil limpo, servidor estático em loopback, sem chave Vapi nem API Pix. O roteiro abriu uma hash restrita, percorreu o cadastro de Roberto, solicitou a segunda versão do endereço, aprovou pelo analista e verificou o payload. Conferiu o bloqueio de Clara para Mariana e sua presença para o gestor, as 197/179 cotas, o cenário adverso, aplicação do questionário e nova tentativa em inglês. Também verificou a apresentação do menu móvel na janela de 390 × 844. Saída:

```text
Firefox headless PT/EN, desktop/mobile: hash, shell, KYC submission/replacement/approval, adviser isolation, D02 A/B, D01 adverse/profile/retry OK.
```

## Entregas por item

| Backlog | Fluxo entregue | Evidência / limite |
|---|---|---|
| U1 | Contexto congelado, quatro personas, seletor operacional, início adaptado, rotas filtradas nos dois menus e estado de acesso restrito com retorno. | Teste de matriz de páginas e smoke de hash. A troca de ator é um controle explícito de demonstração. |
| E1, A1 | Cinco conceitos com pré/pós e voz existentes. Diagnóstico com quatro perguntas, três graus de prontidão, aviso de reserva, aplicação opcional. Lacunas da rubrica, analogias por público e nova tentativa. | Os três cenários comparam simultaneamente três alocações. Os anos 0–10 usam centavos inteiros, fatores em BPS e arredondamento por parcela. No adverso, R$ 100 a 50/50 caem para R$ 94,62 no primeiro ano. |
| N1 | Aporte principal único em BRL, chips de R$ 1.000, R$ 10.200 e R$ 25.000, hipóteses expansíveis, comparação A/B, memória do recibo e checklist separado. | O caso de ouro usa o motor original. A planilha independente e o cálculo inverso cabem à sequência. |
| N2, A1 | Resumo por titular em BRL e USD, fluxo e variação econômica, meses negativos e cinco componentes com fontes. Movimentos locais confirmados em seção própria. Painel de carteira com consulta NL e teste de isolamento. | Os 36 extratos continuam conciliados. Mariana lê Ana/Bruno, o gestor inclui Clara, o outro assessor paulista só lê Clara. O alvo RJ recebe 404 de escopo. |
| I1 | Cinco passos, três cadastros FICTÍCIOS, cronômetro, CPF sintético com verificadores, CEP, data/maioridade, residência, origem, confirmação do OCR e reenvio por versão. | Marina exemplifica o caso consistente, Roberto o documento vencido e Carlos a diligência reforçada. Data-base da fixture 29/11/2026. Menores recebem orientação sobre representação. |
| A2 | Cofre por caso atribuído, metadados, busca com fonte/abstenção e parecer de consistência, lacunas, cruzamentos e atenção. Aprovação, rejeição ou reenvio exigem analista e justificativa. | A trilha local registra ator, caso, instante, documento e evidências. Uma correspondência de nome eleva atenção. Só uma revisão humana pode emitir o resultado de elegibilidade. |

## Inventário

| Arquivo | Alteração e responsabilidade |
|---|---|
| `dist/user-context.js` | Novo. Identidade fictícia, navegação, projeção de caso, persistência, filtro e deduplicação de movimentos. |
| `dist/app.js` | Integra os módulos ao shell, à educação, simulação, extrato, Pix e navegação institucional. Carrega o SDK de voz sob demanda. |
| `dist/styles.css` | Seletores de perfil, navegação móvel, foco, medidores, tabela e comparação dos dois cenários. |
| `dist/education-sim.js` | Novo. Modelo quantitativo em centavos/BPS e classificação educacional por respostas. |
| `dist/education-view.js` | Novo. Questionário, gráfico, tabela de dez anos e feedback dos critérios em PT/EN. |
| `dist/advisor-portal.js` | Novo. Vínculos por agência/assessor, consolidação e consulta autorizada ao histórico. |
| `dist/advisor-view.js` | Novo. Cards, tabela, teste de vínculo e consulta em linguagem natural. |
| `dist/kyc-vault.js` | Novo. Validações, versões de documento, autorização, parecer, decisão e auditoria. |
| `dist/kyc-view.js` | Novo. Wizard, fila atribuída, cofre e comandos humanos. |
| `dist/fixtures/fontes-publicas-ficticias.json` | Nova. Registros sintéticos de PEP, sanção e mídia para o parecer. |
| `tests/user-context.test.js` | Novo. Perfis, rotas, armazenamento, projeção e movimentações. |
| `tests/education-sim.test.js` | Novo. Diagnóstico, limites, reprodutibilidade, cenários e perda nominal. |
| `tests/advisor-portal.test.js` | Novo. Reconciliação dos consolidados, isolamento e citações em NL. |
| `tests/kyc-vault.test.js` | Novo. Identidade, idade, quarentena, reenvio, atribuição, cruzamento e decisão auditada. |
| `tests/market-contract.test.js` | Ajuste do provedor de teste e da espera por recibos para verificar transições consecutivas na EVM local. |
| `docs/COBERTURA.md` | Atualização da evidência de D01–D04 e dependências externas. |
| `docs/RELATORIO_FRENTE_1.md` | Novo. Evidências, interfaces e sequência de integração. |

## Contrato de contexto

```ts
type UserContext = Readonly<{
  personaId: 'beginner' | 'standard' | 'patrimonial' | 'institutional'
  role: 'investor' | 'adviser' | 'analyst' | 'secops'
  actorId: string
  tenantId: string
  investorRef: string
  kycStatus: 'not_started' | 'pending_review' | 'needs_documents' | 'approved' | 'rejected'
  walletAddress: string
  jurisdictionCode: string
  riskProfile: null | 'conservative_learning' | 'balanced_diversifier' | 'long_term_patrimonial'
  lang: 'pt' | 'en'
}>
```

`userContext(input)` normaliza e congela o objeto. `transitionContext(ctx, change)` troca a experiência, idioma, interesse educacional ou ator de demonstração. `pagesFor(ctx)` e `canAccessPage(ctx, pageId)` implementam a matriz local. `readContext(...stores)` e `saveContext(ctx, ...stores)` usam `damlu-user-context-v1`, com fallback entre armazenamento local, de sessão e estado volátil. O gestor tem `role: 'adviser'` e `actorId: 'mgr-sp'`. A troca de persona conserva a referência do investidor para permitir continuar do cadastro ao extrato. O seletor de fixture do cadastro muda o titular. As três referências opacas `ana/bruno/clara` reaproveitam os históricos legados, enquanto os nomes no dossiê pertencem aos cenários de onboarding.

### Ponte 1 · KYC → Allowlist/Pix

`submitCase(ctx, dossier, fields)` retorna o caso em `pending_review`. `reviewCase(analyst, dossier, {status, reason, documentType?, expectedRevision}, at?)` exige atribuição e revisão vigente. Para pedir reenvio, indicar `registration`, `address` ou `funds`. A resposta inclui o novo caso e a entrada de auditoria em `audit`. `projectCase(ctx, dossier)` reflete status e jurisdição quando titular e tenant coincidem.

A UI dispara o evento de janela `damlu:kyc-reviewed` uma vez no processamento local de cada nova revisão. Exemplo FICTÍCIO de `CustomEvent.detail`:

```json
{"version":1,"decisionId":"FIC-ana-8","caseId":"FIC-ana","tenantId":"tenant-sp","investorRef":"ana","kycStatus":"approved","eligibility":{"walletAddress":"0x0000000000000000000000000000000000000001","approved":true,"jurisdictionCode":"BR"}}
```

O dossiê local está em `sessionStorage['damlu-fictional-cases-v1']`. Apenas o objeto `eligibility` contém os três argumentos de integração com a allowlist. Antes de qualquer escrita externa, o Core precisa autenticar o ator, recuperar a decisão persistida e o vínculo com a carteira, conferir a política e deduplicar pelo ID da decisão. O evento DOM serve para demonstração e atualização da interface.

### Ponte 3 · Pix/resgate → Extrato

`recordMovement(events, investorContext, operation)` recebe a ordem local em `{id, status:'RECEIPT_READY', amountCents}` ou o resgate em `{id, status:'SETTLED', shares}`. Retorna a coleção com o evento final deduplicado por ID. `recentMovements(events, ctx)` filtra pelos campos do titular. Exemplo de registros FICTÍCIOS:

```json
[{"id":"FIC-P1","tenantId":"tenant-sp","investorRef":"ana","type":"pix","amountCents":1020000},{"id":"FIC-R1","tenantId":"tenant-sp","investorRef":"ana","type":"redemption","shares":2}]
```

A UI vincula o ID da ordem ao titular que a criou em `damlu-orders-v1` e salva movimentos em `damlu-movements-v1`, ambos na sessão. O extrato exibe cotas no resgate porque o serviço atual só informa a quantidade liquidada. Os movimentos da sessão ficam fora do histórico mensal fechado.

### Ponte 4 · Cofre e extrato → assistência opcional por RAG

- `vaultView(actor, dossier)` autoriza o caso e devolve `docs, gaps, matches, attention, humanDecisionRequired`. `askVault(actor, dossier, question, locale)` responde com `{status,text,sources}` ou `{status:'forbidden',code:404}`.
- `getAuthorizedPortfolioView(actor, targetInvestorId?)` devolve somente o recorte autorizado com `rows,totalCents,totalUSDCents` ou o mesmo bloqueio. `askAuthorizedPortfolio(actor, question, locale)` seleciona o recorte e delega a aritmética individual a `answerStatement`. Na resposta individual, o campo `kind` do extrato identifica saldo, taxas, desempenho ou insuficiência. A consulta consolidada usa os saldos finais dos titulares autorizados.
- Para RAG, resolver ator e recurso no servidor **antes** de recuperar trechos. Entregar ao modelo somente campos minimizados e referências autorizadas dessa consulta. Validar citações no retorno, preservar abstenção, manter os cálculos no domínio e deixar decisões humanas no comando autenticado. Avaliar a recuperação híbrida contra as respostas determinísticas PT/EN.

## Sequência imediata para a Frente 2

- [ ] Em `server/server.mjs`, obter ator, tenant, vínculo e carteira da sessão autenticada. Implementar os mesmos testes de leitura por titular, assessor, gestor e analista no HTTP, com 404 uniforme para recursos privados fora do escopo.
- [ ] Persistir estado KYC, versão, justificativa e evidências no Core. Aplicar controle de concorrência e publicar decisão + outbox na mesma transação. Consumir a Ponte 1 de forma idempotente e consultar a elegibilidade durante a criação e confirmação de ordens Pix.
- [ ] Ligar D08 à Sepolia com identidade de rede/contrato fixada, aprovação humana e assinatura apropriada. Congelar parâmetros D02 na ordem, reconciliar confirmações/reorgs e testar duplicatas e falhas antes de emitir recibo ou pagamento fictício de resgate.
- [ ] Estender D02 com resgate inverso e planilha independente. Conferir A/B, IOF, spread, tarifa, truncamento, cotas e residual nos três aportes.
- [ ] No D05, implementar indexador com cursor de bloco/hash, nível de finalidade e replay. Versionar preço/oráculo e validade. Projetar eventos finais da Ponte 3 no ledger por operação, titular e tenant com deduplicação. Comparar saldos com o histórico fechado.
- [ ] Executar o fluxo integrado em ambiente local multi-processo e depois em Sepolia autorizada. Registrar recibos, IDs e links públicos de teste. Programar teste com cinco pessoas, incluindo iniciantes e público 55+, medindo compreensão do recibo, resposta às três perguntas do extrato em 30 s e cadastro em 5 min.

## Limites da evidência

A navegação e as regras novas rodam com arquivos locais, sem internet nem chave Vapi. A demonstração de Pix D08 continua precisando do servidor Node local. Voz Vapi requer serviço configurado. O controle de escopo em JavaScript demonstra a política com fixtures públicas no bundle. Produção requer autenticação, autorização por recurso no servidor, cofre cifrado, validação de arquivos e auditoria durável. Não houve publicação, operação em Sepolia, avaliação de provedor LLM, ensaio de voz real, auditoria de leitor de tela ou pesquisa com cinco pessoas. Os tempos de 30 segundos e cinco minutos são metas de usabilidade pendentes de medição.

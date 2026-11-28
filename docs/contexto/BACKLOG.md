# Backlog Damlu

Todas as tarefas estão **propostas**. P0 é o alvo do protótipo integrado, P1 é avanço seletivo, P2 é pós-hackathon. Escopo de arquivos e comandos descrevem a implementação futura. As referências Dxx apontam para [catálogo v3](desafios-v3.pdf). O catálogo apresenta um desafio a escolher. A cobertura de produto e o nível formal da submissão são decisões distintas.

## P0 · Fundação, jornada e evidências

| ID · épico/história | Dxx | Dep. | Dono/revisor | Escopo previsto | Aceite verificável e comando planejado |
|---|---|---|---|---|---|
| G0 · Congelar contratos | D01–D10 | — | H1/todos | docs, contratos | Quatro donos aceitam invariantes, schemas, fronteiras e cortes. H2 registra regra de submissão e acesso ao laboratório como confirmado ou pendente com impacto explícito. Revisão documental |
| F1 · Ambiente reproduzível | D01–D10 | G0 | H1/H4 | infrastructure, packages/contracts | Ambiente local sobe com fixtures, geração de tipos, migrations e pipelines sem segredo. `make verify-contracts` |
| F2 · Identidade e auditoria | D04,D06–D10 | F1 | H1/H4 | api/identity,audit | Dois tenants, revogação e atribuição de assessor com testes tanto de leitura quanto de escrita. `make test-security` |
| U1 · Shell, design e inclusão | D01–D10 | G0 | H2/H3 | web, packages/ui | Navegação por teclado, erro/pending e alternativa textual em cada tela, funcionando contra mocks. `make test-e2e` |
| E1 · Aprender antes de investir | D01 | U1 | H2/H3 | web/education, fixtures | Cinco conceitos com analogia e exemplo, perfil e diversificação com cenários adversos, pré/pós equivalente, até 15 min, três pessoas externas do público-alvo, registrar ajustes. `make test-e2e` e protocolo humano |
| N1 · Simular e explicar valores | D02 | F1 | H1/H2 | api/finance, web/simulation | Campo único BRL, cenários A/B do PDF reproduzem 197/179 para 10.200, três aportes exemplificados, recibo por etapa, tabela/planilha independente, residual e KYC separado; um iniciante explica recibo sem ajuda. `make test-finance` e protocolo humano |
| N2 · Extrato conciliado | D03 | N1,F2 | H1/H2 | api/portfolio, web/statements, fixtures | 36 extratos em 3 perfis, resumo BRL/USD, fontes por linha, variação com perdas e cinco efeitos fechando saldo, três usuários em até 30 s para as três perguntas. `make test-finance` e protocolo humano |
| I1 · Cadastro com decisão humana | D04 | F2,U1 | H3/H1 | api/kyc, web/kyc, fixtures | Até 8 telas, 3 personas, CPF/CEP/data fictícios validados, motivo por campo, reenvio, painel e revisão humana para elegibilidade. Leigo envia em até 5 min e explica termos. `make test-e2e` e protocolo humano |
| I2 · Política com fonte | D07 | F1,U1 | H3/H4 | fixtures/policies, ai-service, web | Quatro conjuntos documentais aprovados, incluindo regulamento v1/v2; publicar 20 FAQs com fonte e gabarito. Automatizar vigência 60/30 dias, USD 10, checklist, abstenção e instrução indevida. FAQ determinística preserva o fluxo. `make eval-ai` |
| C1 · Token e carteira do usuário | D05,D08,D09 | G0 | H4/H1 | blockchain, web/wallet | Controle demonstrável pelo usuário com carteira descartável, sem seed visível. Quatro regras em transfer/transferFrom, papéis mint/burn e idempotência em emissão. Teste autorizado/negado para cada regra. `make test-chain` |
| C2 · Rastrear a cota | D05 | C1,U1 | H4/H2 | indexer, web/assets | Testnet com saldo e quatro tipos de evento, link por transação, data/quantidade, discrepância e indisponibilidade explícitas, testes de tradução. `make test-chain` |
| P1A · Pix fictício até recibo | D08 | F2,N1,I1,C1,C2 | H1/H4 | api/payments, web/payments | Login simples, webhook assinado idempotente, pagamento certo, emissão testnet e recibo. Falha de pagamento, RPC e repetição testadas. Cronometrar fluxo inteiro até recibo, alvo <60 s, registrar pendência real se exceder. `make test-e2e` |
| P1B · Resgate assinado | D08 | P1A | H1/H4 | api/redemptions, web | Confirmação visual e assinatura ligada à intenção; liberar liquidação fictícia após evento final válido e apenas uma vez. `make test-finance` |
| S1 · Cartório com contestação | D06 | I1,I2,N1 | H3/H1 | api/succession, web | Duas famílias/jurisdições fictícias, percentuais 100%, histórico, comunicação simulada, validação de óbito/identidade, 2 de 3 guardiões, parecer humano, janela de contestação e saídas de portabilidade/resgate simuladas com penalidade. Disputa bloqueia execução. Publicar limites legais fictícios e testar transições. `make test-e2e` |
| M1 · Negociação permissionada | D09 | C1,C2,I1 | H4/H1 | blockchain, api/market, web | EUR/GBP/USD fictícios, oferta→proposta→aceite→liquidação EVM com histórico, uma liquidação por oferta, exemplo aberto de spread/penalidade/preço, P2P aceito e bloqueado com evidência testnet e erro legível. `make test-chain` |
| T1 · Conferir origem e intenção | D10 | U1,C1 | H4/H2 | api/trust, web | Link/código/carteira consultados sem visitar URL, assinatura/validade/revogação testadas. Cinco exemplos falsos e casos legítimos, medir FP/FN, checagem em 10 s e exercício de 30 min. Preview com ABI, parâmetros, destinatário, permissão e risco explicado. `make test-security` |
| T2 · Evidência defensiva | D10 | G0 | H4/H1 | relatório, fixtures defensivas | Confirmar escopo e versão do material oficial. Registrar achados via revisão defensiva, gravidade, impacto, controles e testes das correções. Mapear lacuna ante exigência de três falhas e demonstração se evidência oficial indisponível. `make test-security` |
| X1 · Integração e submissão | D01–D10 | E1,N2,I2,P1B,S1,M1,T1,T2 | H1/H2 | tests/e2e, README, evidências | Jornada com IA e com provedores desligados, matriz por nível, vídeo geral ≤3 min, vídeo D08, licença aberta compatível, créditos e uso de IA, link navegável e repositório público após aprovação. `make verify` e revisão humana |

## P1 · Avançado

| ID | Dxx | Dep. | Dono/revisor | Escopo | Aceite e verificação planejada |
|---|---|---|---|---|---|
| A1 · Adaptar trilha e cenários | D01,D02,D03 | E1,N2 | H2/H1 | web | Feedback e trilha por erro, 3 cenários simultâneos e links sem dados privados, filtros de assessor conforme vínculo. `make test-e2e` |
| A2 · Cofre e inteligência documental | D04,D07 | I1,I2 | H3/H4 | ai-service, api/documents | OCR local/fixture, classificação e busca autorizada, confirmação humana e relatório de lacunas com fontes fictícias. Hybrid RAG avaliado contra lexical. `make eval-ai` |
| A3 · Spike de voz comparativo | D01,D03,D07 | G0 | H3/H2 | relatório de benchmark | Mesmo corpus, hardware e métricas para dois caminhos, documentar indisponibilidade/licença/termos. `make bench-voice` |
| A4 · Lina full duplex | D01,D02,D03,D04,D05,D07,D10 | A3,U1,F2,I2 | H3/H2 | realtime, web | Cumprir gate de voz, evidência visual validada, interrupção e fallback reproduzíveis. `make test-voice` |
| A5 · Resiliência on-chain | D05,D06,D08,D09 | C2,P1B,M1,S1 | H4/H1 | blockchain, indexer | Oráculo histórico, reconciliação/reorg, atestação simulada vencida pausa emissão, guardião substituível e portabilidade revalida D09. `make test-chain` |
| A6 · Resposta observável | D07,D10 | T1,T2 | H4/H3 | trust, ai-service | Alerta legível com fatos auditáveis, comunicação assinada e simulação antes/depois de permissões. `make test-security` |

## P2 · Pós-hackathon

| ID | Dxx | Dep. | Dono/revisor | Escopo | Aceite planejado |
|---|---|---|---|---|---|
| L1 · Identidade e recuperação | D04,D06,D08 | A2,A5 | H4/H3 | auth, blockchain | Recuperação por guardiões independente da sucessão, passkey, limites diários e revisão de privacidade de credenciais seletivas. `make test-security` |
| L2 · Continuidade e escala | D03,D05,D07–D10 | X1 | H1/H4 | infra | Restauração documentada, exercícios em ambiente isolado e comparação custo/capacidade após medição. `make test-recovery` |
| L3 · Conteúdo e transporte | D01,D03,D07 | A1,A4 | H2/H3 | web, realtime | Estudos com público adolescente sob protocolo aprovado, avaliação de WebRTC e paridade de acessibilidade. `make bench-voice` e relatório humano |

## Dependências e caminho crítico

```mermaid
flowchart LR
 G0 --> F1 --> F2 --> I1 --> P1A --> P1B --> X1
 F1 --> N1 --> P1A
 N1 --> N2 --> X1
 F2 --> N2
 G0 --> U1 --> E1 --> X1
 U1 --> I1
 G0 --> C1 --> C2 --> P1A
 U1 --> C2
 C2 --> M1 --> X1
 I1 --> M1
 F1 --> I2 --> S1 --> X1
 U1 --> I2
 I2 --> X1
 I1 --> S1
 N1 --> S1
 U1 --> T1 --> X1
 C1 --> T1
 G0 --> T2 --> X1
 G0 -.-> A3 -.-> A4
 U1 -.-> A4
 F2 -.-> A4
 I2 -.-> A4
```

Cadeia candidata ao caminho crítico é G0 → F1 → F2 → I1 → P1A → P1B → X1. C1 → C2 e N1 devem chegar em P1A a tempo, e M1 e S1 convergem no release. Calcular folgas após estimativas pelos donos. Iniciar em paralelo shell/entrevistas, ABI/regras, corpus e spike, e fundação. Riscos principais incluem provedor de carteira/testnet (H4), sobrecarga do Core (H1), latência de voz (H3), validação com usuários e acesso a evidência D10 (H2/H4). Mapa de evidências e comandos em [TESTING_STRATEGY.md](TESTING_STRATEGY.md).

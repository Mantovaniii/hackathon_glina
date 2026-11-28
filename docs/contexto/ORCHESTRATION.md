# Orquestração humana e da aplicação

| Pessoa | Competências da frente | Ownership | Revisor principal |
|---|---|---|---|
| H1 | Arquitetura, backend, contabilidade e integração | Core, auth compartilhada, ledger, câmbio, extratos, Pix/resgate e release | H4 para dinheiro e operações, H3 para API |
| H2 | Produto, UX, web, acessibilidade e pesquisa | Jornada, componentes, educação, front de voz, evidência com usuários e demo | H3 para conteúdo/voz, H4 para assinatura |
| H3 | IA, recuperação, áudio, políticas e workflows | Serviço de IA, KYC, compliance, sucessão, corpus, evals e gateway realtime | H1 para domínio, H4 para segurança |
| H4 | Solidity, EVM, segurança e operação verificável | Contratos, carteira, indexação, marketplace, Trust, revisão de segurança | H1 para integração e auditoria |

Papéis sugeridos por competência, sem nomes ou capacidade individual presumida. Confirme alocação e tempo no G0. O dono de cada domínio entrega componentes e estados de UI específicos sobre o shell da H2 quando necessário. H2 mantém padrões e avalia a jornada. H1 mantém uma fila de integração e dá prioridade a interfaces bloqueantes.

| Handoff | Evidência antes de integrar |
|---|---|
| H1 → H2/H3 | Respostas de referência, erros, escopos e dados sintéticos para simulação, extrato e sessão |
| H3 → H1/H4 | Contrato de elegibilidade, decisão humana e versão da regra, sem documentos no payload |
| H4 ↔ H1 | ABI, chainId, ID estável de operação, confirmação/reorg e tabela de erros em português |
| H3 ↔ H2 | Eventos de sessão, fixture com cancelamento, evidência visual e degradação textual |
| H4 ↔ H2 | Carteira, preview, confirmação de ação e estados pendente/confirmado |

G0 congela interfaces mínimas. Na sequência, as quatro frentes trabalham com fixtures e adaptadores simulados. Faça integração diária por fatia em um ambiente compartilhado com pesquisa de usuários em paralelo. Reserve o último bloco de trabalho para correções, ensaio e evidência. O dossiê §3 registra 28/11–04/12/2026 BRT. Use o edital para validar prazo e regras de submissão antes de publicar. Se capacidade cair, corte primeiro P2, depois voz nativa, OCR avançado e painéis P1. Para ausências de P0, registre escopo demonstrado e lacunas por Dxx.

## Execução da Lina

Um grafo explícito recebe autenticação e contexto mínimo, escolhe rota por tela/comando antes de classificador, chama um especialista, valida evidência e renderiza texto/card. Um segundo especialista só pode atuar em fluxo pré-definido, como KYC → política. Orquestrador não aprova nem escreve no Core. Teclas, texto e voz usam a mesma política. Busca lexical e vetorial podem rodar em paralelo após filtragem, com prazo comum. Nenhuma coordenação livre entre agentes.

Cada execução tem deadline e cancel token herdados. Graph state guarda IDs e resultados minimizados no escopo do usuário. Sem checkpoint persistente para turnos comuns. Revisão humana durável pertence à máquina de domínio e usa polling/GET autenticado, sem bloquear o grafo de IA. Budget esgotado, fonte revogada ou schema inválido termina em resposta segura e card textual. Contrato de prompts e tools em [PROMPT_ENGINEERING.md](PROMPT_ENGINEERING.md), mídia em [LINA_REALTIME_ARCHITECTURE.md](LINA_REALTIME_ARCHITECTURE.md).

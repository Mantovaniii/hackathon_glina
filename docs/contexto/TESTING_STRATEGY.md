# Estratégia de testes e evidências

Todos os resultados estão pendentes. Cada execução futura registra commit, ambiente, fixtures, versões, comando, N, falhas, responsável e link para evidência. Alvos em [BACKLOG.md](BACKLOG.md) são gates propostos. O usuário deve conseguir reproduzir em ambiente limpo a parte automatizada.

| Comando futuro | Escopo e casos de regressão |
|---|---|
| `make verify-contracts` | OpenAPI e schemas, fixtures válidas/inválidas, compatibilidade e geração TS/Python; teste de contratos Core ↔ AI ↔ web |
| `make test-finance` | Unitários e propriedades para precisão, residual, extremos/negativos, conciliação 36 meses, débito/crédito zero por unidade, repetição concorrente, falha após envio e reorg antes do payout |
| `make test-chain` | Foundry unit/fuzz/invariant: cada regra e combinação, transfer/transferFrom, mint/burn, ID repetido, pausa, ofertas com concorrência/expiração, conservação no settlement e round-trip de ABI |
| `make test-security` | Sessão/CSRF, autorização em dois tenants e RLS real, upload privado, logs/segredos, limites e escopos, assinatura/validade/rollback do registro, teste de dependências e regressões defensivas |
| `make eval-ai` | Corpus e gabarito versionados, respostas diretas e sem evidência, alterações 60/30, citações erradas, instruções indevidas de entrada/documento/tool, vazamento, políticas revogadas e indisponibilidade |
| `make bench-voice`, `make test-voice` | Matriz A/B da arquitetura realtime, interrupção e jitter, eco e falsos VAD, mudo, silêncio, reconexão, logout e cota. Verificar descarte de eventos antigos e fallback |
| `make test-e2e` | Playwright e fixtures: educação → KYC → simulação → Pix → ledger/cota → extrato → compliance → P2P/oferta → sucessão → Trust, com tela pendente, falha, bloqueio e linguagem acessível |
| `make verify`, `make test-recovery` | Agregar P0 no CI e smoke de testnet antes da demo. Exercício de restauração e comparação de dados em P2 |

## Matriz para o README da submissão

| Desafio | Evidência verificável | Gate |
|---|---|---|
| D01 | Link, trilha, pré/pós e relatório anonimizado com três participantes | E1 |
| D02 | Tabela, planilha A/B, recibos, docs KYC e teste iniciante | N1 |
| D03 | 36 extratos, planilha de fechamento, gravação agregada da compreensão | N2 |
| D04 | Casos das três personas, exceções e tempo de cadastro sem contar análise humana | I1/A2 |
| D05 | Explorador testnet, linha do tempo e casos pendente/anômalo | C2 |
| D06 | Duas jurisdições, parecer, trilha e transições aprovadas/bloqueadas | S1 |
| D07 | Corpus, gabarito, logs de fontes e relatório de avaliação | I2/A2 |
| D08 | Vídeo com relógio login→recibo, hashes, resgate e regressões de falha | P1A/P1B |
| D09 | Testnet, transações, teste por regra e exemplo numérico | M1/C1 |
| D10 | Relatório defensivo, protocolo, preview, matriz FP/FN, lacunas ante catálogo | T1/T2 |

## Avaliações e publicação

Corpus IA com split desenvolvimento/validação por intenção e fonte, sem duplicatas entre splits. Medir exatidão factual (# corretas / respondíveis), precisão de citações (# suportadas / citações), abstenção correta (# abstenções corretas / casos sem evidência), cobertura (# respostas / respondíveis), schema válido e Recall@6. Publicar denominadores e p50/p95 e tokens/modelo/rota. Gate inicial sugerido para conjunto retido: ≥90% para exatidão e abstenção correta, 100% das citações críticas suportadas, nenhuma violação observada de autorização, mutação por IA ou saída financeira crítica não sustentada. LLM-as-judge auxilia pontuação semântica, com revisão humana dos casos ambíguos. Trust reporta FP/(FP+VN) e FN/(FN+VP) por classe e evidências de cada erro. Voz segue gate separado.

Nas sessões humanas, identidade fictícia na aplicação, consentimento para pesquisa, guardar tempos e resultados agregados sem áudio bruto. D01 medir aprendizado antes/depois com rubrica comum e anotar ajustes. D03 pedir saldo, variação e motivo sem guiar. D04 pedir o significado do que assinou. D10 medir tempo até resultado e interpretação correta. H2 consolida dados observados e falhas de meta.

Para release, provar invariantes e regressões negativas do P0, executar jornada com IA desligada, verificar link e build limpo, registrar rede e bloco da demo, checar licença e créditos. Demonstração até 3 min com fio condutor educação → custo → Pix/cota → extrato → regras e Trust. Anexar evidências de onboarding, sucessão e mercado ao README. Sinalizar claramente coberturas ausentes e evidências simuladas.

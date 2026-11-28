# Damlu · Instruções de engenharia

A fase atual é planejamento. Comece implementação somente após o aceite humano de G0 em [BACKLOG.md](BACKLOG.md). Preserve [ADD](DAMLU_ARCHITECTURE.md), [dossiê](HACKLAB_GLINA_2026_DOSSIE.md) e [catálogo](desafios-v3.pdf). Catálogo rege requisitos do desafio, dossiê dá contexto, contratos/ADRs aceitos regem implementação. Registre divergências antes de alterar interfaces.

- H1 responde pelo Core, finanças, migrations e integração. H2 responde por produto, frontend e validação com público. H3 responde por IA, realtime, KYC, compliance e sucessão. H4 responde por Web3, Trust e segurança técnica. Veja [handoffs e revisões](ORCHESTRATION.md). Assistentes são opcionais e cada humano responde pelo trabalho que entrega.
- Vincule PR a tarefa, Dxx, contrato e evidência. Informe versões, comandos e resultado real. Não aprove a própria mudança crítica. Mudança incompatível exige revisão dos consumidores e ADR. Mantenha PRs pequenos e sem mudanças em arquivos de outra frente sem alinhar ownership.
- Core determina dinheiro, regras, permissões e estado. IA lê dados autorizados, explica e apoia revisão. Assinatura, aprovação e execução ficam no fluxo autenticado. Nunca use saída de modelo como autorização.
- Use fixtures sintéticas identificadas, testnet/local e credenciais descartáveis fora do código. Sem PII real, segredos, fundos reais, mainnet ou ferramentas genéricas para modelos. Siga [SECURITY.md](SECURITY.md). Confirme autorização humana antes de publicação ou alteração externa irreversível.
- Arquitetura proposta e decisões pendentes em [ADRs](docs/adr/README.md). Contratos em [API_CONTRACTS.md](API_CONTRACTS.md). Gates, evidências e comandos planejados em [TESTING_STRATEGY.md](TESTING_STRATEGY.md).
- Hoje só existem documentos e fontes. Valide alterações com revisão de links, IDs e referências cruzadas. Os comandos de execução documentados são interfaces planejadas, a estabelecer na fundação.

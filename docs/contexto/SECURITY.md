# Segurança e privacidade

Escopo do protótipo inclui ambiente local/isolado e testnet allowlist. Use dinheiro, identidades e documentos fictícios. Dados abertos com fonte/licença servem à pesquisa. A demo pública apresenta fixtures e controles de sessão, sem acesso a infraestrutura interna. Nenhuma evidência de protótipo implica certificação.

## Fronteiras e ameaças

| Fronteira / ativo | Ameaça e impacto | Controle e evidência | Residual / dono |
|---|---|---|---|
| Browser ↔ Core / sessão e recursos | Falsificação, elevação, IDOR e escritas indevidas | OIDC com sessão curta, rotação/revogação, CSRF, RBAC + ABAC por vínculo/tenant, RLS com role sem bypass, testes com dois tenants e papel permitido sem vínculo | Roubo de sessão até revogar / H1 |
| Upload ↔ cofre ↔ IA / documentos | Vazamento, conteúdo ativo, injeção indireta | MIME real, limites, quarentena, parser isolado, sem egress, storage cifrado privado e URL curta após autorização. Enviar só referências minimizadas. Testar arquivo rejeitado e acesso revogado | Parser e retenção externa / H3 |
| Gateway ↔ modelo/tools / voz e policy | Injeção, exposição, loop, ação indevida | Allowlist de tools de leitura, IAM independente, deadlines, origem/ticket e quotas, classificação e fontes aprovadas. Regressão confirma que nenhuma solicitação altera estados ou lê outro tenant | Erros de síntese em casos inéditos / H3 |
| Pix ↔ worker ↔ EVM / saldo e disponibilidade | Replay, duplo mint, reorg, timeout | Assinatura sobre bytes + timestamp (janela proposta 5 min), dedupe, conciliação e IDs on-chain; validar dados da ordem; testes concorrentes e falha de RPC | Finalidade depende da rede / H1 e H4 |
| Carteira ↔ token / permissão | Destinatário adulterado, bypass de política, privilégio admin | Prévia canônica, confirmação vinculada, guardas em todos os caminhos de mutação, funções segregadas, chave de emissão separada, runbook de pausa | Chave testnet comprometida e ordenação externa / H4 |
| Trust ↔ cliente / canal confiável | Registro adulterado ou rollback, URL perigosa | Verificar manifesto assinado com chave pinada, validade e versão monotônica persistida. Normalizar host/ID, tratar homógrafos como distintos, sem navegar. Ajustar heurística com FP/FN | Janela TTL e impostor com aparência semelhante / H4 |
| CI/infra / código, logs e fila | Supply chain, repúdio, DoS | Checks de licença/segredo/dependência, lockfiles e versões pinadas, TLS, egress allowlist, segredos rotacionáveis, quotas por ator/IP, auditoria append-only | Comprometimento upstream ou operador privilegiado / H4 |

Definir privilégios de emissão, pausa e regra em papéis distintos sem exceção de transferência administrativa silenciosa. Sem PII ou hash de documento pessoal on-chain. Rever metadados e possibilidade de vínculo de endereços. Nunca armazenar chave de carteira do usuário no Core ou entregar chave de emissor a agente.

## Matriz de verificação

| Referência | Aplicação no Damlu | Evidência de aceite |
|---|---|---|
| ASVS 5.0.0 V1, V2, V4 | Encoding contextual e escaping, queries parametrizadas, schemas, limites, egress, headers e API | Revisão estática e testes de validação para cada contrato |
| ASVS V5, V6, V7, V8, V10 | Cofre, sessão e OIDC, ABAC/RLS e escopo de tokens | Testes de sessão, upload e autorização por recurso |
| ASVS V11, V12, V13, V14, V16 | Chaves e TLS, CI e rede, minimização, logs e auditoria | Inventário de chaves, regras de rede, logs sanitizados e evidência de permissões |
| GenAI LLM01/02/05/06/07 | Política fora do modelo, saída não confiável, conteúdo minimizado, tools com privilégios mínimos | Eval de fontes, escopos, abstenção e renderização segura |
| GenAI LLM03/04/08/09/10 | Proveniência, isolamento do índice, validação de fatos, limites de inferência | Hash de corpus/assets, teste de revogação, escopo, quotas e custo |
| CERT.br · Autenticação, Golpes e Vazamento | Confirmar canal por fonte independente, avisar com linguagem clara, retirar acesso e preservar evidência mínima | Protocolo 10 s com usuários e simulação de resposta de 30 min |

Mapeamento inicial por capítulo. H4 fixa os requisitos individuais no relatório de aceite. [OWASP ASVS](https://asvs.owasp.org/) · [OWASP GenAI LLM Top 10](https://genai.owasp.org/llm-top-10/) · [OWASP Agentic Applications](https://genai.owasp.org/2025/12/09/owasp-genai-security-project-releases-top-10-risks-and-mitigations-for-agentic-ai-security/) · [CERT.br](https://cartilha.cert.br/fasciculos/).

## Telemetria e resposta

Auditoria segregada registra eventId/date, ator pseudonimizado, tenant, ação/recurso, resultado, reasonCode, policyVersion, approvalId e traceId. IA registra versões, IDs de fontes, métricas e códigos. Não registrar tokens, prompts/transcrições brutas, dados documentais ou segredos. Segregue escrita e leitura, registre leitura, escape quebras de linha, defina retenção proposta de 14 dias para métricas/logs sanitizados de demo e descarte fixtures privadas no fim do evento conforme aceite de G0.

H4 coordena incidente. De 0–5 min, confirmar alerta, abrir registro e proteger evidência sem segredos. De 5–15 min, limitar sessão, segregar serviço ou pausar operações afetadas com H1. De 15–25 min, rotacionar chave/revogar registro conforme escopo, reconciliar efeitos e preparar comunicação simulada com H2. De 25–30 min, conferir recuperação ou manter contenção e registrar pendências. IA resume fatos sob revisão humana. Use canal privado acordado em G0 para relato e triagem, sem publicar detalhes que facilitem abuso. D10 usa revisão defensiva e testes de controles em código autorizado. Evidência pendente do laboratório fica explícita no README.

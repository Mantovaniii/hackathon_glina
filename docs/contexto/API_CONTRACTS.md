# Contratos Damlu v1 · proposta G0

REST JSON em `/v1`, OpenAPI 3.1 e JSON Schema 2020-12. O [OpenAPI inicial](docs/contracts/openapi.yaml) cobre as fronteiras de maior risco. A matriz abaixo especifica o restante para expansão antes de implementar a fatia correspondente. Gere clientes TS/Python, versione eventos separadamente e rejeite alterações incompatíveis em v1. IDs opacos, datas UTC RFC 3339, período YYYY-MM, paginação cursor com limite 50. Escrever dinheiro como decimal em string em unidades principais, moeda e escala explícitas, sem expoente; on-chain quantidade inteira em unidade mínima e cadeia/contrato fixados no recurso.

Sessão OIDC termina no Core, com cookies HttpOnly/Secure/SameSite e CSRF em mutações. Identidade e tenant vêm do contexto autenticado. Investor acessa recursos próprios, Adviser apenas clientes vinculados em leitura, Analyst casos atribuídos, Compliance decisões autorizadas segregadas, Manager operações auditadas no tenant, Admin infraestrutura sem acesso privado implícito. Retornar 404 para recurso privado fora do escopo, 403 para ação negada em recurso acessível. Erro comum `{code,message,traceId,details?}`; 400 schema, 401 sessão, 409 versão/estado/idempotência, 422 regra de negócio, 429 limite com Retry-After, 503 dependência. Sem stack traces. Escritas assíncronas retornam 202 com ID/status e Location. Mutações de negócio obrigam Idempotency-Key, associada ao hash canônico do corpo + ator, tenant, método e rota; mesma chave/corpo retorna resultado estável, divergência retorna 409. Unicidade permanente para efeitos de ledger/chain independente de TTL HTTP.

| Dxx | Método e caminho relativo a /v1 | Entrada → resultado e autoridade |
|---|---|---|
| D01 | GET /education/lessons, POST /education/attempts | ID de lição, quizVersion, answers, phase PRE/POST → score calculado e feedback; próprio |
| D02 | POST /simulations, GET /simulations/{id} | amountBRL → dois ou mais cenários com feeScheduleVersion, steps, shares, residualUSD, expiresAt e fictional; próprio |
| D03 | GET /portfolio, GET /statements/{period} | investorId opcional autorizado → opening, closing, BRL/USD, attribution e sourceRefs; saldo e histórico de ledger |
| D04 | POST /kyc/cases, GET /kyc/cases/{id}, POST /kyc/cases/{id}/documents, POST /kyc/cases/{id}/reviews | Upload binário via autorização curta e quarantena; documentType, digest, tamanho/MIME; decisão humana com reasonCode, expectedVersion e evidências; proprietário envia e revisor atribuído decide |
| D05 | GET /chains/{chainId}/wallets/{address}/events | cursor → observedAtBlock/hash, finality, saldo, eventos tipados e status de reconciliação; leitura de testnet pública separada do perfil privado |
| D06 | POST /beneficiaries, POST /succession/cases, POST /succession/cases/{id}/transitions | Percentuais em BPS, assertiva de fato/documento fictício, action, expectedVersion, evidenceIds; status, janela e resultados; guardião atribuído e revisão humana segregada |
| D07 | POST /assistant/query | sessionId, input, locale, resourceRef opcional → resposta validada, card e citações; auth do recurso em cada tool |
| D08 | POST /payments, GET /payments/{id}, POST /webhooks/pix, POST /redemptions, GET /redemptions/{id} | simulationId + scenarioId + walletId → intent/recibo; webhook assinatura no corpo bruto + eventId/orderId/amount/currency; resgate shares + walletId → intenção para assinatura |
| D09 | POST /market/offers, POST /market/offers/{id}/bids, POST /market/bids/{id}/accept, GET /market/trades/{id} | assetIn/out, amount, price, expiry, expectedVersion → revisão e transação EVM com histórico; titular e contraparte autorizados |
| D06,D08,D09 | POST /approvals/{id}/confirm | Hash do resumo exibido, action, expiração e assinatura quando aplicável → confirmação consumida no commit ou intenção preparada para assinatura local; sem execução via IA |
| D10 | POST /trust/verify, POST /trust/transaction-preview, GET /admin/incidents, GET /admin/audit | tipo/identificador → reconhecido, não reconhecido ou indisponível; chainId/to/data/value/from → efeitos/riscos com proveniência; auditoria restrita |
| Lina | POST /assistant/sessions, WS /assistant/live, DELETE /assistant/sessions/{id} | consentimento/modo → sessão, ticket único efêmero e prazo; renovação por reconexão autenticada; protocolo em [realtime](LINA_REALTIME_ARCHITECTURE.md) |

## Invariantes financeiras

IOF fictício = HALF_UP a 2 casas sobre BRL; descontar; taxa efetiva BRL/USD = cotação × (1 + spread); converter saldo com precisão decimal explícita e truncar USD a centavos (descarte subcentavo registrado como arredondamento); descontar tarifa USD; truncar número de cotas inteiras; residual USD fica em saldo fictício do titular. Rejeitar não positivo, excedente de limites configurados, falta de saldo para tarifa, taxa/cota inválida e tabela vencida. D02 A/B são fixtures publicadas. D08 usa uma simulação vigente, congela versão/hash e jamais recalcula uma ordem já criada com nova cotação.

Extrato divide mês em subperíodos nos fluxos. Para quantidade constante q, preço USD p e FX f, ativo = q × (p1−p0) × f0, FX = q × p1 × (f1−f0), incluindo termo cruzado em FX. Movimentos avaliados no instante do evento, fees separados e sem dupla contagem. Totais internos em precisão decimal, ajuste explícito de arredondamento na exibição. Validação opening + fluxos assinados + efeito ativo + efeito FX + taxas assinadas = closing; cada parcela carrega linhas de origem e metodologia versionada.

Ledger append-only com débitos/créditos balanceados por moeda/ativo dentro de transação, contas de contrapartida explícitas e correção compensatória. Banco é autoridade operacional, ledger é financeiro, evento confirmado é evidência on-chain, documentos aprovados e regra executável versionada governam política. Política divergente bloqueia execução e abre incidente.

## Estados e eventos

| Agregado | Fluxo normal e guardas |
|---|---|
| KYC | DRAFT → SUBMITTED → REVIEW → APPROVED ou NEEDS_DOCUMENTS/REJECTED; reenvio cria versão, só revisor habilitado atualiza elegibilidade |
| Pix | PENDING → PAYMENT_CONFIRMED → MINT_PENDING → SUBMITTED → CONFIRMED → RECEIPT_READY. REJECTED em validação ou expiração antes de confirmar. REQUIRES_REVIEW em estado externo incerto, reorg ou divergência |
| Resgate | DRAFT → SIGNATURE_REQUIRED → SUBMITTED → CHAIN_CONFIRMED → PAYOUT_PENDING → SETTLED. Validar titular, elegibilidade, preço e evento final canonical antes de emitir pagamento fictício; falhas incertas retêm para conciliação |
| Sucessão | DRAFT → REPORTED → VERIFYING → GUARDIANS → HUMAN_REVIEW → CONTESTATION → APPROVED → EXECUTION_PENDING → EXECUTED. 2 de 3 confirmações únicas para avançar, janela vencida e revisão válidas para executar; DISPUTED/REVOKED/REJECTED bloqueiam; NEEDS_DOCUMENTS retorna à verificação |
| Mercado | OPEN → BIDDED → ACCEPTED → SUBMITTED → SETTLED; expiração/cancelamento só antes de liquidação válida; concorrência resolvida pela unicidade na EVM; aceitação revalida saldo, preço, destinatários, carência, concentração, jurisdição |

A aprovação vincula ator, ação, recurso, hash de parâmetros, chainId, destinatário, valor, nonce, validade e policyVersion. Revalidar versão e permissões sob lock ou CAS e consumir nonce junto da mudança durable. Onde usuário envia a transação, contrato aplica guardas de negócio sem depender da UI. Id da emissão é gravado no contrato e derivado de orderId canônico e domínio chainId/contrato. Em timeout buscar esse ID e nonce/hash persistidos antes de tentar novamente. Em reorg, invalidar projeção, bloquear pagamentos pendentes e escalar se já liquidados. Usar número de confirmações configurado por rede antes de fixar o estado.

Envelope de [evento](docs/contracts/event.schema.json). Chave de idempotência de consumidor é consumerId/eventId. Versão crescente por agregado, evento atrasado detectado, lacuna reprocessada, duplicata ignorada. Estado e outbox em mesma transação, consumo idempotente e inserção na inbox em mesma transação do efeito local. Entrega pelo menos uma vez, retry com jitter e quarentena após limite, revisão para replay. Sem PII, texto de usuário ou documentos.

| Produtor | Evento v1 → consumidor | Payload mínimo além do envelope |
|---|---|---|
| KYC | KycSubmitted → revisão; KycApproved → elegibilidade | caseId, policyVersion, decisionId quando aplicável |
| Pagamento | PaymentConfirmed → worker; MintRequested → relayer | orderId, mintOperationId |
| Indexador | MintConfirmed, RedemptionConfirmed → financeiro | operationId, chainId, txHash, blockHash, logIndex |
| Financeiro | StatementGenerated → UI | statementId, period, methodologyVersion |
| Sucessão | SuccessionReported, GuardianConfirmed, SuccessionApproved → revisão/worker | caseId, decisionId, policyVersion quando aplicável |
| Mercado | TradeSettled → projeção | tradeId, chainId, txHash, blockHash, logIndex |
| Trust | SuspiciousActivityDetected, OfficialChannelRevoked → operador/cache | incidentId ou registryVersion, reasonCode |

```mermaid
erDiagram
 TENANT ||--o{ ACTOR : scopes
 ACTOR ||--o{ WALLET : controls
 ACTOR ||--o{ KYC_CASE : opens
 KYC_CASE ||--o{ DOCUMENT : contains
 ACTOR ||--o{ SIMULATION : owns
 SIMULATION ||--o{ PAYMENT_ORDER : references
 PAYMENT_ORDER ||--o| MINT_INTENT : owns
 WALLET ||--o{ TOKEN_EVENT : observes
 LEDGER_TX ||--|{ LEDGER_ENTRY : balances
 ACTOR ||--o{ STATEMENT : receives
 ACTOR ||--o{ SUCCESSION_CASE : opens
 SUCCESSION_CASE ||--o{ CONFIRMATION : collects
 OFFER ||--o{ BID : receives
 OFFER ||--o| TRADE : settles
 POLICY_DOCUMENT ||--|{ POLICY_VERSION : versions
```

Restrições propostas incluem FKs com tenant, unicidade actor/case/guardian, unique chainId/txHash/logIndex com blockHash para versão observada, unique operação de ledger por tipo e referência. Migrations sob revisão H1. Contrato da IA em [prompts](PROMPT_ENGINEERING.md).

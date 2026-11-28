# Hackathon Damlu

Aplicação web local para o Hacklab Glina 2026. Usa o kit oficial da Lina e dados **inteiramente fictícios**. A interface foi inspirada no tom visual sóbrio da [Glina](https://glina.tech/) e em padrões de clareza de fintechs, sem copiar conteúdo ou código do site.

## Executar

Requer Python 3 ou Node.js 22 para os testes. Não há dependências de aplicação.

```bash
cd '/home/sagan/Documents/Codex/2026-11-27/s/outputs/Hackathon Damlu'
npm test
npm run serve
```

Abra `http://127.0.0.1:4173/` no navegador. O site também pode ser servido por qualquer hospedagem estática a partir de `dist/`.

## O que funciona agora

- **D01:** cinco lições com pré e pós resposta, comparação de pontuação por conceito, variantes de explicação por perfil, diversificação conceitual, ditado quando o navegador oferece SpeechRecognition e leitura por SpeechSynthesis. A classificação por palavras reconhecidas é demonstrativa e pode errar; exige validação com três pessoas externas.
- **D02:** simulador determinístico de BRL para USD e cotas; IOF, spread, taxa fixa, arredondamento, residual e recibo; cenários A/B reproduzem 197 e 179 cotas para R$ 10.200; Lina textual explica as linhas.
- **D03:** 12 meses de extratos sintéticos para três perfis, fechamentos mensais e continuidade entre meses, patrimônio BRL/USD, perdas explícitas, efeitos separados e perguntas sobre saldo, rendimento ajustado por fluxos e taxas com IDs das linhas de origem. O assistente se abstém quando falta dado.
- **D04–D10:** telas e regras locais testadas para checklist cadastral, projeção de eventos finalizados, percentuais e bloqueio de sucessão, FAQ com abstenção, estados de Pix simulado, elegibilidade de transferência e correspondência exata de canal. São demonstrações sem decisão de identidade, pagamento, emissão, liquidação ou verificação real.
- Interface em português e inglês, responsiva, com as dez poses da Lina convertidas do kit PNG para WebP transparente.

## Voz com Vapi

O botão de conversa ao vivo fica desativado até o time configurar `dist/config.js` com **chave pública** e `assistantId`. Nunca incluir chave privada. Ao iniciar, a interface pede consentimento e carrega o widget oficial da Vapi. Essa integração **não foi testada em uma conta Vapi** e não há garantia de full duplex, transcrição correta ou custo até o spike com credenciais, idiomas e dispositivos reais. O modo textual e o ditado do navegador permanecem disponíveis. A transcrição de ditado não é armazenada; a avaliação usa apenas a resposta confirmada pelo usuário.

## Lacunas para submissão avançada

| Desafio | Próximo marco necessário |
|---|---|
| D01 | Vapi configurada e validada; interrupção real, métrica de aprendizagem com avaliação robusta; teste com três pessoas. |
| D02 | KYC fictício completo e checklist; comparação lado a lado, planilha independente e validação com iniciante. |
| D03 | Motor financeiro e autorização por usuário no backend; painel de assessor/gestor; teste com três pessoas. |
| D04 | Formulário persistente, validações CPF/CEP/datas com dados inventados, cofre e revisão humana. |
| D05 | Carteira controlada pelo usuário, contratos e indexador em testnet autorizada. |
| D06 | Workflow versionado, guardiões 2/3, contestação e revisão humana durável. |
| D07 | Corpus aprovado e versionado, recuperação com fontes, abstenção testada. |
| D08 | Pix fictício com webhook assinado, idempotência, ledger, testnet e recibo final. |
| D09 | Contrato permissionado, ofertas, assinatura e liquidação testnet com guardas. |
| D10 | Registro assinado de canais, preview de transação e laboratório defensivo autorizado. |

Documentos de origem preservados em [`docs/contexto/`](docs/contexto/). Plano incremental em [`docs/IMPLEMENTATION.md`](docs/IMPLEMENTATION.md). Nenhuma etapa do protótipo movimenta fundos ou usa dados pessoais reais.

# Plano de implementação Damlu

> Protótipo local com dados sintéticos. O pedido do usuário autoriza iniciar a implementação antes do aceite G0 proposto nos documentos de contexto; as decisões técnicas continuam propostas.

## Fatias

1. Fundação: site estático modular, ativos Lina do kit oficial, idioma PT/EN, navegação responsiva e módulos de cálculo testáveis.
2. D01: trilha de cinco conceitos, perfis, pré/pós por respostas, progresso e adaptação por erro. Voz no navegador com fallback textual; Vapi somente quando houver configuração real e consentimento.
3. D02: simulação determinística com parâmetros fictícios publicados, etapas e recibo.
4. D03: 12 meses de dados fictícios para três perfis, conciliação por efeito e perguntas ancoradas em fontes.
5. D04–D10: fluxos locais demonstrativos, sem identidade, dinheiro, blockchain ou compliance reais. Documentar lacunas de serviço.

## Verificações

- Testes de cálculo para D02, fechamento dos extratos D03 e respostas sem dados.
- Teste de integridade dos ativos e smoke test HTTP.
- Revisão visual em desktop e celular, quando navegador de QA estiver disponível.

## Estrutura

- `dist/`: site pronto para servir sem build.
- `src/`: módulos de domínio copiados para `dist/` no empacotamento.
- `tests/`: testes Node nativos.
- `docs/`: plano e limites.

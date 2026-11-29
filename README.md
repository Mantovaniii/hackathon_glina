# Hackathon Damlu

Aplicação web local para o Hacklab Glina 2026. A plataforma usa imagens da Lina, conteúdo e dados fictícios, interface PT/EN e apresenta as funções como uma jornada financeira única. A referência de requisitos e lacunas está em [docs/COBERTURA.md](docs/COBERTURA.md).

## Executar

Requer Node.js 22. O SDK Web oficial da Vapi é empacotado localmente para o navegador.

```bash
cp -n .env.example .env
# Preencha VAPI_PUBLIC_KEY e VAPI_ASSISTANT_ID com valores públicos de sua conta.
npm install
npm run prepare:config
npm run prepare:trust
npm test
npm run serve
```

Abra `http://127.0.0.1:4173/` para conhecer a Damlu. Em **Login**, use um e-mail fictício para abrir o painel com a sessão de demonstração do servidor local. O servidor Node entrega a plataforma e a API local Pix/cota; `dist/` contém a interface estática. O fluxo está descrito em [docs/PIX_COTA.md](docs/PIX_COTA.md). Para publicar a voz configurada, gere `dist/config.js` antes de empacotar; esse arquivo contém somente a chave **pública** e o ID do assistente. `.env` e `dist/config.js` são ignorados pelo Git. A chave privada `TRUST_SIGNING_KEY_PKCS8_BASE64` nunca é publicada; `prepare:trust` assina um registro de demonstração e publica apenas a assinatura e a chave pública. Não use o registro fictício como autenticação de canais reais.

O botão “Fale com a Lina” inicia a chamada diretamente pelo SDK Web da Vapi. A chamada usa a voz feminina Clara (Vapi V2), apresentação da Lina e perguntas educativas ajustadas ao perfil e ao idioma. Falas finais do usuário transcritas pela Vapi atualizam as métricas por conceito; falas da Lina não pontuam. A conversa ao vivo, a captura da transcrição e a interrupção ainda precisam ser verificadas na conta e nos dispositivos escolhidos. A avaliação automática é indicativa e pode errar. O fluxo Pix/cota usa cobrança, emissão e resgate fictícios persistidos localmente. O mercado em `#market` executa uma simulação local de transferências e ofertas; o contrato equivalente foi testado em EVM local. Veja [docs/MERCADO.md](docs/MERCADO.md). Não movimenta dinheiro nem cria cotas reais.

## Verificação

`npm test` executa testes de cálculo financeiro, extratos, aprendizagem, políticas, regras, assinatura e contratos em EVM local. A matriz em [docs/COBERTURA.md](docs/COBERTURA.md) distingue o que está implementado do que exige rede de teste, serviço externo ou teste com pessoas. `npm run compile:contract` compila os contratos. Para implantar o mercado pela carteira operadora sem exportar chave privada, use `/testnet-setup.html` no navegador com MetaMask; a operação depende da assinatura do titular e ainda não foi executada. Após a implantação, `/testnet-market.html` permite aprovar carteiras e negociar moedas fictícias diretamente no contrato de Sepolia. `npm run deploy:testnet` é um script separado do contrato de cotas e exige chave local do implantador em `.env`. Documentos de origem estão em [docs/contexto](docs/contexto).

# Lina · Arquitetura full duplex

Status proposto. Full duplex exige microfone ativo enquanto toca a resposta e interrupção real. P0 entrega texto, cards e ações acessíveis. P1 começa pelo pipeline modular local por controle de evidência e fallback, e compara uma alternativa nativa. A voz jamais autoriza operações. Consentimento deve advertir sobre dados reais e identificar processamento externo quando habilitado. Para a demo pública, mídia externa restrita a clipes sintéticos aprovados. Áudio livre fica local quando disponível, caso contrário use texto.

```mermaid
flowchart LR
 B[Browser AEC, worklets, legendas] <-->|WSS bidirecional| G[Gateway sessões, VAD, turnos]
 G --> S[STT parcial e final]
 S --> R[Supervisor e especialista]
 R --> T[Tools autorizadas e Core]
 T --> V[Validação e renderizador]
 V --> B
 V --> Y[TTS por frase validada]
 Y --> G
```

## Transporte e ciclo de sessão

WSS inicialmente por simplicidade e cancelamento com sequência explícita. WebRTC/Opus é candidato se perdas, jitter ou TCP head-of-line impedirem a meta, com negociação, TURN e custos medidos. Navegador usa getUserMedia com AEC, supressão de ruído e ganho quando suportados, AudioWorklet para amostrar e controlar playout, indicador de mic e teclas para silenciar/parar. Downlink e uplink permanecem simultâneos. Speech VAD local oferece corte imediato; VAD do gateway finaliza limites de fala. Pré-roll inicial 200 ms, confirmação de 100 ms de fala, endpointing por 450 ms de silêncio, teto de 20 s por turno. Calibrar com ruído, eco e estilos de fala. STT multilíngue incremental por janelas e texto estável, com transcrição parcial revisável. STT final dispara roteamento. Valor ditado pede conferência visual e parsing validado. TTS por sentenças já verificadas, com dicionário pt-BR para siglas, moedas e números.

POST /v1/assistant/sessions com mode=text|voice e consentVersion quando houver microfone; retorna sessionId, grace/expiry e ticket descartável (TTL 30 s). Conectar WS com origem permitida e cookie, autenticar primeiro evento com ticket fora da URL. Bloquear qualquer mídia antes do aceite, sessão vinculada a ator/tenant/dispositivo e um socket ativo por sessão. Inatividade 60 s, duração máxima proposta 10 min, reconexão em 15 s dentro da validade com novo ticket e novo epoch; fechar socket antigo e cancelar turno pendente. Retomar somente mensagens validadas e cursor de controle, sem replay de áudio ou reexecução de tool. Logout ou revogação encerram sessão e captura. Atualizar escopo antes de cada tool e entrega de evidência. Buffer de áudio em memória com retenção só do necessário ao turno; descartar ao encerrar. Nenhuma transcrição bruta permanente, memória sanitizada expira com a sessão, logs recebem métricas e versões. Sessão textual acessível mesmo sem mic ou provedor.

## Protocolo v1

Eventos JSON `{v:1,type,sessionId,epoch,seq,turnId?,responseId?,traceId?,payload}`. Sequência monotônica por direção/epoch, rejeitar duplicados, detectar lacunas. Frames binários têm cabeçalho versionado com epoch, seq, turnId e responseId numéricos, flags e sampleCount, serializados em network byte order, seguidos por PCM s16le mono em blocos de 20 ms. Uplink 16 kHz (640 bytes PCM), downlink 24 kHz (960 bytes PCM). Adaptador resampleia a taxa do provedor. Negociar codecs via session.ready, antes da mídia. Layout fixo em 20 bytes antes do PCM: version u8, flags u8, sampleCount u16, epoch u32, seq u32, turnId u32 e responseId u32. Flags zero em v1, responseId zero no uplink, turnId zero antes de alocação pelo servidor. IDs não podem dar a volta na sessão. H2/H3 confirmam fixture binária no G0.

| Direção | Eventos e payload |
|---|---|
| C→S | session.authenticate(ticket), input.text(text), input.mute(enabled), response.cancel(responseId,playedSeq), playout.ack(responseId,playedSeq), session.close |
| S→C | session.ready(codecs,epoch,expiresAt), speech.started/ended, transcript.partial/final(text,revision), tool.pending(label), evidence.ready(cardId,sourceRefs), response.text.delta(text), response.audio.start/end(codec), turn.cancelled(reason), response.done, error(code,retryable), session.closed |
| Ambos | media frame e heartbeat; cada frame só vale para epoch e fluxo ativos |

Processo do cliente: CONNECTING → READY → CLOSED; captura e reprodução têm estados independentes. Por turno no servidor: LISTENING → FINALIZING → ROUTING → VALIDATING → SPEAKING → DONE. CANCELLED é terminal e pode ser alcançado durante qualquer processamento ativo. Ao detectar fala durante reprodução, parar localmente e limpar fila, mandar cancel e seguir capturando. Servidor invalida geração, cancela STT/LLM/tool/TTS antigos quando aplicável e fecha resposta; resultados tardios não reativam turno. Replay/frames tardios descartados por epoch/responseId. Histórico guarda somente frases confirmadas pelo cursor tocado ou card exibido, distinguindo interrupção parcial. Cancelamento não desfaz operação externa já autorizada em outro canal. Cloud adapter propaga cancel/truncate conforme API.

Limites iniciais propostos: 1 sessão áudio por usuário, 50 frames/s nominais com burst controlado, fila de playout até 200 ms e ingress até 500 ms, limite verificável de concorrência por worker, timeout de tool 2 s e deadline global de 8 s. Excedente de fila suspende output e sinaliza degradação; uplink com lacuna invalida transcript do trecho e pede repetição ou texto. Heartbeat a cada 15 s, falha após dois. Medir cada salto com relógio monotônico, correlacionar IDs, nunca registrar áudio ou credencial.

## Alternativas e pesquisa documental

Leitura em 27/11/2026. Valores publicados não confirmam disponibilidade para conta/região nem aptidão para demo. Antes do spike registrar modelo exato, quota/termos no painel, licença de pesos e voz, hardware, custo e opt-in, e executar smoke test sintético com rate limit. Sem upgrade automático.

| Opção | Avaliação e restrições |
|---|---|
| Gemini Live API | API bidirecional nativa com eventos de tool e interrupção. Tabela oficial consultada lista free tier para modelos Live e uso dos dados para melhoria nesse tier. Candidato exclusivamente sintético. Avaliar controle sobre áudio espontâneo e se o adaptador consegue bloquear afirmações pré-validação. [Live](https://ai.google.dev/gemini-api/docs/live) · [Preços](https://ai.google.dev/gemini-api/docs/pricing/) |
| OpenAI GPT-Realtime-2 | Candidato de referência paga. A página do modelo consultada indica que Free não é suportado. Fora do caminho gratuito. [Modelo](https://developers.openai.com/api/docs/models/gpt-realtime-2) |
| Qwen3-Omni-30B-A3B-Instruct | Pesos Apache-2.0, saída de voz em streaming. Candidato nativo local após validar idiomas de entrada/saída, VRAM, ferramentas e interrupção. Streaming de saída não comprova duplex. [Repositório](https://github.com/QwenLM/Qwen3-Omni) · [Model card](https://huggingface.co/Qwen/Qwen3-Omni-30B-A3B-Instruct) |
| Modular local | Silero VAD MIT, faster-whisper multilíngue small int8 como base e large-v3-turbo se houver GPU, Qwen3-4B para texto estruturado, Piper GPL-3.0 com voz pt-BR escolhida após verificar licença individual. Janelas com sobreposição no faster-whisper em vez de presumir streaming nativo. Sem custo de chamada, com custo de máquina, empacotamento e observância de licenças. [Silero](https://github.com/snakers4/silero-vad) · [faster-whisper](https://github.com/SYSTRAN/faster-whisper) · [Qwen3](https://huggingface.co/Qwen/Qwen3-4B) · [Piper](https://github.com/OHF-Voice/piper1-gpl) |
| Modular hospedado | Groq publica tabela Free Plan Limits e STT Whisper por arquivo. Útil para ensaios em segmentos e LLM textual conforme modelo/conta. Confirmar política de dados e suporte real ao modo antes de habilitar. [Limites](https://console.groq.com/docs/rate-limits) · [STT](https://console.groq.com/docs/speech-to-text) |
| Dados abertos | PTAX/Olinda para pesquisa de histórico, sem alimentar recibo fictício ao vivo. Congelar parâmetros versionados A/B para demo e registrar origem de qualquer benchmark público. [BCB](https://dadosabertos.bcb.gov.br/dataset/dolar-americano-usd-todos-os-boletins-diarios) |

Nativo pode preservar prosódia e reduzir estágios, mas tem menor visibilidade sobre transcrição/decisões e pode emitir fala antes da evidência. Modular permite trocar cada estágio, medir WER e tocar somente resposta verificada, ao custo de latência de endpointing e múltiplos estágios. Se o nativo não expuser uma barreira verificável de saída, limitar a conversas educativas pré-aprovadas ou não utilizar. Casos financeiros/normativos usam o renderizador validado e TTS. Fallback ordenado por capacidade testada inclui voz por turnos explícita, depois texto. Falha de provedor sempre preserva o texto e o card.

## Benchmark e gate de publicação de voz

FLEURS oferece base multilíngue para WER, VoiceBench cobre instruções faladas e variação de locutor/ambiente, faster-whisper publica tempo e memória para transcrever 13 minutos, sem medir latência de diálogo. No teste publicado para small int8, beam 5, oito threads em i7-12700K e sem batching, faster-whisper reportou 1 min 42 s e 1.477 MB de RAM para esse arquivo. Use o dado para dimensionar o ensaio local, sem extrapolar para a latência da Lina. O relatório Qwen fornece referências multimodais do próprio fornecedor. São resultados com protocolos distintos. Usar o mesmo fixture, dispositivo e perfil de rede para ambos os candidatos antes de decidir. [FLEURS](https://arxiv.org/abs/2205.12446) · [VoiceBench](https://aclanthology.org/2026.tacl-1.18/) · [Benchmark faster-whisper](https://github.com/SYSTRAN/faster-whisper#benchmark) · [Qwen3-Omni](https://github.com/QwenLM/Qwen3-Omni).

A3 usa pelo menos 60 turnos sintéticos (equilibrar simples, tool, ambíguo, silêncio/ruído e barge-in) e sessões frias/quentes identificadas. Testar microfone e caixa de som, fone, dispositivo móvel e rede degradada. Medir p50/p95 fim da fala→primeiro áudio útil, detecção→silêncio e fala→detecção, WER pt-BR, erros em valores/moedas, taxa de interrupção, perdas/eco, RMS de silêncio, variação de qualidade auditiva por revisão cega, downloads/RAM/VRAM e custo por minuto. Para concorrência, publicar sessões, erros e memória observados. Metas propostas para A4: p95 ≤2 s em perguntas simples e ≤300 ms VAD→silêncio, nenhum frame tardio tocado nem valor sem evidência na suite, fallback textual reproduzível. Qualquer limiar de WER/naturalidade será aprovado com baseline do spike. Relatar N, ambiente, versões, casos indisponíveis e resultados brutos sanitizados. Nenhuma medição própria realizada.

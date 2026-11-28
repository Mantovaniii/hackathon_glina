export function voiceFailureMessage(failure,locale='pt'){
  const en=locale==='en';
  const name=String(failure?.error?.name||failure?.error?.error?.name||failure?.name||'');
  const type=String(failure?.type||'');
  const stage=String(failure?.stage||'');
  const combined=`${name} ${type} ${failure?.error||''}`;
  if(/NotAllowedError|PermissionDeniedError|permission.*denied/i.test(combined))return en?'Microphone permission was denied. Allow microphone access for this site in your browser settings, then try again.':'A permissão do microfone foi negada. Permita o microfone para este site nas configurações do navegador e tente novamente.';
  if(/NotFoundError|DevicesNotFoundError/i.test(combined))return en?'No microphone was found. Connect a microphone and try again.':'Nenhum microfone foi encontrado. Conecte um microfone e tente novamente.';
  if(/NotReadableError|TrackStartError/i.test(combined))return en?'The microphone is unavailable. Close other apps using it, then try again.':'O microfone está indisponível. Feche outros aplicativos que o estejam usando e tente novamente.';
  if(/microphone-preflight/i.test(stage+' '+type))return en?'The browser could not open the microphone. Try the page in Chrome or Edge and allow microphone access.':'O navegador não conseguiu abrir o microfone. Teste a página no Chrome ou Edge e permita o acesso ao microfone.';
  if(/audio-start-failed/i.test(type))return en?'The browser blocked audio playback. Tap the page and start the call again.':'O navegador bloqueou a reprodução de áudio. Toque na página e inicie a chamada novamente.';
  if(/web-call-creation|start-method-error|daily-error/i.test(stage+' '+type))return en?'Vapi could not connect the call. Check your internet connection and try again.':'A Vapi não conseguiu conectar a chamada. Confira sua internet e tente novamente.';
  return en?'The call failed. Try Chrome or Edge with microphone access enabled.':'A chamada falhou. Tente no Chrome ou Edge com o microfone permitido.';
}

export function voiceFailureCode(failure){
  const stage=String(failure?.stage||failure?.type||'unknown').replace(/[^a-z0-9-]/gi,'').slice(0,45);
  const name=String(failure?.error?.name||failure?.name||'').replace(/[^a-z0-9-]/gi,'').slice(0,45);
  return [stage,name].filter(Boolean).join(' / ');
}

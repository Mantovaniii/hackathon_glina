const decodeBase64Url=value=>Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));

export async function verifySignedRegistry(registry){
  try{
    if(registry?.algorithm!=='Ed25519'||!registry?.publicKey||!registry?.payload||!registry?.signature)return false;
    if(Date.parse(registry.payload.expiresAt)<=Date.now())return false;
    const key=await crypto.subtle.importKey('jwk',registry.publicKey,{name:'Ed25519'},false,['verify']);
    return await crypto.subtle.verify('Ed25519',key,decodeBase64Url(registry.signature),new TextEncoder().encode(JSON.stringify(registry.payload)));
  }catch{return false}
}

export function checkRegisteredIdentifier(registry,value){
  const identifier=String(value||'').trim().toLowerCase();
  if(!identifier||identifier.length>240||/\s/.test(identifier))return {status:'unknown'};
  return {status:registry?.payload?.identifiers?.includes(identifier)?'known':'unknown'};
}

export function previewTransaction({to,data}){
  const contract=String(to||'').toLowerCase();
  const calldata=String(data||'').toLowerCase();
  const knownContract='0x1111111111111111111111111111111111111111';
  if(!/^0x[0-9a-f]{40}$/.test(contract)||contract!==knownContract)return {functionName:'unknown',risk:'danger',reason:'unknown contract',recipient:null,amount:null};
  if(!/^0x[0-9a-f]{136}$/.test(calldata))return {functionName:'unknown',risk:'danger',reason:'unknown or malformed call',recipient:null,amount:null};
  const selector=calldata.slice(2,10);
  const functionName=selector==='a9059cbb'?'transfer':selector==='095ea7b3'?'approve':'unknown';
  if(functionName==='unknown')return {functionName,risk:'danger',reason:'unknown function',recipient:null,amount:null};
  const recipient='0x'+calldata.slice(34,74);
  const amount=BigInt('0x'+calldata.slice(74,138));
  const unlimited=amount===(2n**256n-1n);
  return {functionName,risk:unlimited?'danger':functionName==='approve'?'attention':'low',reason:unlimited?'unlimited approval':functionName==='approve'?'token allowance':'token transfer',recipient,amount:amount.toString()};
}

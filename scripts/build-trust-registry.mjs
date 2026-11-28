import { readFileSync, writeFileSync } from 'node:fs';
import {resolve} from 'node:path';
import {generateKeyPairSync,createPrivateKey,createPublicKey,sign} from 'node:crypto';

const root=resolve(import.meta.dirname,'..');
const envPath=resolve(root,'.env');
let env=readFileSync(envPath,'utf8');
let key=env.match(/^TRUST_SIGNING_KEY_PKCS8_BASE64=(.+)$/m)?.[1];
if(!key){
  const generated=generateKeyPairSync('ed25519');
  key=generated.privateKey.export({format:'der',type:'pkcs8'}).toString('base64');
  env+=`\nTRUST_SIGNING_KEY_PKCS8_BASE64=${key}\n`;
  writeFileSync(envPath,env,{mode:0o600});
}
const privateKey=createPrivateKey({key:Buffer.from(key,'base64'),format:'der',type:'pkcs8'});
const publicKey=createPublicKey(privateKey).export({format:'jwk'});
const payload={version:'local-demo-v1',issuedAt:'2026-11-27T00:00:00Z',expiresAt:'2027-12-31T23:59:59Z',identifiers:['demo.damlu.local','demo-001']};
const signature=sign(null,Buffer.from(JSON.stringify(payload)),privateKey).toString('base64url');
writeFileSync(resolve(root,'dist/fixtures/registro-assinado.json'),JSON.stringify({algorithm:'Ed25519',publicKey,payload,signature},null,2)+'\n');
console.log('Signed local registry generated.');

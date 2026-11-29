import {createServer} from 'node:http';
import {readFile,appendFile} from 'node:fs/promises';
import {resolve,relative,extname} from 'node:path';
import {randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {PaymentService} from './payment-service.mjs';

const root=resolve(import.meta.dirname,'..');
const dist=resolve(root,'dist');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.md':'text/markdown; charset=utf-8'};
function send(res,status,data,headers={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});res.end(JSON.stringify(data))}
async function body(req){let text='';for await(const chunk of req){text+=chunk;if(text.length>60_000)throw Object.assign(new Error('Corpo muito grande.'),{status:413})}return text}
function parseJson(raw){try{return raw?JSON.parse(raw):{}}catch{throw Object.assign(new Error('JSON inválido.'),{status:400})}}
const cookieToken=req=>req.headers.cookie?.split(';').map(x=>x.trim()).find(x=>x.startsWith('damlu_demo='))?.slice(11)||'';
function sameOrigin(req){if(!req.headers.origin)return;const expected=`http://${req.headers.host}`;if(req.headers.origin!==expected)throw Object.assign(new Error('Origem não permitida.'),{status:403})}

export function createAppHandler({service,staticDir=dist}){
  const requireSession=async req=>{const session=await service.session(cookieToken(req));if(!session)throw Object.assign(new Error('Entre na demonstração.'),{status:401});return session};
  return async(req,res)=>{
    try{
      const url=new URL(req.url,`http://${req.headers.host||'127.0.0.1'}`);const path=url.pathname;
      if(path.startsWith('/api/')){
        if(req.method!=='GET'&&path!=='/api/webhooks/pix')sameOrigin(req);
        if(req.method==='GET'&&path==='/api/health')return send(res,200,{ok:true,mode:'fictional-local'});
        if(req.method==='POST'&&path==='/api/auth/start'){
          const input=parseJson(await body(req));
          const result=await service.startLogin(input.email,input.investorRef);
          return send(res,200,result);
        }
        if(req.method==='POST'&&path==='/api/auth/verify'){
          const input=parseJson(await body(req));const result=await service.verifyLogin(input.challengeId,input.code,input.publicKey);
          return send(res,200,{profile:result.profile},{'Set-Cookie':`damlu_demo=${result.token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400`});
        }
        if(req.method==='POST'&&path==='/api/auth/demo-actor'){
          const input=parseJson(await body(req));const result=await service.createActorSession(input,cookieToken(req));
          return send(res,200,{profile:result.profile},{'Set-Cookie':`damlu_demo=${result.token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400`});
        }
        if(req.method==='GET'&&path==='/api/session'){
          const session=await requireSession(req);return send(res,200,{profile:await service.sessionProfile(session)});
        }
        const stmtMatch=path.match(/^\/api\/statements\/([a-z0-9-]+)$/);
        if(stmtMatch&&req.method==='GET'){
          const session=await requireSession(req);return send(res,200,await service.getAuthorizedStatement(session,stmtMatch[1]));
        }
        if(req.method==='GET'&&path==='/api/portfolio'){
          const session=await requireSession(req);const target=url.searchParams.get('target')||undefined;
          return send(res,200,await service.getAuthorizedPortfolio(session,target));
        }
        if(req.method==='POST'&&path==='/api/portfolio/query'){
          const session=await requireSession(req);const input=parseJson(await body(req));
          return send(res,200,await service.queryAuthorizedPortfolio(session,input.question,input.locale));
        }
        if(req.method==='GET'&&path==='/api/kyc/cases'){
          const session=await requireSession(req);return send(res,200,await service.listKycQueue(session));
        }
        const kycMatch=path.match(/^\/api\/kyc\/cases\/([a-z0-9-]+)\/(submit|review|query)$/);
        if(kycMatch&&req.method==='POST'){
          const session=await requireSession(req);const [,investorRef,action]=kycMatch;const input=parseJson(await body(req));
          if(action==='submit')return send(res,200,await service.submitKycDossier(session,investorRef,input));
          if(action==='review')return send(res,200,await service.reviewKycDossier(session,investorRef,input));
          if(action==='query')return send(res,200,await service.queryKycVault(session,investorRef,input.question,input.locale));
        }
        if(req.method==='GET'&&path==='/api/orders'){const session=await requireSession(req);return send(res,200,{orders:await service.listOrders(session)})}
        if(req.method==='POST'&&path==='/api/orders'){
          const session=await requireSession(req);const input=parseJson(await body(req));const order=await service.createOrder(session,input.amountBRL,req.headers['idempotency-key'],{requireKyc:input.requireKyc});return send(res,201,{order});
        }
        const match=path.match(/^\/api\/orders\/([0-9a-f-]+)(?:\/(demo-confirm|reconcile))?$/);
        if(match){const session=await requireSession(req);const [,id,action]=match;
          if(req.method==='GET'&&!action)return send(res,200,{order:await service.getOrder(session,id)});
          if(req.method==='POST'&&action==='demo-confirm'){const input=parseJson(await body(req));const order=await service.demoEvent(session,id,input.scenario||'confirmed');return send(res,200,{order})}
          if(req.method==='POST'&&action==='reconcile')return send(res,200,{order:await service.reconcile(session,id)});
        }
        if(req.method==='POST'&&path==='/api/webhooks/pix'){
          const raw=await body(req);const result=await service.receiveWebhook(raw,req.headers['x-demo-timestamp'],req.headers['x-demo-signature']);return send(res,200,{orderId:result.order.id,status:result.order.status,duplicate:result.duplicate});
        }
        if(req.method==='POST'&&path==='/api/redemptions/prepare'){
          const session=await requireSession(req);const input=parseJson(await body(req));const intent=await service.prepareRedemption(session,input.orderId,input.shares);return send(res,201,{intent});
        }
        if(req.method==='POST'&&path==='/api/redemptions/confirm'){
          const session=await requireSession(req);const input=parseJson(await body(req));const redemption=await service.confirmRedemption(session,input.intentId,input.signature);return send(res,200,{redemption});
        }
        return send(res,404,{code:'NOT_FOUND',message:'Rota não encontrada.'});
      }
      if(req.method!=='GET'&&req.method!=='HEAD')return send(res,405,{code:'METHOD_NOT_ALLOWED',message:'Método não permitido.'});
      const file=resolve(staticDir,'.'+(path==='/'?'/index.html':decodeURIComponent(path)));
      if(relative(staticDir,file).startsWith('..')||!file.startsWith(staticDir))return send(res,403,{code:'FORBIDDEN',message:'Acesso negado.'});
      let content;try{content=await readFile(file)}catch{return send(res,404,{code:'NOT_FOUND',message:'Arquivo não encontrado.'})}
      res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':file.endsWith('index.html')?'no-cache':'public, max-age=60'});
      res.end(req.method==='HEAD'?undefined:content);
    }catch(error){const status=error.status||500;if(status>=500)console.error(error);send(res,status,{code:status===404?'NOT_FOUND':status===500?'INTERNAL_ERROR':'REQUEST_ERROR',message:status===500?'Falha interna.':error.message})}
  };
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const envText=await readFile(resolve(root,'.env'),'utf8').catch(()=> '');
  const env=Object.fromEntries(envText.split(/\r?\n/).map(line=>line.match(/^([A-Z][A-Z0-9_]*)=(.*)$/)).filter(Boolean).map(match=>[match[1],match[2].trim()]));
  let webhookSecret=process.env.PIX_WEBHOOK_SECRET||env.PIX_WEBHOOK_SECRET;
  if(!webhookSecret){webhookSecret=randomBytes(32).toString('hex');await appendFile(resolve(root,'.env'),`\nPIX_WEBHOOK_SECRET=${webhookSecret}\n`)}
  const service=new PaymentService({file:process.env.DAMLU_DATA_FILE||resolve(root,'data/payments.json'),webhookSecret,requireKyc:process.env.DAMLU_REQUIRE_KYC==='true'});
  const port=Number(process.env.PORT||4173);
  createServer(createAppHandler({service})).listen(port,'127.0.0.1',()=>console.log(`Damlu local: http://127.0.0.1:${port}/`));
}

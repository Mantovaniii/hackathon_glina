// Isolated, fictional browser scenario. The Solidity contract is the network authority.
export const marketAddress = {
  seller:'0x1111111111111111111111111111111111111111',
  buyer:'0x2222222222222222222222222222222222222222',
  brother:'0x3333333333333333333333333333333333333333'
};
export function createMarketDemo(now=Date.now()){
  return {
    now, quoteCents:510, spreadBps:100, earlyExitBps:200,
    wallets:{
      seller:{approved:true,jurisdiction:true,unlockAt:now-1000,penaltyUntil:now+86400000,maxEUR:1000,eur:60,brl:0},
      buyer:{approved:true,jurisdiction:true,unlockAt:now-1000,penaltyUntil:0,maxEUR:100,eur:0,brl:20000},
      brother:{approved:false,jurisdiction:true,unlockAt:now-1000,penaltyUntil:0,maxEUR:100,eur:0,brl:0}
    },
    offer:null,bids:[],events:[],nextId:1
  };
}
export function checkMarketTransfer(m,from,to,amount,{includeReserved=true}={}){
  const a=m.wallets[from],b=m.wallets[to],reasons=[];
  if(!a?.approved)reasons.push('SENDER_NOT_APPROVED');
  if(!b?.approved)reasons.push('RECIPIENT_NOT_APPROVED');
  if(a&&!a.jurisdiction||b&&!b.jurisdiction)reasons.push('JURISDICTION');
  if(a&&m.now<a.unlockAt)reasons.push('LOCKUP');
  if(b&&b.eur+amount>b.maxEUR)reasons.push('CONCENTRATION');
  const held=includeReserved&&m.offer&&!m.offer.closed&&m.offer.seller===from?m.offer.amount:0;
  if(!a||!Number.isSafeInteger(amount)||amount<=0||a.eur-held<amount)reasons.push('BALANCE');
  return reasons;
}
function record(m,type,detail){m.events.unshift({id:m.nextId++,type,detail,at:new Date(m.now).toISOString()})}
export function directTransfer(m,from,to,amount){
  const reasons=checkMarketTransfer(m,from,to,amount);
  if(reasons.length){record(m,'BLOCKED',reasons.join(', '));return{ok:false,reasons}}
  m.wallets[from].eur-=amount;m.wallets[to].eur+=amount;
  record(m,'TRANSFER',`${amount} EUR · ${from} → ${to}`);
  return{ok:true};
}
export function openMarketOffer(m,amount=30,askCents=510){
  if(m.offer&&!m.offer.closed)return{ok:false,reasons:['OFFER_OPEN']};
  const seller=m.wallets.seller,reasons=[];
  if(!seller.approved)reasons.push('SENDER_NOT_APPROVED');
  if(!seller.jurisdiction)reasons.push('JURISDICTION');
  if(m.now<seller.unlockAt)reasons.push('LOCKUP');
  if(!Number.isSafeInteger(amount)||amount<=0||!Number.isSafeInteger(askCents)||askCents<=0||seller.eur<amount)reasons.push('BALANCE');
  if(reasons.length)return{ok:false,reasons};
  m.offer={id:'OFFER-'+m.nextId,seller:'seller',amount,askCents,expiresAt:m.now+3600000,closed:false,acceptedBid:null};
  record(m,'OFFER',`${amount} EUR · pedido R$ ${(askCents/100).toFixed(2)}/EUR`);
  return{ok:true,offer:m.offer};
}
export function placeMarketBid(m,priceCents=506){
  const offer=m.offer;
  if(!offer||offer.closed||offer.expiresAt<=m.now||!Number.isSafeInteger(priceCents)||priceCents<=0||priceCents>offer.askCents)return{ok:false,reasons:['OFFER_UNAVAILABLE']};
  const buyer=m.wallets.buyer,reasons=[];
  if(!buyer.approved)reasons.push('RECIPIENT_NOT_APPROVED');
  if(!buyer.jurisdiction)reasons.push('JURISDICTION');
  if(m.now<buyer.unlockAt)reasons.push('LOCKUP');
  if(buyer.eur+offer.amount>buyer.maxEUR)reasons.push('CONCENTRATION');
  if(m.wallets.buyer.brl<offer.amount*priceCents)reasons.push('BRL_BALANCE');
  if(reasons.length){record(m,'BLOCKED',reasons.join(', '));return{ok:false,reasons}}
  const bid={id:'BID-'+m.nextId,offerId:offer.id,priceCents,buyer:'buyer',status:'OPEN'};
  m.bids.push(bid);record(m,'BID',`R$ ${(priceCents/100).toFixed(2)}/EUR`);
  return{ok:true,bid};
}
export function marketPrice(m,priceCents=506,amount=30){
  const gross=amount*priceCents;
  const spread=Math.floor(gross*m.spreadBps/10000);
  const penalty=m.now<m.wallets.seller.penaltyUntil?Math.floor(gross*m.earlyExitBps/10000):0;
  return{gross,spread,penalty,seller:gross-spread-penalty,quote:amount*m.quoteCents};
}
export function acceptMarketBid(m){
  const offer=m.offer,bid=m.bids.find(b=>b.status==='OPEN'&&b.offerId===offer?.id);
  if(!offer||offer.closed||offer.expiresAt<=m.now||!bid)return{ok:false,reasons:['BID_UNAVAILABLE']};
  const reasons=checkMarketTransfer(m,'seller','buyer',offer.amount,{includeReserved:false});
  const price=marketPrice(m,bid.priceCents,offer.amount);
  if(m.wallets.buyer.brl<price.gross)reasons.push('BRL_BALANCE');
  if(reasons.length){record(m,'BLOCKED',reasons.join(', '));return{ok:false,reasons}}
  offer.closed=true;offer.acceptedBid=bid.id;bid.status='ACCEPTED';
  m.wallets.seller.eur-=offer.amount;m.wallets.buyer.eur+=offer.amount;
  m.wallets.buyer.brl-=price.gross;m.wallets.seller.brl+=price.seller;
  record(m,'SETTLED',`${offer.amount} EUR · ${bid.id} · bruto ${price.gross} centavos · líquido ${price.seller} centavos`);
  return{ok:true,price};
}
export function cancelMarketOffer(m){
  if(!m.offer||m.offer.closed)return{ok:false,reasons:['OFFER_UNAVAILABLE']};
  m.offer.closed=true;record(m,'CANCELLED',m.offer.id);return{ok:true};
}

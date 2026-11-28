const databaseName='damlu-demo-wallet-v1';
function openDatabase(){return new Promise((resolve,reject)=>{const request=indexedDB.open(databaseName,1);request.onupgradeneeded=()=>request.result.createObjectStore('keys');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})}
function get(db){return new Promise((resolve,reject)=>{const request=db.transaction('keys').objectStore('keys').get('primary');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})}
function put(db,pair){return new Promise((resolve,reject)=>{const request=db.transaction('keys','readwrite').objectStore('keys').put(pair,'primary');request.onsuccess=()=>resolve();request.onerror=()=>reject(request.error)})}
export async function localDemoWallet(){
  if(!window.isSecureContext||!crypto?.subtle||!indexedDB)throw new Error('secure browser storage unavailable');
  const db=await openDatabase();
  try{
    let pair=await get(db);
    if(!pair){pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);await put(db,pair)}
    const publicKey=await crypto.subtle.exportKey('jwk',pair.publicKey);
    return {publicKey,sign:async payload=>{
      const signature=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},pair.privateKey,new TextEncoder().encode(payload));
      return btoa(String.fromCharCode(...new Uint8Array(signature))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    }};
  }finally{db.close()}
}

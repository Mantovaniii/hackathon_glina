import {BrowserProvider,ContractFactory,getAddress} from 'ethers';

const config=window.DAMLU_TESTNET||{};
const $=id=>document.getElementById(id);
const expectedChain=Number(config.chainId);
$('chain').textContent=String(expectedChain||'não configurado');
$('operator').textContent=config.operatorAddress||'não configurada';
let signer;
function status(message){$('status').textContent=message}
function link(label,url){const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
function explain(error){return error?.shortMessage||error?.message||String(error)}
$('connect').addEventListener('click',async()=>{
  try{
    if(!window.ethereum)throw new Error('MetaMask não encontrada. Abra esta página no navegador com a extensão instalada.');
    if(expectedChain!==11155111)throw new Error('A configuração local não é Sepolia.');
    const accounts=await window.ethereum.request({method:'eth_requestAccounts'});
    if(!accounts?.length)throw new Error('Nenhuma conta selecionada.');
    const selected=getAddress(accounts[0]),operator=getAddress(config.operatorAddress);
    if(selected!==operator)throw new Error('A conta selecionada difere da carteira operadora configurada. Selecione a conta correta na MetaMask.');
    const chain=await window.ethereum.request({method:'eth_chainId'});
    if(BigInt(chain)!==BigInt(expectedChain)){
      await window.ethereum.request({method:'wallet_switchEthereumChain',params:[{chainId:'0xaa36a7'}]});
    }
    const provider=new BrowserProvider(window.ethereum);
    signer=await provider.getSigner();
    $('deploy').disabled=false;
    status('Conta e rede conferidas. Você pode revisar a implantação na MetaMask.');
  }catch(error){signer=null;$('deploy').disabled=true;status(explain(error))}
});
$('deploy').addEventListener('click',async()=>{
  if(!signer)return;
  $('deploy').disabled=true;
  try{
    const response=await fetch('./fixtures/DamluMarket.artifact.json',{cache:'no-store'});
    if(!response.ok)throw new Error('Artefato do contrato indisponível. Execute npm run compile:contract.');
    const artifact=await response.json();
    if(!artifact.abi||!/^0x[0-9a-f]+$/i.test(artifact.bytecode))throw new Error('Artefato inválido.');
    status('Confira rede, endereço e custo de gás no pedido da MetaMask.');
    const factory=new ContractFactory(artifact.abi,artifact.bytecode,signer);
    const contract=await factory.deploy();
    const tx=contract.deploymentTransaction();
    status('Transação enviada. Aguardando duas confirmações em Sepolia…');
    const receipt=await tx.wait(2);
    if(receipt?.status!==1)throw new Error('Implantação sem confirmação.');
    const address=await contract.getAddress();
    const explorer=String(config.explorerBase||'https://sepolia.etherscan.io').replace(/\/$/,'');
    $('result').replaceChildren(link('Contrato no explorador',explorer+'/address/'+address),document.createTextNode(' · '),link('Transação de implantação',explorer+'/tx/'+tx.hash));
    localStorage.setItem('damlu-market-testnet',JSON.stringify({chainId:expectedChain,address,txHash:tx.hash,deploymentBlock:receipt.blockNumber}));
    status('Contrato confirmado. Endereço: '+address);
  }catch(error){status('Implantação não concluída: '+explain(error))}
  finally{$('deploy').disabled=false}
});

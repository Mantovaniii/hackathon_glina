export const scenarios = Object.freeze({
  base:[200,300,100], stress:[100,200,700], adverse:[-100,-600,-400]
}); // FICTÍCIO / FICTIONAL annual BPS: BRL asset, USD asset, currency.
function scale(cents,numerator,denominator=10000n) {
  return Number((BigInt(cents)*BigInt(numerator)+denominator/2n)/denominator);
}
export function simulateDecade(initialCents,brlBps=5000,scenario='base') {
  if (!Number.isSafeInteger(initialCents) || initialCents<=0 || initialCents>1e10 ||
    !Number.isInteger(brlBps) || brlBps<0 || brlBps>10000 || !Object.hasOwn(scenarios,scenario)) throw new RangeError('parameters');
  const [domestic,foreign,fx] = scenarios[scenario];
  const usdFactor = (10000+foreign)*(10000+fx);
  let brl=initialCents, usd=initialCents, localPart=scale(initialCents,brlBps), foreignPart=initialCents-localPart;
  const rows=[];
  for(let year=0;year<=10;year++) {
    rows.push({year,brl,usd,mixed:localPart+foreignPart});
    brl=scale(brl,10000+domestic);
    usd=scale(usd,usdFactor,100000000n);
    localPart=scale(localPart,10000+domestic);
    foreignPart=scale(foreignPart,usdFactor,100000000n);
  }
  return rows;
}
export function educationProfile(answers) {
  if (!Array.isArray(answers) || answers.length!==4 || !Array.from(answers).every(a=>[0,1,2].includes(a))) throw new RangeError('answers');
  const [horizon,reserve,reaction,digital]=answers;
  const level = Math.min(horizon,reserve,reaction,digital);
  return {level,reserveWarning:reserve===0,riskProfile:['conservative_learning','balanced_diversifier','long_term_patrimonial'][level],
    personaId:['beginner','standard','patrimonial'][level]};
}

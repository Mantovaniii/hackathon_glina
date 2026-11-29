import { createMarketDemo, directTransfer, openMarketOffer, placeMarketBid, acceptMarketBid, cancelMarketOffer } from "../market-demo.js";
import { renderMarket, marketMessage } from "../market-view.js";

export function createMarketPage({ T, fmt, heading, esc, shell }) {
  const state = {
    marketNotice: null
  };
  let marketDemo = createMarketDemo();

  function render() {
    return renderMarket({ m: marketDemo, notice: state.marketNotice, T, heading, fmt, esc });
  }

  function onClick(el) {
    const action = el.dataset.action;
    if (action === "market-reset") {
      marketDemo = createMarketDemo();
      state.marketNotice = null;
      shell();
      return;
    }
    let result;
    if (action === "market-send-brother") result = directTransfer(marketDemo, "seller", "brother", 5);
    if (action === "market-send-buyer") result = directTransfer(marketDemo, "seller", "buyer", 5);
    if (action === "market-approve-brother") {
      marketDemo.wallets.brother.approved = true;
      result = { ok: true };
    }
    if (action === "market-toggle-lockup") {
      marketDemo.wallets.seller.unlockAt = marketDemo.now < marketDemo.wallets.seller.unlockAt ? marketDemo.now - 1e3 : marketDemo.now + 12 * 864e5;
      result = { ok: true };
    }
    if (action === "market-toggle-jurisdiction") {
      marketDemo.wallets.buyer.jurisdiction = !marketDemo.wallets.buyer.jurisdiction;
      result = { ok: true };
    }
    if (action === "market-toggle-limit") {
      marketDemo.wallets.buyer.maxEUR = marketDemo.wallets.buyer.maxEUR === 4 ? 100 : 4;
      result = { ok: true };
    }
    if (action === "market-open") result = openMarketOffer(marketDemo);
    if (action === "market-bid") result = placeMarketBid(marketDemo);
    if (action === "market-accept") result = acceptMarketBid(marketDemo);
    if (action === "market-cancel") result = cancelMarketOffer(marketDemo);
    if (action === "market-revoke-buyer") {
      marketDemo.wallets.buyer.approved = !marketDemo.wallets.buyer.approved;
      result = { ok: true };
    }
    if (result) {
      state.marketNotice = { ok: result.ok, text: result.ok ? T("Condição atendida e estado atualizado no cenário fictício.", "Rule passed and fictional scenario updated.") : result.reasons.map((code) => marketMessage(code, T, marketDemo)).join(" ") };
      shell();
    }
  }
  return { render, onClick };
}

# FICTÍCIO — Tabela de câmbio e custos Damlu

Versão `demo-1` · Vigência didática: 2026-11-27 · Não representa cotação, alíquota ou oferta real.

| Item | Valor | Moeda e base | Ordem |
|---|---:|---|---:|
| Aporte | Valor informado | BRL | 1 |
| IOF simulado | 1% | BRL sobre aporte | 2 |
| Cotação A / B | R$ 5,00 / R$ 5,50 | BRL por USD | 3 |
| Spread | 2% | Sobre cotação | 4 |
| Tarifa da estrutura | US$ 10,00 | USD após conversão | 5 |
| Preço da cota | US$ 10,00 | USD por cota | 6 |

**Memória de cálculo:** IOF = aporte × 0,01, arredondamento `HALF_UP` a centavos. Saldo BRL = aporte − IOF. Câmbio efetivo = cotação × 1,02. USD = saldo BRL ÷ câmbio efetivo, truncado a centavos. USD disponível = USD − 10. Cotas = parte inteira de USD disponível ÷ 10. Residual USD = USD disponível − cotas × 10; permanece como saldo fictício do titular. Subcentavos da conversão são descartados e devem ser exibidos como ajuste de arredondamento quando ocorrerem.

Exemplo A: R$ 10.200 − R$ 102 = R$ 10.098; câmbio R$ 5,10; US$ 1.980; após tarifa US$ 1.970; **197 cotas**.

Exemplo B: mesmo aporte; câmbio R$ 5,61; US$ 1.800; após tarifa US$ 1.790; **179 cotas**.

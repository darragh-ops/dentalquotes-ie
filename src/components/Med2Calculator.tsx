import { useState } from "react";

const euro = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export function Med2Calculator() {
  const [cost, setCost] = useState("3500");
  const [refund, setRefund] = useState("0");
  const [months, setMonths] = useState("12");

  const total = Math.max(0, Number(cost) || 0);
  const insurer = Math.min(total, Math.max(0, Number(refund) || 0));
  const qualifying = total - insurer;
  const relief = qualifying * 0.2;
  const net = total - insurer - relief;
  const term = Math.max(1, Number(months) || 1);

  return (
    <div className="dq-calc">
      <div className="dq-calc-inputs">
        <label className="dq-field">
          <span>Treatment cost certified on Med 2 (€)</span>
          <input inputMode="numeric" value={cost} onChange={(event) => setCost(event.target.value.replace(/[^\d.]/g, ""))} />
        </label>
        <label className="dq-field">
          <span>Amount refunded by your health insurer (€)</span>
          <input inputMode="numeric" value={refund} onChange={(event) => setRefund(event.target.value.replace(/[^\d.]/g, ""))} />
        </label>
        <label className="dq-field">
          <span>Spread over (months, illustration only)</span>
          <select value={months} onChange={(event) => setMonths(event.target.value)}>
            {["6", "12", "18", "24"].map((value) => (
              <option key={value} value={value}>{value} months</option>
            ))}
          </select>
        </label>
      </div>
      <dl className="dq-calc-out">
        <div><dt>Qualifying amount</dt><dd>{euro.format(qualifying)}</dd></div>
        <div><dt>Tax relief at 20%</dt><dd>{euro.format(relief)}</dd></div>
        <div className="is-key"><dt>Your cost after relief</dt><dd>{euro.format(net)}</dd></div>
        <div><dt>Before relief, per month over {term} months</dt><dd>{euro.format(total / term)}</dd></div>
      </dl>
      <p className="dq-calc-note">
        Relief is given at the standard rate of 20% on the amount you paid that was not refunded by an insurer, and only
        for treatment listed on Revenue's Form Med 2 and certified by your dentist. The monthly figure ignores any
        interest charged by a finance provider. This is an illustration, not tax advice.
      </p>
    </div>
  );
}

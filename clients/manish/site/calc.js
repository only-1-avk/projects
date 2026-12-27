// Pure functions: no page access, so they can be tested in Node.
(() => {
  "use strict";

  // Rent for each 12-month block. inc: {type: "percent" | "rupees", value}
  function rentSchedule(rent, months, inc) {
    const rows = [];
    for (let from = 1, y = 0; from <= months; from += 12, y++) {
      let r = rent;
      if (inc && inc.value > 0) {
        r = inc.type === "percent" ? Math.round(rent * Math.pow(1 + inc.value / 100, y)) : rent + inc.value * y;
      }
      const to = Math.min(from + 11, months);
      rows.push({ from, to, rent: r, total: r * (to - from + 1) });
    }
    return rows;
  }

  // Maharashtra leave and licence, term up to 60 months.
  // Checked against leaveandlicense.igrmaharashtra.gov.in/Fees/calculator_sd on 27 Dec 2026.
  function quote(q, fees, serviceFee) {
    const schedule = rentSchedule(q.rent, q.months, q.inc);
    const totalRent = schedule.reduce((s, r) => s + r.total, 0);
    const years = Math.ceil(q.months / 12);               // part year counts as a full year
    const interest = q.deposit * fees.depositInterestPercent * years / 100;
    const base = totalRent + interest + (q.nonRefundable || 0);
    const duty = Math.max(fees.dutyMin, Math.round(base * fees.dutyRatePer10000 / 10000));
    const registration = q.area === "village" ? fees.registrationVillage : fees.registrationCity;
    const total = duty + registration + fees.handling + serviceFee;
    return { schedule, totalRent, years, interest, base, duty, registration, handling: fees.handling, service: serviceFee, total };
  }

  const inr = n => Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });

  // Lead time is always shown in India time.
  function leadStamp(date) {
    const o = { timeZone: "Asia/Kolkata" };
    const day = date.toLocaleDateString("en-IN", { ...o, weekday: "long" });
    const d = date.toLocaleDateString("en-GB", { ...o, day: "2-digit", month: "short", year: "numeric" });
    const t = date.toLocaleTimeString("en-US", { ...o, hour: "2-digit", minute: "2-digit", hour12: true });
    return `${d}, ${t}, ${day}`;
  }

  // w = message words (Latin script, so it also stays short in SMS and email links)
  function leadMessage(lead, w, date) {
    const { q, r } = lead, L = [];
    const subject = `Lead: ${leadStamp(date)}`;
    const add = (k, v) => { if (v) L.push(`${k}: ${v}`); };
    L.push(w.hello, "");
    add(w.service, w.services[lead.service]);
    add(w.name, lead.name); add(w.mobile, lead.mobile); add(w.place, lead.place);
    if (r) {
      add(w.rent, `Rs ${inr(q.rent)}`);
      add(w.deposit, `Rs ${inr(q.deposit)}`);
      if (q.nonRefundable) add(w.nonref, `Rs ${inr(q.nonRefundable)}`);
      add(w.months, `${q.months} ${w.monthsUnit}`);
      if (q.inc && q.inc.value > 0 && q.months > 12) add(w.inc, q.inc.type === "percent" ? `${q.inc.value}%` : `Rs ${inr(q.inc.value)}`);
      add(w.area, w.areas[q.area]);
      L.push("", w.chart);
      add(w.duty, `Rs ${inr(r.duty)}`);
      add(w.reg, `Rs ${inr(r.registration)}`);
      add(w.dhc, `Rs ${inr(r.handling)}`);
      add(w.fee, `Rs ${inr(r.service)}`);
      add(w.total, `Rs ${inr(r.total)}`);
    } else {
      L.push("", w.askRate);
    }
    L.push("", w.bye);
    return { subject, body: L.join("\n") };
  }

  function links(msg, cfg, isApple) {
    const e = encodeURIComponent, crlf = msg.body.replace(/\n/g, "\r\n");
    return {
      whatsapp: `https://wa.me/${cfg.phone}?text=${e(`*${msg.subject}*\n\n${msg.body}`)}`,
      email: `mailto:${cfg.email}?subject=${e(msg.subject)}&body=${e(crlf)}`,
      gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${e(cfg.email)}&su=${e(msg.subject)}&body=${e(msg.body)}`,
      sms: `sms:+${cfg.phone}${isApple ? "&" : "?"}body=${e(`${msg.subject}\n${msg.body}`)}`
    };
  }

  // "2,50,000" -> 250000; anything that is not a whole rupee amount -> NaN
  function parseAmount(s) {
    const t = String(s).replace(/[,\s₹]/g, "");
    if (t === "") return 0;
    return /^\d{1,9}$/.test(t) ? Number(t) : NaN;
  }

  globalThis.MMA = { rentSchedule, quote, inr, leadStamp, leadMessage, links, parseAmount };
})();

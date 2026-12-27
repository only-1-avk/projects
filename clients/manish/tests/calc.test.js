const test = require("node:test"), assert = require("node:assert/strict");
require("../site/config.js"); require("../site/calc.js"); require("../site/i18n.js"); require("../site/guide-text.js");
const { quote, leadMessage, leadStamp, links, parseAmount } = MMA, F = MMA_CONFIG.fees;
const q = o => ({ rent: 20000, deposit: 100000, nonRefundable: 0, months: 11, area: "city", ...o });

// Expected values were read from the government calculator on 27 Dec 2026.
for (const [name, input, duty, reg] of [
  ["11 months", {}, 575, 1000],
  ["18 months: part year counts as full", { months: 18 }, 950, 1000],
  ["rounding", { rent: 10333 }, 309, 1000],
  ["minimum 100", { rent: 1000 }, 100, 1000],
  ["60 months, rural, non-refundable", { months: 60, nonRefundable: 50000, area: "village" }, 3250, 500],
  ["36 months, 10% increase", { months: 36, inc: { type: "percent", value: 10 } }, 2061, 1000]
]) test("government calculator: " + name, () => {
  const r = quote(q(input), F, 1000);
  assert.equal(r.duty, duty); assert.equal(r.registration, reg); assert.equal(r.handling, 300);
  assert.equal(r.total, duty + reg + 300 + 1000);
});

test("rupee increase and part last year", () => {
  assert.deepEqual(quote(q({ months: 18, inc: { type: "rupees", value: 1000 } }), F, 0).schedule.map(s => [s.from, s.to, s.rent]), [[1, 12, 20000], [13, 18, 21000]]);
});
test("amounts", () => {
  assert.equal(parseAmount("₹2,50,000"), 250000); assert.equal(parseAmount(""), 0);
  for (const bad of ["-5", "12.5", "abc", "1e9", "9999999999"]) assert.ok(Number.isNaN(parseAmount(bad)), bad);
});
test("subject has date, time and day in India time", () => {
  assert.equal(leadStamp(new Date("2026-12-27T20:00:00Z")), "28 Dec 2026, 01:30 AM, Monday");
});
test("message and links survive special characters", () => {
  const i = q({}), lead = { q: i, r: quote(i, F, 1000), service: "home", name: "A & B #1 100%", mobile: "9876543210", place: "Andheri" };
  for (const l of ["en", "hl"]) {
    const m = leadMessage(lead, MMA_MESSAGE[l], new Date()), k = links(m, { phone: "919702969195", email: "x@example.com" }, false);
    assert.match(m.subject, /^Lead: /); assert.match(m.body, /TOTAL: Rs 2,875/);
    assert.ok(new URL(k.whatsapp).searchParams.get("text").includes("A & B #1 100%"));
    assert.equal(new URL(k.whatsapp).pathname, "/919702969195");
    const u = new URL(k.email); assert.equal(u.pathname, "x@example.com"); assert.equal(u.searchParams.get("subject"), m.subject);
    assert.equal(u.searchParams.get("body").replace(/\r/g, ""), m.body);
    assert.ok(k.email.length < 2000, "mailto too long: " + k.email.length);
    assert.ok(k.sms.startsWith("sms:+919702969195?body="));
  }
});
test("all three languages have the same text keys", () => {
  const k = Object.keys(MMA_TEXT.en).sort();
  for (const l of ["hi", "hl"]) assert.deepEqual(Object.keys(MMA_TEXT[l]).sort(), k);
  const fs = require("node:fs"), html = fs.readFileSync(__dirname + "/../site/index.html", "utf8");
  for (const [, key] of html.matchAll(/data-(?:t|label)="(\w+)"/g)) assert.ok(k.includes(key), key);
});

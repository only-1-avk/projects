// Everything Manish may want to change is in this one file.
globalThis.MMA_CONFIG = {
  brand: "MakeMyAgreement",
  phone: "919702969195",          // country code + number, digits only
  email: "",                      // add Manish's email here; until then the email draft opens with an empty "To"
  sample: true,                   // false removes the "sample" strip at the top
  fees: {
    dutyRatePer10000: 25,         // 0.25%
    dutyMin: 100,
    depositInterestPercent: 10,   // yearly, on the refundable deposit
    registrationCity: 1000,
    registrationVillage: 500,
    handling: 300                 // document handling charge
  },
  // fee = Manish's own service charge. calc:false means "rate on call".
  services: [
    { id: "home",   fee: 1000, calc: true },
    { id: "shop",   fee: 1000, calc: true },
    { id: "room",   fee: 1000, calc: true },
    { id: "renew",  fee: 1000, calc: true },
    { id: "other",  fee: 0,    calc: false }
  ]
};

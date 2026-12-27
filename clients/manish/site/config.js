// Everything the team may want to change is in this one file.
globalThis.MMA_CONFIG = {
  brand: "MakeMyAggrement",
  phone: "919702969195",          // country code + number, digits only
  email: "",                      // add the team's email here; until then the email draft opens with an empty "To"
  api: "",                        // filled by build.js: where leads are saved
  sample: true,                   // false removes the "sample" strip at the top
  fees: {
    dutyRatePer10000: 25,         // 0.25%
    dutyMin: 100,
    depositInterestPercent: 10,   // yearly, on the refundable deposit
    registrationCity: 1000,
    registrationVillage: 500,
    handling: 300                 // document handling charge
  },
  // fee = our own service charge. calc:false means "rate on call".
  services: [
    { id: "home",   fee: 1000, calc: true },
    { id: "shop",   fee: 1000, calc: true },
    { id: "room",   fee: 1000, calc: true },
    { id: "renew",  fee: 1000, calc: true },
    { id: "other",  fee: 0,    calc: false }
  ]
};

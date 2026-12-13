/* Shared settings. Edit the start date here or in the app's Settings dialog. */
window.RM = {
  title: "Engineering Roadmap",
  defaultStart: "2026-11-23", // a Monday
  days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],

  /* The four study modes. "slots" = which days (Mon..Sun) the mode has a scheduled session. */
  modes: [
    { id: "m1", no: 1, name: "Core Engineering & AI", short: "Core", when: "Mon-Fri", time: "6:00-9:00 AM", hours: 15,
      slots: [1, 1, 1, 1, 1, 0, 0] },
    { id: "m2", no: 2, name: "Databases & Caching", short: "Databases", when: "Daily", time: "Office hours (about 1 hr, in 1-2 sittings)", hours: 7,
      slots: [1, 1, 1, 1, 1, 1, 1] },
    { id: "m3", no: 3, name: "Engineering Practice & Interviews", short: "Practice", when: "Mon-Fri", time: "8:00-10:00 PM", hours: 10,
      slots: [1, 1, 1, 1, 1, 0, 0] },
    { id: "m4", no: 4, name: "Career & Professional Growth", short: "Career", when: "Daily", time: "11:00 PM-12:00 AM", hours: 7,
      slots: [1, 1, 1, 1, 1, 1, 1] }
  ],

  /* Three deep-work blocks used by the daily planner. The four curriculum modes remain intact inside them. */
  blocks: [
    { id: "build", name: "Build: Python, Backend & Data", time: "6:00-9:00 AM", modes: ["m1", "m2"], hours: 21,
      focus: "Build one coherent feature: Python/backend work first, database work as part of the same feature." },
    { id: "interview", name: "Interview Engineering", time: "8:00-10:00 PM", modes: ["m3"], hours: 14,
      focus: "DSA or system design. Explain your reasoning and record the complexity or design trade-off." },
    { id: "evidence", name: "Career & Evidence", time: "11:00-11:30 PM", modes: ["m4"], hours: 3.5,
      focus: "Git evidence, interview story, application/referral, or short revision. Keep it light and consistent." }
  ],

  phases: [
    { name: "Phase 1 - Foundations", from: 1, to: 3 },
    { name: "Phase 2 - Core Backend", from: 4, to: 6 },
    { name: "Phase 3 - Scale & Ship", from: 7, to: 10 },
    { name: "Phase 4 - AI Engineering", from: 11, to: 12 },
    { name: "Phase 5 - Interview Ready", from: 13, to: 13 }
  ],

  /* Shown in every week's Review tab, after any week-specific items. */
  defaultReview: [
    "Pushed this week's code to GitHub with a clear commit history",
    "Re-did two things from memory without looking (code, query or diagram)",
    "Updated my error log with this week's mistakes and fixes",
    "Planned next week: looked at its objectives and prepared the tools"
  ],

  weeks: []
};

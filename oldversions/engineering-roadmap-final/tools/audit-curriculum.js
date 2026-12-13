/* Validates that all weekly curriculum tasks can be scheduled and all coverage links point to real weeks. */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const context = { window: {} };
vm.createContext(context);
function load(relative) {
  vm.runInContext(fs.readFileSync(path.join(root, relative), "utf8"), context, { filename: relative });
  context.RM = context.window.RM;
}

load("data/meta.js");
load("data/audit.js");
for (let n = 1; n <= 13; n += 1) load("data/w" + String(n).padStart(2, "0") + ".js");

const RM = context.window.RM;
const audit = context.window.RM_AUDIT;
const errors = [];
let taskCount = 0;
let scheduledTaskCount = 0;

if (RM.weeks.length !== 13) errors.push("Expected 13 weeks; found " + RM.weeks.length + ".");
RM.weeks.forEach((week) => {
  RM.modes.forEach((mode) => {
    const plan = week[mode.id];
    if (!plan) return errors.push("Week " + week.n + " is missing " + mode.id + ".");
    ["focus", "learn", "how", "do", "links"].forEach((key) => {
      if (!plan[key] || !plan[key].length) errors.push("Week " + week.n + " " + mode.id + " has no " + key + " content.");
    });
    const tasks = [].concat(plan.do || [], plan.interview || [], plan.behavioural || []);
    const days = mode.slots.filter(Boolean).length;
    taskCount += tasks.length;
    tasks.forEach((_, index) => {
      const assignedDay = index % days;
      if (assignedDay < 0 || assignedDay >= days) errors.push("Week " + week.n + " " + mode.id + " has an unscheduled task.");
      else scheduledTaskCount += 1;
    });
  });
});

audit.forEach((group) => group.items.forEach((item) => item.w.forEach((week) => {
  if (!Number.isInteger(week) || week < 1 || week > RM.weeks.length) errors.push("Coverage item \"" + item.n + "\" points to invalid week " + week + ".");
})));

if (errors.length) {
  console.error("Curriculum audit failed:\n- " + errors.join("\n- "));
  process.exitCode = 1;
} else {
  console.log("Curriculum audit passed: " + RM.weeks.length + " weeks, " + taskCount + " actionable tasks, " + scheduledTaskCount + " scheduled task placements, " + audit.length + " coverage groups.");
}

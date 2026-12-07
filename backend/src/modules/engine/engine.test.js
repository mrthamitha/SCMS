const test = require("node:test");
const assert = require("node:assert/strict");
const { analyzeText } = require("./engine.service");

test("wifi/internet keywords return Network + HIGH + IT Services", () => {
  const res = analyzeText("wifi slow in lab 3");
  assert.deepEqual(res, {
    category: "Network",
    priority: "HIGH",
    department: "IT Services",
  });
});

test("facility keywords return Facility + Facilities", () => {
  const res = analyzeText("broken chair in lecture hall");
  assert.equal(res.category, "Facility");
  assert.equal(res.department, "Facilities");
  assert.equal(res.priority, "HIGH");
});

test("academic keywords return Academic + Academic", () => {
  const res = analyzeText("exam timetable clash for CS module");
  assert.deepEqual(res, {
    category: "Academic",
    priority: "MEDIUM",
    department: "Academic",
  });
});

test("unknown text falls back to General + MEDIUM", () => {
  const res = analyzeText("random general feedback");
  assert.equal(res.category, "General");
  assert.equal(res.priority, "MEDIUM");
});
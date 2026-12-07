const RULES = [
  {
    keywords: ["wifi", "wi-fi", "internet", "network", "lan", "router", "connection", "slow"],
    category: "Network",
    priority: "HIGH",
    department: "IT Services",
  },
  {
    keywords: ["password", "login", "portal", "lms", "email", "projector", "pc", "computer", "lab", "software", "hdmi"],
    category: "IT Support",
    priority: "MEDIUM",
    department: "IT Services",
  },
  {
    keywords: ["broken", "chair", "desk", "fan", "ac", "aircon", "light", "bulb", "door", "window", "leak", "water", "toilet", "washroom", "clean"],
    category: "Facility",
    priority: "MEDIUM",
    department: "Facilities",
  },
  {
    keywords: ["exam", "lecture", "lecturer", "timetable", "schedule", "marks", "grade", "assignment", "module", "results"],
    category: "Academic",
    priority: "MEDIUM",
    department: "Academic",
  },
  {
    keywords: ["library", "book", "books", "borrow", "journal", "reading room"],
    category: "Library",
    priority: "LOW",
    department: "Library",
  },
];

const HIGH_PRIORITY_TRIGGERS = ["urgent", "emergency", "fire", "spark", "shock", "outage", "down", "flood", "broken"];
const LOW_PRIORITY_TRIGGERS = ["minor", "suggestion", "request", "inquiry"];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasKeyword(normalizedText, keyword) {
  const pattern = new RegExp(`\\b${escapeRegex(keyword)}\\b`, "i");
  return pattern.test(normalizedText);
}

function analyzeText(text = "") {
  const normalized = String(text || "").toLowerCase().trim();

  if (!normalized) {
    return {
      category: "General",
      priority: "MEDIUM",
      department: "Facilities",
    };
  }

  let matched = null;
  for (const rule of RULES) {
    if (rule.keywords.some((kw) => hasKeyword(normalized, kw))) {
      matched = rule;
      break;
    }
  }

  let category = matched ? matched.category : "General";
  let department = matched ? matched.department : "Facilities";
  let priority = matched ? matched.priority : "MEDIUM";

  if (HIGH_PRIORITY_TRIGGERS.some((kw) => hasKeyword(normalized, kw))) {
    priority = "HIGH";
  } else if (
    priority !== "HIGH" &&
    LOW_PRIORITY_TRIGGERS.some((kw) => hasKeyword(normalized, kw))
  ) {
    priority = "LOW";
  }

  return { category, priority, department };
}

module.exports = { analyzeText };
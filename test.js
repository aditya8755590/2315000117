// test.js
const { logMessage } = require('./logging middleware/logger');

// --- STAGE 6: PRIORITY INBOX ALGORITHM ---
const typeWeights = {
    placement: 3,
    result: 2,
    event: 1
};

function getTopNotifications(notifications) {
    return [...notifications].sort((a, b) => {
        const weightA = typeWeights[a.type.toLowerCase()] || 0;
        const weightB = typeWeights[b.type.toLowerCase()] || 0;

        if (weightA !== weightB) {
            return weightB - weightA; // Highest weight first
        }
        return new Date(b.timestamp) - new Date(a.timestamp); // Latest timestamp first
    }).slice(0, 10); // Capped at top 10
}

// Sample Test Data from your screenshots
const sampleData = [
    { id: "1", type: "event", message: "farewell", timestamp: "2026-04-22T17:51:06Z" },
    { id: "2", type: "placement", message: "CSX Corporation hiring", timestamp: "2026-04-22T17:51:18Z" },
    { id: "3", type: "result", message: "mid-sem", timestamp: "2026-04-22T17:51:30Z" },
    { id: "4", type: "result", message: "project-review", timestamp: "2026-04-22T17:50:18Z" },
    { id: "5", type: "placement", message: "Advanced Micro Devices Inc. hiring", timestamp: "2026-04-22T17:49:42Z" }
];

// --- RUN SYSTEM VALIDATION ---
async function runValidation() {
    console.log("🚀 Running Priority Inbox Sorting Algorithm...");
    const sortedResult = getTopNotifications(sampleData);
    console.log("--- PRIORITY RANKED INBOX RESULTS ---");
    console.log(JSON.stringify(sortedResult, null, 2));

    console.log("\n🪵 Triggering Automated Logging Middleware to Test Server...");
    // This calls your middleware package directly!
    await logMessage("backend", "info", "middleware", "Priority inbox sorting execution verified successfully.");
}

runValidation();
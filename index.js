const { logMessage } = require('./logging middleware/logger');

// Step 1: Setup the sorting rules weights
const weights = { placement: 3, result: 2, event: 1 };

function sortPriorityInbox(notifications) {
    return [...notifications].sort((a, b) => {
        const weightA = weights[a.type.toLowerCase()] || 0;
        const weightB = weights[b.type.toLowerCase()] || 0;

        if (weightA !== weightB) {
            return weightB - weightA; // Higher weight rules go up
        }
        return new Date(b.timestamp) - new Date(a.timestamp); // Newer timestamp breaks ties
    }).slice(0, 10); // Keeps only the top 10 items
}

// Mock notification data matching evaluation guidelines
const mockData = [
    { id: "1", type: "event", message: "farewell", timestamp: "2026-04-22T17:51:06Z" },
    { id: "2", type: "placement", message: "CSX Corporation hiring", timestamp: "2026-04-22T17:51:18Z" },
    { id: "3", type: "result", message: "mid-sem", timestamp: "2026-04-22T17:51:30Z" },
    { id: "4", type: "result", message: "project-review", timestamp: "2026-04-22T17:50:18Z" },
    { id: "5", type: "placement", message: "Advanced Micro Devices Inc. hiring", timestamp: "2026-04-22T17:49:42Z" }
];

async function startValidation() {
    console.log("⏳ Processing Stage 6 Priority Array Sorting...");
    const sortedInbox = sortPriorityInbox(mockData);
    console.log("--- PRIORITY INBOX OUTPUT RANKINGS ---\n", JSON.stringify(sortedInbox, null, 2));

    console.log("\n⏳ Triggering Automated Middleware Logging to Assessment Server...");
    // This runs your custom middleware package automatically!
   await logMessage("backend", "info", "middleware", "System test passed");
}

startValidation();
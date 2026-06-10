const express = require('express');
const cors = require('cors');
const { logMessage } = require('../logging middleware/logger');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Base Health Check Route
app.get('/api/health', async (req, res) => {
    // Automatically uses your custom logging middleware package!
    await logMessage("backend", "info", "route", "Backend health status checked");
    res.status(200).json({ status: "UP", message: "Backend notification service running smoothly" });
});

app.listen(PORT, () => {
    console.log(`🚀 Notification backend initialized on port ${PORT}`);
});
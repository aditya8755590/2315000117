// notification_app_be/stage1_schema.js

/**
 * STAGE 1: REST API CONTRACT AND ARCHITECTURE SCHEMA DESIGN
 * This file serves as the core documentation and structure validator for Stage 1.
 */

const STAGE_1_API_CONTRACT = {
    base_url: "http://4.224.186.213/evaluation-service",
    mandatory_headers: {
        "Authorization": "Bearer <access_token>",
        "Content-Type": "application/json",
        "Accept": "application/json"
    },
    endpoints: [
        {
            path: "/notifications",
            method: "GET",
            description: "Fetches a paginated, filterable feed of real-time student notifications.",
            query_parameters: {
                page: "integer (e.g., 1)",
                limit: "integer (e.g., 10)",
                notification_type: "string (options: 'placement', 'result', 'event')"
            },
            expected_response_format: {
                success: "boolean",
                notifications: [
                    {
                        id: "string (UUID v4)",
                        type: "string ('Event' | 'Result' | 'Placement')",
                        message: "string",
                        timestamp: "string (ISO Date String)"
                    }
                ]
            }
        }
    ]
};

console.log("✅ Stage 1 API Contract and Schema layout initialized successfully.");

module.exports = { STAGE_1_API_CONTRACT };
const axios = require('axios');

// Your real token from your login response
const ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJhZGl0eWEua3VtYXIyX2NzMjNAZ2xhLmFjLmluIiwiZXhwIjoxNzgxMDc1Njg4LCJpYXQiOjE3ODEwNzQ3ODgsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiIwOTk2MGY1Ni1hNDBjLTQ4Y2UtYmIzYy1hYjQ1MGEzYWIxYmUiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJhZGl0eWEga3VtYXIiLCJzdWIiOiIzNmE0NTNmYy1iOWI3LTQ2OTYtOTQ0Ni03NDNlZmQ5YjczOWEifSwiZW1haWwiOiJhZGl0eWEua3VtYXIyX2NzMjNAZ2xhLmFjLmluIiwibmFtZSI6ImFkaXR5YSBrdW1hciIsInJvbGxObyI6IjIzMTUwMDAxMTciLCJhY2Nlc3NDb2RlIjoiUlBzZ1l0IiwiY2xpZW50SUQiOiIzNmE0NTNmYy1iOWI3LTQ2OTYtOTQ0Ni03NDNlZmQ5YjczOWEiLCJjbGllbnRTZWNyZXQiOiJNRWdxTktxeUhHUWtjbXVaIn0.3JDS33L9cEoEWgo2ZJ_NfcpjBlD221DWs1JdP3mKiss"; 

async function logMessage(stack, level, packageName, message) {
    // Fixed with the exact correct IP from your request!
    const cleanUrl = "http://4.224.186.213/evaluation-service/logs";
    
    const payload = {
        stack: stack.toLowerCase().trim(),
        level: level.toLowerCase().trim(),
        package: packageName.toLowerCase().trim(),
        message: message
    };

    try {
        const response = await axios.post(cleanUrl, payload, {
            headers: {
                'Authorization': `Bearer ${ACCESS_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });
        console.log(`✅ Server Log Confirmed! Response:`, response.data);
    } catch (error) {
        console.error(`❌ Log Delivery Failed:`, error.response ? error.response.data : error.message);
    }
}

module.exports = { logMessage };
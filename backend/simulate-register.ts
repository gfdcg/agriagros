
import axios from 'axios';

const API_URL = 'http://localhost:3000';

async function testAuth() {
    const email = `testuser_${Date.now()}@example.com`;
    const password = 'Password123!';
    const role = 'BUYER';

    try {
        console.log(`[TestAuth] 1. Registering user: ${email}`);
        const regRes = await axios.post(`${API_URL}/auth/register`, {
            email,
            password,
            role,
        });
        console.log(`[TestAuth] Registration successful:`, regRes.data);

        // In development, the code is logged to the console by the backend.
        // We need to find it. Since I started the backend in the background, 
        // I'll check the logs of that command.

    } catch (error) {
        console.error(`[TestAuth] Error:`, error.response?.data || error.message);
    }
}

testAuth();

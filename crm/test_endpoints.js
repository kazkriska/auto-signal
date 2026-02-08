
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api/data';

const dummySession = {
  id: "session-xyz",
  userId: "user-456",
  status: "active",
  createdAt: "2025-11-02T12:00:00Z",
  updatedAt: "2025-11-02T12:00:00Z",
  currentStage: "item_inquiry",
  order: { "items": ["item1"], "quantity": 1, "price": 10.50 },
  "meetup": { "location": "downtown", "time": "3pm" },
  "paymentConfirmed": false,
  "chatHistory": []
};

const dummyUser = {
  id: "user-456",
  phoneNumber: "+15559876543",
  name: "John Smith",
  "firstSeenAt": "2025-11-02T11:00:00Z",
  "lastInteractionAt": "2025-11-02T11:00:00Z",
  "status": "customer"
};

const dummyGroup = {
  id: "group-xyz",
  "name": "Marketing Team",
  "lastBroadcastAt": "2025-11-02T13:00:00Z"
};

const testGet = async (endpoint) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/${endpoint}`);
    console.log(`GET /${endpoint} - Success`);
    console.log(response.data);
  } catch (error) {
    //console.error(`GET /${endpoint} - Error: ${error.message}`);
  }
};

const testPost = async (endpoint, data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/${endpoint}`, data);
    console.log(`POST /${endpoint} - Success`);
    console.log(response.data);
  } catch (error) {
    //console.error(`POST /${endpoint} - Error: ${error.message}`);
  }
};

const runTests = async () => {
  await testGet('sessions');
  await testPost('sessions', dummySession);
  await testGet('users');
  await testPost('users', dummyUser);
  await testGet('groups');
  await testPost('groups', dummyGroup);
};

runTests();

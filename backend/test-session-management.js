/**
 * Manual test script for session and term management endpoints
 * Run with: node test-session-management.js
 */

import axios from 'axios';

const API_URL = 'http://localhost:5000/api';
let authToken = '';
let sessionId = '';
let termId = '';

// Test data
const testSession = {
  name: '2025/2026',
  terms: [
    {
      name: 'First Term',
      nurseryFees: 50000,
      nurseryOtherCharges: 5000,
      primaryFees: 60000,
      primaryOtherCharges: 6000,
      jssFees: 70000,
      jssOtherCharges: 7000,
      sssFees: 80000,
      sssOtherCharges: 8000,
      termBeginDate: new Date('2025-09-15'),
      resumptionDate: new Date('2025-09-22'),
    },
  ],
};

async function login() {
  try {
    console.log('\n1. Testing Admin Login...');
    const response = await axios.post(`${API_URL}/auth/login/staff`, {
      email: 'admin@straphael.com',
      password: 'admin123',
    });
    
    authToken = response.data.token;
    console.log('✓ Login successful');
    return true;
  } catch (error) {
    console.error('✗ Login failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function createSession() {
  try {
    console.log('\n2. Testing Create Session with Terms...');
    const response = await axios.post(
      `${API_URL}/exam/sessions`,
      testSession,
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );
    
    sessionId = response.data.data.session._id;
    termId = response.data.data.terms[0]._id;
    
    console.log('✓ Session created successfully');
    console.log('  Session ID:', sessionId);
    console.log('  Term ID:', termId);
    console.log('  Session Name:', response.data.data.session.name);
    console.log('  Terms Created:', response.data.data.terms.length);
    return true;
  } catch (error) {
    console.error('✗ Create session failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function getAllSessions() {
  try {
    console.log('\n3. Testing Get All Sessions...');
    const response = await axios.get(`${API_URL}/exam/sessions`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    
    console.log('✓ Retrieved sessions successfully');
    console.log('  Total Sessions:', response.data.count);
    return true;
  } catch (error) {
    console.error('✗ Get sessions failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function getSessionById() {
  try {
    console.log('\n4. Testing Get Session by ID...');
    const response = await axios.get(`${API_URL}/exam/sessions/${sessionId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    
    console.log('✓ Retrieved session successfully');
    console.log('  Session Name:', response.data.data.name);
    console.log('  Terms:', response.data.data.terms.length);
    return true;
  } catch (error) {
    console.error('✗ Get session by ID failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function updateSession() {
  try {
    console.log('\n5. Testing Update Session...');
    const response = await axios.put(
      `${API_URL}/exam/sessions/${sessionId}`,
      {
        name: '2025/2026',
        terms: [
          {
            _id: termId,
            nurseryFees: 55000,
            primaryFees: 65000,
          },
        ],
      },
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );
    
    console.log('✓ Session updated successfully');
    return true;
  } catch (error) {
    console.error('✗ Update session failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function updateTerm() {
  try {
    console.log('\n6. Testing Update Term...');
    const response = await axios.put(
      `${API_URL}/exam/terms/${termId}`,
      {
        jssFees: 75000,
        sssFees: 85000,
        termBeginDate: new Date('2025-09-20'),
      },
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );
    
    console.log('✓ Term updated successfully');
    console.log('  Updated JSS Fees:', response.data.data.jssFees);
    console.log('  Updated SSS Fees:', response.data.data.sssFees);
    return true;
  } catch (error) {
    console.error('✗ Update term failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function activateSession() {
  try {
    console.log('\n7. Testing Activate Session and Term...');
    const response = await axios.put(
      `${API_URL}/exam/sessions/${sessionId}/activate`,
      { termId },
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );
    
    console.log('✓ Session and term activated successfully');
    console.log('  Session Active:', response.data.data.session.isActive);
    console.log('  Term Active:', response.data.data.activeTerm?.isActive);
    return true;
  } catch (error) {
    console.error('✗ Activate session failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function deactivateSession() {
  try {
    console.log('\n8. Testing Deactivate Session and Term...');
    const response = await axios.put(
      `${API_URL}/exam/sessions/${sessionId}/deactivate`,
      { termId },
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );
    
    console.log('✓ Session and term deactivated successfully');
    console.log('  Session Active:', response.data.data.session.isActive);
    console.log('  Term Active:', response.data.data.deactivatedTerm?.isActive);
    return true;
  } catch (error) {
    console.error('✗ Deactivate session failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function deleteTerm() {
  try {
    console.log('\n9. Testing Delete Term...');
    const response = await axios.delete(`${API_URL}/exam/terms/${termId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    
    console.log('✓ Term deleted successfully');
    return true;
  } catch (error) {
    console.error('✗ Delete term failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function deleteSession() {
  try {
    console.log('\n10. Testing Delete Session...');
    const response = await axios.delete(`${API_URL}/exam/sessions/${sessionId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    
    console.log('✓ Session deleted successfully');
    return true;
  } catch (error) {
    console.error('✗ Delete session failed:', error.response?.data?.message || error.message);
    return false;
  }
}

async function runTests() {
  console.log('='.repeat(60));
  console.log('SESSION AND TERM MANAGEMENT API TESTS');
  console.log('='.repeat(60));
  
  const loginSuccess = await login();
  if (!loginSuccess) {
    console.log('\n✗ Tests aborted: Login failed');
    return;
  }
  
  await createSession();
  await getAllSessions();
  await getSessionById();
  await updateSession();
  await updateTerm();
  await activateSession();
  await deactivateSession();
  await deleteTerm();
  await deleteSession();
  
  console.log('\n' + '='.repeat(60));
  console.log('ALL TESTS COMPLETED');
  console.log('='.repeat(60));
}

runTests();

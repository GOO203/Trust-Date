// Minimal backend for TrustDate OAuth
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const jwt = require('jsonwebtoken'); // You need to npm install jsonwebtoken
const fs = require('fs');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// --- GOOGLE TOKEN EXCHANGE ---
app.post('/auth/google/token', async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: 'Missing code' });

  try {
    const response = await axios.post('https://oauth2.googleapis.com/token', {
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      code,
      grant_type: 'authorization_code',
      redirect_uri: process.env.GOOGLE_REDIRECT_URI // e.g. http://localhost:5173
    });

    const { id_token, access_token } = response.data;

    // In a real app, verify id_token signature using google-auth-library
    // For this demo, we decode it to get user info
    const userInfo = jwt.decode(id_token);

    res.json({
      success: true,
      user: {
        id: userInfo.sub,
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
        isVerified: true
      }
    });

  } catch (error) {
    console.error("Google Auth Error:", error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to authenticate with Google' });
  }
});

// --- APPLE TOKEN EXCHANGE ---
app.post('/auth/apple/token', async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: 'Missing code' });

  try {
    // 1. Generate Client Secret JWT (ES256)
    // You need your .p8 key file content in process.env.APPLE_PRIVATE_KEY
    const privateKey = process.env.APPLE_PRIVATE_KEY.replace(/\\n/g, '\n');
    const headers = {
      kid: process.env.APPLE_KEY_ID,
      alg: 'ES256'
    };
    const claims = {
      iss: process.env.APPLE_TEAM_ID,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 15777000, // 6 months
      aud: 'https://appleid.apple.com',
      sub: process.env.APPLE_CLIENT_ID // Service ID
    };

    const clientSecret = jwt.sign(claims, privateKey, { algorithm: 'ES256', header: headers });

    // 2. Exchange Code
    const response = await axios.post('https://appleid.apple.com/auth/token', new URLSearchParams({
      client_id: process.env.APPLE_CLIENT_ID,
      client_secret: clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: process.env.APPLE_REDIRECT_URI
    }), {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    const { id_token } = response.data;
    const userInfo = jwt.decode(id_token);

    res.json({
      success: true,
      user: {
        id: userInfo.sub,
        email: userInfo.email,
        name: 'Apple User', // Apple only sends name on first login via form_post, tricky in SPA
        isVerified: true
      }
    });

  } catch (error) {
    console.error("Apple Auth Error:", error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to authenticate with Apple' });
  }
});

app.listen(3000, () => console.log('Auth Server running on port 3000'));
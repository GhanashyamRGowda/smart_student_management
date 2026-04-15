// JWT is used in these 3 places in your project:
// 1. backend/routes/auth.js       — generates the token on login/register
// 2. backend/middleware/auth.js   — verifies the token on every protected route
// 3. frontend/src/api/index.js    — sends the token in every API request header

// ─── HOW IT WORKS IN YOUR APP ───────────────────────────────────────────────
//
//  LOGIN                         SERVER                        PROTECTED ROUTE
//  ──────                        ──────                        ───────────────
//  POST /api/auth/login    →     Verify password with bcrypt
//                          ←     Sign JWT with JWT_SECRET
//  Store token in           →     Every request sends:
//  localStorage                  Authorization: Bearer <token>
//                          →     middleware/auth.js verifies token
//                          ←     Returns user data if valid
//                          ←     401 Unauthorized if invalid/expired
//
// ────────────────────────────────────────────────────────────────────────────

// To VIEW your JWT token after logging in:
// 1. Open browser DevTools (F12)
// 2. Go to Application → Local Storage → http://localhost:3000
// 3. Look for key: sms_token
// 4. Copy the value and paste it at https://jwt.io to decode it

// Your token payload looks like:
// {
//   "id": "64f8a2b3c4d5e6f7a8b9c0d1",   ← MongoDB user _id
//   "iat": 1712345678,                    ← issued at (Unix timestamp)
//   "exp": 1712950478                     ← expires at (7 days later)
// }

const { OAuth2Client } = require("google-auth-library");
const { env } = require("../config/env");

const client = new OAuth2Client();

async function verifyGoogleIdToken(idToken) {
  if (!env.googleClientId) {
    const error = new Error("GOOGLE_CLIENT_ID is required for google login");
    error.statusCode = 500;
    throw error;
  }

  const ticket = await client.verifyIdToken({
    idToken,
    audience: env.googleClientId,
  });

  const payload = ticket.getPayload();
  if (!payload || !payload.sub) {
    const error = new Error("Invalid Google token payload");
    error.statusCode = 401;
    throw error;
  }

  return {
    googleId: payload.sub,
    phone: payload.phone_number || null,
    email: payload.email || null,
    name: payload.name || null,
    picture: payload.picture || null,
  };
}

module.exports = { verifyGoogleIdToken };

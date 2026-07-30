const express = require("express");
const { env } = require("../config/env");

const router = express.Router();

/**
 * Dev-only HTML page to obtain a Google ID token (credential JWT) for testing /auth/login and Swagger.
 * Requires http://localhost:<PORT> in Google Cloud "Authorized JavaScript origins".
 */
router.get("/google-login", (req, res) => {
  if (env.nodeEnv === "production") {
    return res.status(404).send("Not found");
  }

  if (!env.googleClientId) {
    return res.status(500).type("html").send("<p>Set GOOGLE_CLIENT_ID in .env</p>");
  }

  const clientIdJson = JSON.stringify(env.googleClientId);
  const pageOrigin = `${req.protocol}://${req.get("host")}`;
  const pageOriginSafe = pageOrigin
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;");

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Google login — dev token</title>
    <style>
      body { font-family: system-ui, sans-serif; max-width: 720px; margin: 2rem auto; padding: 0 1rem; }
      pre {
        white-space: pre-wrap;
        word-break: break-all;
        background: #f4f4f5;
        padding: 1rem;
        border-radius: 8px;
      }
      .hint { color: #52525b; font-size: 0.9rem; }
    </style>
  </head>
  <body>
    <h1>Dev: Google ID token</h1>
    <p class="hint">
      Use this JWT as <code>token</code> in Swagger <code>POST /auth/login</code> with <code>provider: "google"</code>.
      Add this origin in Google Cloud → Web client → Authorized JavaScript origins:
      <strong>${pageOriginSafe}</strong>
    </p>
    <div id="gbtn"></div>
    <p class="hint" id="status"></p>
    <h2>Credential (copy full string)</h2>
    <pre id="jwt">(sign in with the button above)</pre>
    <script src="https://accounts.google.com/gsi/client" async defer></script>
    <script>
      function setStatus(t) { document.getElementById('status').textContent = t || ''; }
      window.addEventListener('load', function () {
        var clientId = ${clientIdJson};
        function boot() {
          if (!window.google || !google.accounts || !google.accounts.id) {
            setStatus('Google script not loaded yet; retrying…');
            return setTimeout(boot, 200);
          }
          google.accounts.id.initialize({
            client_id: clientId,
            callback: function (response) {
              setStatus('Got credential. Paste the JWT into Swagger POST /auth/login.');
              document.getElementById('jwt').textContent = response.credential || '(empty)';
            },
          });
          google.accounts.id.renderButton(document.getElementById('gbtn'), {
            theme: 'outline',
            size: 'large',
            type: 'standard',
            text: 'signin_with',
          });
          setStatus('');
        }
        boot();
      });
    </script>
  </body>
</html>`;

  return res.type("html").send(html);
});

module.exports = { devGoogleLoginRouter: router };

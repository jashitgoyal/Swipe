const swaggerJSDoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Job Swipe Backend API",
      version: "1.0.0",
      description:
        "Backend contract for swipe-based job discovery platform. JSON responses use envelope: { status: HTTP code, message: string, data: object|null }.",
    },
    servers: [{ url: "http://localhost:4000" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        ApiEnvelope: {
          type: "object",
          required: ["status", "message", "data"],
          properties: {
            status: { type: "integer", description: "HTTP status code" },
            message: { type: "string", example: "Request successful" },
            data: { nullable: true, description: "Response payload or null on error" },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["provider", "token"],
          properties: {
            provider: { type: "string", example: "google" },
            token: {
              type: "string",
              description:
                "Google ID token from Google Sign-In (credential). Must match GOOGLE_CLIENT_ID audience.",
            },
          },
        },
        ProfileRequest: {
          type: "object",
          properties: {
            role: { type: "string" },
            experience_level: { type: "string" },
            location: { type: "string" },
            skills: { type: "array", items: { type: "string" } },
            bio: { type: "string" },
          },
        },
        SwipeRequest: {
          type: "object",
          required: ["job_id", "direction"],
          properties: {
            job_id: { type: "string", format: "uuid" },
            direction: { type: "string", enum: ["left", "right"] },
          },
        },
      },
    },
    paths: {
      "/health": { get: { summary: "Health check", responses: { 200: { description: "OK" } } } },
      "/auth/login": {
        post: {
          summary: "Login with Google ID token",
          description:
            "Verifies Google ID token with Google and returns backend JWT. Use provider='google'.",
          requestBody: {
            required: true,
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } },
            },
          },
          responses: {
            200: { description: "JWT token with user id" },
            401: { description: "Invalid or expired Google token" },
            500: { description: "Server misconfiguration (e.g., missing GOOGLE_CLIENT_ID)" },
          },
        },
      },
      "/profile": {
        get: {
          summary: "Get current user profile",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Profile object" } },
        },
        post: {
          summary: "Create or update profile",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/ProfileRequest" } },
            },
          },
          responses: { 200: { description: "Update result" } },
        },
      },
      "/profile/resume": {
        post: {
          summary: "Process resume text and enrich profile",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { type: "object", properties: { resume_text: { type: "string" } } },
              },
            },
          },
          responses: { 200: { description: "Processed profile result" } },
        },
      },
      "/jobs/feed": {
        get: {
          summary: "Get paginated jobs feed",
          security: [{ bearerAuth: [] }],
          parameters: [
            { name: "limit", in: "query", schema: { type: "integer", default: 20 } },
            { name: "cursor", in: "query", schema: { type: "string", format: "date-time" } },
          ],
          responses: { 200: { description: "Array of ranked job cards" } },
        },
      },
      "/swipe": {
        post: {
          summary: "Record swipe action",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": { schema: { $ref: "#/components/schemas/SwipeRequest" } },
            },
          },
          responses: { 200: { description: "Swipe response with feedback" } },
        },
      },
      "/notifications": {
        get: {
          summary: "Get simulated user notifications",
          security: [{ bearerAuth: [] }],
          responses: { 200: { description: "Array of notifications" } },
        },
      },
    },
  },
  apis: [],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = { swaggerSpec };

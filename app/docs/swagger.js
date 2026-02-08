// docs/swagger.js
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import path from "path";
import { fileURLToPath } from "url";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Swagger configuration options
 */
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "User Registration API",
      version: "1.0.0",
      description: `
# 🚀 User Registration & Authentication API

A complete REST API for user registration, authentication, and profile management.

## 📋 Features
- **User Registration** with single/multiple image uploads
- **JWT Authentication** with secure token handling
- **Cloudinary Integration** for image storage
- **Flexible Specialization Field** (object with profession and specialization)
- **Input Validation** with meaningful error messages
- **CORS Enabled** for cross-origin requests

## 🔐 Security
- Passwords hashed with bcryptjs
- JWT tokens for authentication
- Rate limiting protection
- Input sanitization

## 🛠️ Tech Stack
- Node.js & Express.js
- MongoDB with Mongoose
- JWT for authentication
- Cloudinary for image storage
- Swagger for API documentation

## 🚦 Quick Start

### 1. Register a User
\`POST /api/auth/register\`
- Supports single image upload
- Accepts specialization as object or individual fields
- Returns user data without password

### 2. Register with Multiple Images
\`POST /api/auth/register/multiple\`
- Supports up to 10 images
- Same fields as single registration

### 3. Login
\`POST /api/auth/login\`
- Returns JWT token
- Token expires in 7 days (configurable)
      `,
      contact: {
        name: "API Support",
        email: "support@example.com",
        url: "https://example.com/support",
      },
      license: {
        name: "MIT",
        url: "https://opensource.org/licenses/MIT",
      },
    },
    servers: [
      {
        url: "https://register-api-a45n.onrender.com",
        description: "Production (Render)",
      },
      {
        url: process.env.API_URL || "http://localhost:5000",
        description: "Development Server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter JWT token in format: Bearer <token>",
        },
      },
      schemas: {
        User: {
          type: "object",
          required: [
            "name",
            "email",
            "password",
            "gender",
            "dob",
            "termsAccepted",
          ],
          properties: {
            name: {
              type: "string",
              minLength: 2,
              example: "John Doe",
              description: "User full name",
            },
            email: {
              type: "string",
              format: "email",
              example: "john@example.com",
              description: "User email address (must be unique)",
            },
            password: {
              type: "string",
              format: "password",
              minLength: 6,
              example: "password123",
              description: "User password (min 6 characters)",
            },
            gender: {
              type: "string",
              enum: ["male", "female", "other"],
              example: "male",
              description: "User gender",
            },
            dob: {
              type: "string",
              format: "date",
              example: "1990-01-01",
              description: "Date of birth (YYYY-MM-DD)",
            },
            profession: {
              type: "string",
              example: "Masters",
              description: "Profession field (part of specialization)",
            },
            specialization: {
              type: "string",
              example: "CSC",
              description: "Specialization field (part of specialization)",
            },
            specializationObj: {
              type: "string",
              example:
                '{"profession": "Masters", "specialization": "Computer Science"}',
              description: "Specialization as JSON string",
            },
            termsAccepted: {
              type: "boolean",
              example: true,
              description: "Must be true to register",
            },
          },
        },
        LoginCredentials: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              example: "john@example.com",
            },
            password: {
              type: "string",
              format: "password",
              example: "password123",
            },
          },
        },
      },
      responses: {
        UnauthorizedError: {
          description: "Access token is missing or invalid",
        },
        ValidationError: {
          description: "Request validation failed",
        },
        ConflictError: {
          description: "Resource already exists (duplicate email)",
        },
        ServerError: {
          description: "Internal server error",
        },
      },
    },
    tags: [
      {
        name: "Authentication",
        description: "User registration and login endpoints",
      },
      {
        name: "System",
        description: "System health and information endpoints",
      },
    ],
  },
  // FIXED: Correct path to your route files
  apis: [
    "./app/routes/*.js", // Relative path from project root
    path.join(__dirname, "../app/routes/*.js"), // Absolute path
    "app/routes/*.js", // Alternative path
  ],
};

// Generate swagger specification
const swaggerSpec = swaggerJsdoc(options);

// Debug: Check if paths are found
console.log(
  "🔍 Swagger paths found:",
  Object.keys(swaggerSpec.paths || {}).length,
);

/**
 * Setup Swagger documentation
 * @param {Object} app - Express application
 */
const swaggerDocs = (app) => {
  // Serve Swagger UI
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      explorer: true,
      customSiteTitle: "User Registration API Documentation",
      customCss: `
      .swagger-ui .topbar { display: none }
      .swagger-ui .info { margin: 20px 0; }
      .swagger-ui .scheme-container { margin: 20px 0; }
    `,
      swaggerOptions: {
        docExpansion: "none",
        filter: true,
        showRequestDuration: true,
        tryItOutEnabled: true,
      },
    }),
  );

  // Serve Swagger JSON
  app.get("/api-docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(swaggerSpec);
  });

  console.log(
    `📚 Swagger docs available at ${process.env.API_URL || "http://localhost:5000"}/api-docs`,
  );

  // Debug endpoint
  app.get("/swagger-debug", (req, res) => {
    res.json({
      paths: Object.keys(swaggerSpec.paths || {}),
      totalEndpoints: Object.keys(swaggerSpec.paths || {}).length,
      routeFiles: ["auth.route.js"],
      apisConfig: options.apis,
    });
  });
};

export default swaggerDocs;

// routes/authRoutes.js
import express from 'express';
import userCtrl from '../controller/auth.controller.js';
import  protect  from '../middleware/authMiddleWare.js';
import { uploadSingle, uploadMultiple } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// ========== REGISTRATION ENDPOINTS ==========

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user with single image upload
 *     tags: [Authentication]
 *     description: Create a new user account with profile information and optional single image
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *               - gender
 *               - dob
 *               - termsAccepted
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *                 minLength: 2
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: password123
 *                 minLength: 6
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *                 example: male
 *               dob:
 *                 type: string
 *                 format: date
 *                 example: 1990-01-01
 *               profession:
 *                 type: string
 *                 example: Masters
 *               specialization:
 *                 type: string
 *                 example: CSC
 *               specializationObj:
 *                 type: string
 *                 description: JSON string of specialization object
 *                 example: '{"profession": "Masters", "specialization": "Computer Science"}'
 *               termsAccepted:
 *                 type: boolean
 *                 example: true
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Optional profile image (max 5MB)
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: User registered successfully
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 507f1f77bcf86cd799439011
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                     email:
 *                       type: string
 *                       example: john@example.com
 *                     gender:
 *                       type: string
 *                       example: male
 *                     dob:
 *                       type: string
 *                       format: date-time
 *                       example: 1990-01-01T00:00:00.000Z
 *                     specialization:
 *                       type: object
 *                       properties:
 *                         profession:
 *                           type: string
 *                           example: Masters
 *                         specialization:
 *                           type: string
 *                           example: CSC
 *                     images:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           url:
 *                             type: string
 *                             example: https://res.cloudinary.com/.../image.jpg
 *                           public_id:
 *                             type: string
 *                             example: user-profiles/abc123
 *                     termsAccepted:
 *                       type: boolean
 *                       example: true
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2024-01-15T10:30:00.000Z
 *       400:
 *         description: Bad request - validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Validation error
 *                 errors:
 *                   type: array
 *                   items:
 *                     type: string
 *       409:
 *         description: Conflict - email already exists
 *       500:
 *         description: Internal server error
 */
router.post('/register', uploadSingle, userCtrl.register);

/**
 * @swagger
 * /api/auth/register/multiple:
 *   post:
 *     summary: Register a new user with multiple image uploads
 *     tags: [Authentication]
 *     description: Create a new user account with multiple profile images
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *               - gender
 *               - dob
 *               - termsAccepted
 *             properties:
 *               name:
 *                 type: string
 *                 example: Jane Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: jane@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: password123
 *               gender:
 *                 type: string
 *                 enum: [male, female, other]
 *                 example: female
 *               dob:
 *                 type: string
 *                 format: date
 *                 example: 1992-05-15
 *               profession:
 *                 type: string
 *                 example: Masters
 *               specialization:
 *                 type: string
 *                 example: Computer Science
 *               specializationObj:
 *                 type: string
 *                 example: '{"profession": "Masters", "specialization": "Data Science"}'
 *               termsAccepted:
 *                 type: boolean
 *                 example: true
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Multiple profile images (max 10, 5MB each)
 *     responses:
 *       201:
 *         description: User registered successfully with multiple images
 *       400:
 *         description: Bad request
 *       409:
 *         description: Email already exists
 */
router.post('/register/multiple', uploadMultiple, userCtrl.register);

// ========== LOGIN ENDPOINT ==========

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user and get JWT token
 *     tags: [Authentication]
 *     description: Authenticate user with email and password to receive JWT token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Login successful
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY1NDMyMWFiYzAwMDAwMDAwMDAwMDAwMCIsImlhdCI6MTcwNTI5MjAwMCwiZXhwIjoxNzA1ODk2ODAwfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 507f1f77bcf86cd799439011
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                     email:
 *                       type: string
 *                       example: john@example.com
 *                     gender:
 *                       type: string
 *                       example: male
 *                     dob:
 *                       type: string
 *                       format: date-time
 *                       example: 1990-01-01T00:00:00.000Z
 *                     specialization:
 *                       type: object
 *                       properties:
 *                         profession:
 *                           type: string
 *                           example: Masters
 *                         specialization:
 *                           type: string
 *                           example: CSC
 *                     images:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           url:
 *                             type: string
 *                           public_id:
 *                             type: string
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: 2024-01-15T10:30:00.000Z
 *       400:
 *         description: Bad request - missing credentials
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Please provide both email and password
 *       401:
 *         description: Unauthorized - invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Invalid email or password
 *       403:
 *         description: Forbidden - terms not accepted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Please accept the terms and conditions to login
 *       500:
 *         description: Internal server error
 */
router.post('/login', userCtrl.login);

// ========== HEALTH CHECK ENDPOINT ==========

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Check API health status
 *     tags: [System]
 *     description: Returns API health information
 *     responses:
 *       200:
 *         description: API is healthy
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: healthy
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *                 uptime:
 *                   type: number
 *                   example: 3600
 *                 version:
 *                   type: string
 *                   example: 1.0.0
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0'
  });
});

// ========== API DOCS ENDPOINT ==========

/**
 * @swagger
 * /api:
 *   get:
 *     summary: API Information
 *     tags: [System]
 *     description: Get API information and available endpoints
 *     responses:
 *       200:
 *         description: API information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Welcome to User Registration API
 *                 version:
 *                   type: string
 *                   example: 1.0.0
 *                 endpoints:
 *                   type: object
 *                   properties:
 *                     register:
 *                       type: string
 *                       example: POST /api/auth/register
 *                     registerMultiple:
 *                       type: string
 *                       example: POST /api/auth/register/multiple
 *                     login:
 *                       type: string
 *                       example: POST /api/auth/login
 *                     docs:
 *                       type: string
 *                       example: GET /api-docs
 */
router.get('/', (req, res) => {
  res.json({
    message: 'Welcome to User Registration API',
    version: '1.0.0',
    endpoints: {
      register: 'POST /api/auth/register',
      registerMultiple: 'POST /api/auth/register/multiple',
      login: 'POST /api/auth/login',
      docs: 'GET /api-docs'
    },
    status: 'operational',
    timestamp: new Date().toISOString()
  });
});

export default router;
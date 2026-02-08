import User from "../model/User.js";
import jwt from "jsonwebtoken";

/**
 * Helper Function: Generate JWT Token
 * Creates a signed token with user ID and expiry
 */
const generateToken = (id) => {
  return jwt.sign(
    { id }, // Token payload (user ID)
    process.env.JWT_SECRET, // Secret key from .env
    {
      expiresIn: process.env.JWT_EXPIRE, // Token expiry (7 days)
    }
  );
};

class UserController {
  //Register
  async register(req, res) {
    try {
      console.log("Registration request received:", req.body);
      console.log("File received:", req.file ? "Yes" : "No");
      
      const {
        name,
        email,
        password,
        gender,
        dob,
        termsAccepted,
        // Accept specialization in multiple formats
        profession, // Individual profession field
        specialization, // Individual specialization field
        specializationObj, // OR as an object
      } = req.body;

      if (
        !name ||
        !email ||
        !password ||
        !gender ||
        !dob ||
        termsAccepted === undefined
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Please provide all required fields: name, email, password, gender, dob, and accept terms",
        });
      }
      
      const userExists = await User.findOne({ email });
      if (userExists) {
        return res.status(409).json({
          success: false,
          message: "Email already registered. Please use a different email.",
        });
      }
      
      // Parse date string to Date object
      const birthDate = new Date(dob);
      
      // DETERMINE SPECIALIZATION VALUE (Flexible approach)
      let finalSpecialization;

      // Priority 1: If specializationObj is provided as object or JSON string
      if (specializationObj) {
        try {
          // Parse if it's a JSON string, otherwise use as-is
          const parsedObj =
            typeof specializationObj === "string"
              ? JSON.parse(specializationObj)
              : specializationObj;

          finalSpecialization = {
            profession: parsedObj.profession || "Masters",
            specialization: parsedObj.specialization || "CSC",
          };
        } catch (e) {
          // If JSON parsing fails, use defaults
          finalSpecialization = {
            profession: "Masters",
            specialization: "CSC",
          };
        }
      // Priority 2: If individual fields are provided
      } else if (profession || specialization) {
        finalSpecialization = {
          profession: profession || "Masters",
          specialization: specialization || "CSC",
        };
      } else {
        finalSpecialization = {
          profession: "Masters", // Fixed typo: was "Master"
          specialization: "CSC",
        };
      }

      console.log("Creating user with specialization:", finalSpecialization);

      // Create new user document
      const user = await User.create({
        name,
        email,
        password,
        gender,
        dob: birthDate,
        specialization: finalSpecialization,
        termsAccepted: termsAccepted === "true" || termsAccepted === true,
      });

      console.log("User created successfully with ID:", user._id);

      if (req.file) {
        user.images.push({
          url: req.file.path,
          public_id: req.file.filename,
        });
        await user.save();
        console.log("Single image uploaded for user:", user.email);
      } else if (req.files && req.files.length > 0) {
        req.files.forEach((file) => {
          user.images.push({
            url: file.path,
            public_id: file.filename,
          });
        });
        await user.save();
      }

      // FIX: Convert Date objects to ISO strings and _id to string
      const userResponse = {
        id: user._id ? user._id.toString() : null,
        name: user.name || "",
        email: user.email || "",
        gender: user.gender || "",
        dob: user.dob ? user.dob.toISOString() : null,
        specialization: user.specialization || {
          profession: "Masters",
          specialization: "CSC",
        },
        images: user.images || [],
        termsAccepted: Boolean(user.termsAccepted),
        createdAt: user.createdAt ? user.createdAt.toISOString() : new Date().toISOString(),
      };

      console.log("Sending response with user data:", userResponse);

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        user: userResponse,
      });
      
    } catch (error) {
      console.error("Registration error details:", {
        message: error.message,
        name: error.name,
        code: error.code,
        stack: error.stack,
      });

      // Handle validation errors
      if (error.name === "ValidationError") {
        const messages = Object.values(error.errors).map((val) => val.message);
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: messages,
        });
      }

      // Handle duplicate email error
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }

      // Generic error response
      res.status(500).json({
        success: false,
        message: "Server error during registration",
        error: error.message || "Unknown error",
      });
    }
  }

  async login(req, res) {
    try {
      console.log("Login attempt for:", req.body.email);

      const { email, password } = req.body;

      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: "Please provide both email and password",
        });
      }

      // Find user by email and include password
      const user = await User.findOne({ email }).select("+password");

      // Check if user exists
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
      }

      // Check password
      const isPasswordMatch = await user.comparePassword(password);

      if (!isPasswordMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
      }

      // Check if terms are accepted
      if (!user.termsAccepted) {
        return res.status(403).json({
          success: false,
          message: "Please accept the terms and conditions to login",
        });
      }

      // Generate token
      const token = generateToken(user._id);

      // Return success response with serialized dates
      const userResponse = {
        id: user._id ? user._id.toString() : null,
        name: user.name || "",
        email: user.email || "",
        gender: user.gender || "",
        dob: user.dob ? user.dob.toISOString() : null,
        specialization: user.specialization || {
          profession: "Masters",
          specialization: "CSC",
        },
        images: user.images || [],
        createdAt: user.createdAt ? user.createdAt.toISOString() : null,
      };

      res.status(200).json({
        success: true,
        message: "Login successful",
        token,
        user: userResponse,
      });
    } catch (error) {
      console.error("Login error:", error);

      res.status(500).json({
        success: false,
        message: "Server error during login",
        error: error.message || "Unknown error",
      });
    }
  }
}

const userCtrl = new UserController();

export default userCtrl;
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import validator from "validator";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is requried"],
    trim: true,
    minlength: [2, "Name must be atleast two charecters"],
  },
  email: {
    type: String,
    required: [true, "Email is requried"],
    unique: true,
    lowercase: true,
    validate: [validator.isEmail, "Please Provide a Vlid Eamil"],
  },
  password: {
    type: String,
    required: [true, "Password is required"],
    minlength: [6, "Password must be at least 6 characters"],
    select: false,
  },
  gender: {
    type: String,
    enum: ["male", "female", "other"], // Only these values allowed
    required: [true, "Gender is required"],
  },
  dob: {
    type: Date,
    required: [true, "Date of birth is required"],
    validate: {
      validator: function (value) {
        // Check if date is in the past
        return value < new Date();
      },
      message: "Date of birth must be in the past",
    },
  },

  specialization: {
    profession: {
      type: String,
      default: "Masters", // Default profession as per your schema
    },
    specialization: {
      type: String,
      default: "CSC", // Default specialization as per your schema
    },
  },
  images: [
    {
      url: String,
      public_id: String,
    },
  ],

  termsAccepted: {
    type: Boolean,
    default: false,
    required: [true, "You must accept the terms and conditions"],
    validate: {
      validator: function (value) {
        return value === true;
      },
      message: "Terms and conditions must be accepted",
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.pre("save", async function () {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

/**
 * Instance Method: Update specialization
 * Helper method to easily update specialization object
 */
userSchema.methods.updateSpecialization = function (
  profession,
  specialization,
) {
  this.specialization.profession = profession || "Masters";
  this.specialization.specialization = specialization || "CSC";
  return this.save();
};

const User = mongoose.model("User", userSchema);

export default User;

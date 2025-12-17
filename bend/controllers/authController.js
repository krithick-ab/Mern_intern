import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import LoginEntry from "../models/LoginEntry.js";

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "1h" });
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "email and password required" });

    const already = await LoginEntry.findOne({ email });
    if (already)
      return res.status(400).json({ message: "email already exists" });

    const hash = await bcrypt.hash(password, 10);

    const user = new LoginEntry({ name, email, password: hash });
    await user.save();

    const token = generateToken(user._id, user.role);

    return res.status(201).json({ message: "user created", id: user._id, name: user.name, role: user.role, token });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    if (err.code === 11000)
      return res.status(400).json({ message: "email already exists" });

    return res.status(500).json({ message: "server error" });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await LoginEntry.findOne({ email });
    if (!user) return res.status(400).json({ message: "invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: "invalid credentials" });

    const token = generateToken(user._id, user.role);

    return res.json({
      message: "login success",
      id: user._id,
      name: user.name,
      role: user.role,
      token,
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({ message: "server error" });
  }
};

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (email !== "krithickab@gmail.com" || password !== "12345678") {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    const user = await LoginEntry.findOne({ email });
    if (!user) {
      const hash = await bcrypt.hash(password, 10);
      const newAdmin = new LoginEntry({ name: "Admin", email, password: hash, role: "admin" });
      await newAdmin.save();
      const token = generateToken(newAdmin._id, newAdmin.role);
      return res.json({ message: "Admin user created and logged in", id: newAdmin._id, name: newAdmin.name, role: newAdmin.role, token });
    }

    if (user.role !== "admin") {
      return res.status(403).json({ message: "Access denied: Not an admin" });
    }

    const token = generateToken(user._id, user.role);

    return res.json({
      message: "Admin login success",
      id: user._id,
      name: user.name,
      role: user.role,
      token,
    });
  } catch (err) {
    console.error("ADMIN LOGIN ERROR:", err);
    return res.status(500).json({ message: "server error" });
  }
};

export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await LoginEntry.findById(decoded.id).select("-password");
      next();
    } catch (error) {
      res.status(401).json({ message: "Not authorized, token failed" });
    }
  }
  if (!token) {
    res.status(401).json({ message: "Not authorized, no token" });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: `User role ${req.user.role} is not authorized to access this route` });
    }
    next();
  };
};

export const getEntries = async (req, res) => {
  try {
    const entries = await LoginEntry.find({}, { password: 0 })
      .sort({ createdAt: -1 })
      .lean();

    return res.json(entries);
  } catch (err) {
    console.error("ENTRIES ERROR:", err);
    return res.status(500).json({ message: "server error" });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const user = await LoginEntry.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.role = role;
    await user.save();

    return res.json({ message: "User role updated successfully", user });
  } catch (err) {
    console.error("UPDATE USER ROLE ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
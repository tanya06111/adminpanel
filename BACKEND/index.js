const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const fs = require("fs");
const cors = require("cors");
const path = require("path");

dotenv.config();

const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static("uploads"));

// MongoDB connection
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

// User Schema
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: { type: String, unique: true },
  password: String,
  image: String,
  dob: Date,
});

const User = mongoose.model("User ", userSchema);

// Course Schema
const courseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User ",
    required: true,
  },
});

const Course = mongoose.model("Course", courseSchema);

// Student Schema
const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User ",
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
});

const Student = mongoose.model("Student", studentSchema);

// Attendance Schema
const attendanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User ",
    required: true,
  },
  type: { type: String, enum: ['in', 'out'], required: true },
  timestamp: { type: Date, default: Date.now },
  date: { type: Date, default: Date.now },
});

const Attendance = mongoose.model("Attendance", attendanceSchema);

// Multer setup for image upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./uploads");
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now();
    const originalname = file.originalname.trim().replace(/\s/g, "");
    cb(null, uniqueSuffix + "-" + originalname);
  },
});

const upload = multer({ storage: storage });

// Middleware to verify JWT token
const verifyToken = async (req, res, next) => {
  const token = req.header("Authorization");
  if (!token)
    return res
      .status(401)
      .json({ message: "Access denied. No token provided." });

  try {
    const decoded = jwt.verify(token.split(" ")[1], process.env.JWT_SECRET); // Split to get the token part
    req.user = decoded;
    next();
  } catch (ex) {
    res.status(400).json({ message: "Invalid token." });
  }
};

// Create a new course
app.post("/courses", verifyToken, async (req, res) => {
  const { name, startDate, endDate } = req.body;

  const course = new Course({
    name,
    startDate,
    endDate,
    userId: req.user.id,
  });

  await course.save();
  res.status(201).json({ message: "Course created successfully.", course });
});

// Get all courses for the logged-in user
app.get("/courses", verifyToken, async (req, res) => {
  const courses = await Course.find({ userId: req.user.id });
  res.json(courses);
});

// Update a course
app.put("/courses/:id", verifyToken, async (req, res) => {
  const { id } = req.params;
  const { name, startDate, endDate } = req.body;

  const course = await Course.findOneAndUpdate(
    { _id: id, userId: req.user.id },
    { name, startDate, endDate },
    { new: true}
  );

  if (!course) {
    return res
      .status(404)
      .json({
        message:
          "Course not found or you do not have permission to update this course.",
      });
  }

  res.json({ message: "Course updated successfully.", course });
});

// Delete a course
app.delete("/courses/:id", verifyToken, async (req, res) => {
  const { id } = req.params;

  const course = await Course.findOneAndDelete({
    _id: id,
    userId: req.user.id,
  });
  if (!course) {
    return res
      .status(404)
      .json({
        message:
          "Course not found or you do not have permission to delete this course.",
      });
  }

  res.json({ message: "Course deleted successfully." });
});

// Student Routes
// Create a new student
app.post("/students", verifyToken, async (req, res) => {
  const { name, email, courseId } = req.body;

  // Check if student with this email already exists
  const existingStudent = await Student.findOne({ email });
  if (existingStudent) {
    return res.status(400).json({ message: "Student with this email already exists." });
  }

  // Verify course exists and belongs to user
  const course = await Course.findOne({ _id: courseId, userId: req.user.id });
  if (!course) {
    return res.status(404).json({ message: "Course not found." });
  }

  const student = new Student({
    name,
    email,
    courseId,
    userId: req.user.id,
  });

  await student.save();
  res.status(201).json({ message: "Student created successfully.", student });
});

// Get all students for the logged-in user
app.get("/students", verifyToken, async (req, res) => {
  const students = await Student.find({ userId: req.user.id }).populate('courseId', 'name');
  res.json(students);
});

// Delete a student
app.delete("/students/:id", verifyToken, async (req, res) => {
  const { id } = req.params;

  const student = await Student.findOneAndDelete({
    _id: id,
    userId: req.user.id,
  });
  
  if (!student) {
    return res.status(404).json({
      message: "Student not found or you do not have permission to delete this student.",
    });
  }

  res.json({ message: "Student deleted successfully." });
});

// Attendance Routes
// Mark attendance (in/out)
app.post("/attendance", verifyToken, async (req, res) => {
  const { type } = req.body; // 'in' or 'out'

  if (!['in', 'out'].includes(type)) {
    return res.status(400).json({ message: "Invalid attendance type. Must be 'in' or 'out'." });
  }

  const attendance = new Attendance({
    userId: req.user.id,
    type,
  });

  await attendance.save();
  res.status(201).json({ message: "Attendance marked successfully.", attendance });
});

// Get attendance records for the logged-in user
app.get("/attendance", verifyToken, async (req, res) => {
  const { date } = req.query;
  
  let query = { userId: req.user.id };
  
  if (date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    
    query.date = {
      $gte: startOfDay,
      $lte: endOfDay
    };
  }

  const attendance = await Attendance.find(query).sort({ timestamp: -1 });
  res.json(attendance);
});

// Profile route
app.get("/profile", verifyToken, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: "User  not found." });
  }
  res.json({
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    image: user.image,
    dob: user.dob,
  });
});

// Signup route
app.post("/signup", upload.single("image"), async (req, res) => {
  console.log(req.file);
  const { firstName, lastName, email, password, dob } = req.body;

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email validation
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: "Invalid email format." });
  }

  // First name and last name validation regex
  const nameRegex = /^[A-Za-z]+$/; // Only alphabets
  if (!nameRegex.test(firstName)) {
    return res
      .status(400)
      .json({ message: "First name must contain only alphabets." });
  }
  if (!nameRegex.test(lastName)) {
    return res
      .status(400)
      .json({ message: "Last name must contain only alphabets." });
  }

  // Password validation
  const regex = /^(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/; // At least 8 characters and 1 special character
  if (!regex.test(password)) {
    return res
      .status(400)
      .json({
        message:
          "Password must be at least 8 characters long and contain at least one special character.",
      });
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: "User  already exists." });
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);
  console.log(req.file);
  const imageUrl = `${req.protocol}://${req.get("host")}/${req.file.path}`;
  console.log(imageUrl);
  // Create user
  const user = new User({
    firstName,
    lastName,
    email,
    password: hashedPassword,
    image: imageUrl, // Store image path if uploaded
    dob,
  });

  await user.save();
  res.status(201).json({
    message: "User  created successfully.",
    user: {
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      dob: user.dob,
    },
  });
});

// Login route
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  // Find user
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(400).json({ message: "Invalid email or password." });
  }

  // Check password
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ message: "Invalid email or password." });
  }

  // Create JWT token
  const token = jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  res.json({
    token,
    user: {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      image: user.image,
      dob: user.dob
    },
  });
});

// Get user by ID
app.get("/user/:id", async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ message: "User  not found." });
  }
  res.json(user);
});

//update using token
app.put(
  "/profile/update",
  verifyToken,
  upload.single("image"),
  async (req, res) => {
    const { firstName, lastName, dob } = req.body;

    // Find user by ID from the token
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User  not found." });
    }
    if (user.image) {
      const oldImagePath = path.join(
        __dirname,
        user.image.replace(`${req.protocol}://${req.get("host")}/`, "")
      );
      fs.unlink(oldImagePath, (err) => {
        if (err) {
          console.error("Error deleting old image:", err);
        }
      });
    }

    // Update fields deleete old imge
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (dob) user.dob = dob;
    if (req.file) {
      const imageUrl = `${req.protocol}://${req.get("host")}/${req.file.path}`;
      user.image = imageUrl;
    }

    await user.save();
    res.json({ message: "Profile updated successfully.", user });
  }
);

// Delete user by ID
app.delete("/user/:id", async (req, res) => {
  const { id } = req.params;
  const user = await User.findByIdAndDelete(id);
  if (!user) {
    return res.status(404).json({ message: "User   not found." });
  }
  res.json({ message: "User   deleted successfully." });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

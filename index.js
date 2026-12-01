import express from "express";

import connectDB from "./lib/db.js";
import User from "./model/user.model.js";
import dotenv from "dotenv";
import Redis from "ioredis";
import rateLimitter from "./middleware/rate-limit.js";
import emailque from "./bullmq/queue.js";
dotenv.config();

const port = process.env.PORT || 3000;

const app = express();
app.use(express.json());

export const redis = new Redis(process.env.REDIS_URL);


app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.post("/create", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide all required fields" });
  }
  await redis.del("users:all");
  const data = await User.create({ name, email, password });
  await emailque.add("sendEmail",{email})
  res.status(201).json(data);
});

app.get("/get", rateLimitter, async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get("/get-by-redis", async (req, res) => {
    try {   
    const cachedUsers = await redis.get("users:all");
    if (cachedUsers) {
      return res.json(JSON.parse(cachedUsers));
    }
    const users= await User.find();
    await redis.set("users:all", JSON.stringify(users), "EX", 60);
    return res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
app.post("/send-otp", async (req, res) => {
  const { email} = req.body;  
  const otp= Math.floor(Math.random() * 900000).toString(); // Generate a random 6-digit OTP  
await redis.set(`otp:${email}`, otp, "EX", 300); // Store OTP in Redis with a 5-minute expiration
    if (!email || !otp) {
        return res.status(400).json({ message: "Please provide email and otp" });
    }

    await redis.set(`otp:${email}`, otp, "EX", 30); // Store OTP in Redis with a 5-minute expiration   
    return res.status(200).json({ otp,message: "OTP sent successfully" });
});

app.post("/verify-otp", async (req, res) => {
    const { email} = req.body;
    const storedOtp = await redis.get(`otp:${email}`);
    if (!storedOtp) {
        return res.status(400).json({ message: "OTP has expired or is invalid" });
    }
    if (storedOtp !== req.body.otp) {
        return res.status(400).json({ message: "Invalid OTP" });
    }
    await redis.del(`otp:${email}`); // Delete OTP from Redis after successful verification
    return res.status(200).json({ message: "OTP verified successfully" });
});
app.listen(port, () => {
  connectDB();
  console.log(`Server is running on port ${port}`);
});

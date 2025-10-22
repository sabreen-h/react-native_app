import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@/generated/prisma";
import nodemailer from "nodemailer";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ message: "All fields required" }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.isVerified) {
      return NextResponse.json({ message: "User already exists" }, { status: 409 });
    }

    // Generate 4-digit OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    // Hash password (for security)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Save or update user with OTP
    const user = await prisma.user.upsert({
      where: { email },
      update: {
        name,
        password: hashedPassword,
        otp,
        otpExpires: new Date(Date.now() + 10 * 60 * 1000), // 10 min expiry
      },
      create: {
        name,
        email,
        password: hashedPassword,
        otp,
        otpExpires: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    // Send OTP via email
    const transporter = nodemailer.createTransport({
      service: "gmail", // or use custom SMTP
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"E-Shop Support" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Your OTP Code for E-Shop",
      html: `
        <p>Hi ${name},</p>
        <p>Your OTP code is <strong>${otp}</strong>.</p>
        <p>This code will expire in 10 minutes.</p>
      `,
    });

    return NextResponse.json(
      { message: "OTP sent successfully to your email", email },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error during registration:", err);
    return NextResponse.json(
      { message: "Server error", error: String(err) },
      { status: 500 }
    );
  }
}

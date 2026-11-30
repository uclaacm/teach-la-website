import bcrypt from "bcrypt";
import { Request, Response } from "express";
import { User } from "../models/User.js";

const BCRYPT_ROUNDS = 12;

export async function login(request: Request, response: Response) {
    const { emailLookup, passwordVerifier } = request.body;

    try {
        const user = await User.findOne({ emailLookup });
        if (!user) {
            return response.json("No record existed");
        }
        const matches = await bcrypt.compare(passwordVerifier, user.passwordHash);
        if (matches) {
            return response.json("Success");
        }
        return response.json("The password is incorrect");
    } catch (error) {
        return response.status(500).json({ error: "Login failed" });
    }
}

export async function register(request: Request, response: Response) {
    const { emailLookup, emailCipher, usernameCipher, passwordVerifier } = request.body;

    try {
        const existing = await User.findOne({ emailLookup });
        if (existing) {
            return response.status(409).json({ error: "Email already registered" });
        }

        const passwordHash = await bcrypt.hash(passwordVerifier, BCRYPT_ROUNDS);
        await User.create({
            emailLookup,
            emailCipher,
            usernameCipher,
            passwordHash,
        });
        return response.status(201).json({ ok: true });
    } catch (error) {
        return response.status(500).json({ error: "Failed to create user" });
    }
}

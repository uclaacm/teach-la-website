import bcrypt from "bcrypt";
import { Request, Response } from "express";
import { User } from "../models/User.js";

const BCRYPT_ROUNDS = 12;

export async function getUsers(request: Request, response: Response) {
    try {
        const users = await User.find({}, { passwordHash: 0 });
        response.json(users);
    } catch (error) {
        response.status(500).json({ error: "Failed to fetch users" });
    }
}

export async function createUser(request: Request, response: Response) {
    try {
        const { emailLookup, emailCipher, usernameCipher, passwordVerifier } = request.body;
        const existing = await User.findOne({ emailLookup });
        if (existing) {
            return response.status(409).json({ error: "Email already registered" });
        }

        const passwordHash = await bcrypt.hash(passwordVerifier, BCRYPT_ROUNDS);
        const newUser = await User.create({
            emailLookup,
            emailCipher,
            usernameCipher,
            passwordHash,
        });
        response.status(201).json({
            _id: newUser._id,
            emailLookup: newUser.emailLookup,
            emailCipher: newUser.emailCipher,
            usernameCipher: newUser.usernameCipher,
        });
    } catch (error) {
        response.status(500).json({ error: "Failed to create user" });
    }
}

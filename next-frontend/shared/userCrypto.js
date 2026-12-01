// Next cannot import files outside this app. Keep this copy in sync with /shared/userCrypto.js.
const PBKDF2_ITERATIONS = 100000;

function hexToBytes(hex) {
    if (!hex || hex.length % 2 !== 0) {
        throw new Error("PII encryption key must be even-length hex");
    }
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < bytes.length; i++) {
        bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
}

function bytesToHex(bytes) {
    return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function bytesToBase64(bytes) {
    let binary = "";
    bytes.forEach((b) => {
        binary += String.fromCharCode(b);
    });
    return btoa(binary);
}

function base64ToBytes(value) {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
}

async function sha256Hex(text) {
    const data = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return bytesToHex(new Uint8Array(digest));
}

async function importAesKey(keyHex) {
    return crypto.subtle.importKey(
        "raw",
        hexToBytes(keyHex),
        { name: "AES-GCM" },
        false,
        ["encrypt", "decrypt"],
    );
}

export async function emailLookup(email) {
    return sha256Hex(email.trim().toLowerCase());
}

export async function passwordVerifier(password, lookupHex) {
    const keyMaterial = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password),
        "PBKDF2",
        false,
        ["deriveBits"],
    );
    const bits = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: new TextEncoder().encode(lookupHex),
            iterations: PBKDF2_ITERATIONS,
            hash: "SHA-256",
        },
        keyMaterial,
        256,
    );
    return bytesToHex(new Uint8Array(bits));
}

export async function encryptPii(plaintext, keyHex) {
    const key = await importAesKey(keyHex);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        new TextEncoder().encode(plaintext),
    );
    const packed = new Uint8Array(iv.length + encrypted.byteLength);
    packed.set(iv, 0);
    packed.set(new Uint8Array(encrypted), iv.length);
    return bytesToBase64(packed);
}

export async function decryptPii(blob, keyHex) {
    const packed = base64ToBytes(blob);
    const iv = packed.slice(0, 12);
    const data = packed.slice(12);
    const key = await importAesKey(keyHex);
    const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv },
        key,
        data,
    );
    return new TextDecoder().decode(decrypted);
}

export async function loginPayload(email, password) {
    const lookup = await emailLookup(email);
    return {
        emailLookup: lookup,
        passwordVerifier: await passwordVerifier(password, lookup),
    };
}

export async function registerPayload(name, email, password, keyHex) {
    const normalizedEmail = email.trim().toLowerCase();
    const lookup = await emailLookup(normalizedEmail);
    return {
        emailLookup: lookup,
        emailCipher: await encryptPii(normalizedEmail, keyHex),
        usernameCipher: await encryptPii(name, keyHex),
        passwordVerifier: await passwordVerifier(password, lookup),
    };
}

import jwt from "jsonwebtoken";
import { createHash,randomBytes } from "node:crypto";

// role is a hint for quick checks (e.g. in other services); sensitive actions must still re-check it in the database.
export const createToken = (userId, role) => {
    return jwt.sign(
        { id: userId, role },
        process.env.JWT_SECRET,
        { expiresIn: "15m"},
    );
};

export const verify = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET);
};

export const createRefreshToken=()=>{
    return randomBytes(32).toString("base64url");
}

export const hashRefreshToken=(token)=>{
    return createHash("sha256").update(token).digest("hex");
}
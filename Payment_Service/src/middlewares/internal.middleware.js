import { createHash, timingSafeEqual } from "node:crypto";

const sha256 = (value) => createHash("sha256").update(value).digest();

export const requireInternal = (req, res, next) => {
    const expected = process.env.INTERNAL_API_KEY;
    const given = req.get("x-internal-key");

    if (!expected || !given) return res.status(401).json({ msg: "Unauthorised" });
    if (!timingSafeEqual(sha256(given), sha256(expected))) {
        return res.status(401).json({ msg: "Unauthorised" });
    }
    return next();
};
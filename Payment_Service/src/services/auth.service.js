import jwt from "jsonwebtoken"

export const verify = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET,{
        algorithms:["HS256"]
    });
};


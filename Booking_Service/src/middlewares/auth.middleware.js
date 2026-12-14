import { verify } from "../services/auth.service.js";

export const authCheck=(req,res,next)=>{
    try{
        const token=req.cookies?.token;
        if(!token) return res.status(401).json({msg:"Authentication Required"})
        const verified=verify(token);
        req.user=verified.id;
        req.role=verified.role;
        return next();
    }catch(error){
        return res.status(401).json({msg:"Unauthorised user"});
    }
}

export const requireRole=(...allowedRole)=>{
    return (req,res,next)=>{
        if(!req.role) return res.status(401).json({msg:"Authentication Required"});
        if(!allowedRole.includes(req.role)) return res.status(403).json({ msg: "Forbidden" });
        return next();
    }
}

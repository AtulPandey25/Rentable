import { prisma } from "../db/prisma.js";

export const requireAgencyMember=async (req,res,next)=>{
    try{
        const id=req.user;
        if(!id) return res.status(401).json({msg:"Authentication required"});
        const member=await prisma.agencyMember.findUnique({
            where:{userId:id},
            include:{agency:true}
        })
        if(!member) return res.status(403).json({msg:"You are not assigned to any Agency"});
        if(member.agency.status!=="ACTIVE") return res.status(403).json({msg:"Inactive Agency"});
        req.agencyId=member.agencyId;
        return next();
    }catch(error){
        console.log("AgencyMemberRequireErrod :",error);
        return res.status(500).json({msg:"Internal Server Error"})
    }
}
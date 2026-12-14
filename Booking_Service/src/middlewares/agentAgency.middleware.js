import { getCachedAgentAgency, setCachedAgentAgency } from "../services/agentAgency.cache.js";
import { getAgentAgency,AgencyUnavailableError } from "../services/agency.client.js";

export const requireAgentAgency=async (req,res,next)=>{
    try{
        const agentId=req.user;
        if(!agentId) return res.status(401).json({msg:"Authentication Required"})
        let membership=await getCachedAgentAgency(agentId)
        if(membership===undefined){
            const agency=await getAgentAgency(req.cookies?.token)
            membership=agency ?{agencyId:agency.id,status:agency.status} :null;
            await setCachedAgentAgency(agentId,membership)

        }
        if(!membership) return res.status(403).json({msg:"You are not a member of any agency"});
        if(membership.status!=="ACTIVE") return res.status(403).json({msg:"Your agency is not active"});
        req.agencyId=membership.agencyId;
        return next();
    }catch(error){
        console.log("GET Agent Agency Error: ",error)
        if(error instanceof AgencyUnavailableError) return res.status(503).json({msg:"Agency service unavailable, please try again"});
        return res.status(500).json({msg:"Internal Server Error"})
    }
}
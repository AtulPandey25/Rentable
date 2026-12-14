import { isCacheReady,redisClient } from "./redis.service.js";

const MEMBER_TTL_SECONDS=60;
const NOT_MEMBER_TTL_SECONDS=15;
const NOT_MEMBER="none";

const keyFor=(userId)=>`booking:${process.env.NODE_ENV ?? "development"}:agent-agency:${userId}`;


export const getCachedAgentAgency=async(userId)=>{
    if(!isCacheReady()) return undefined;
    try{
        const raw=await redisClient.get(keyFor(userId));
        if(raw===null) return undefined;
        if(raw===NOT_MEMBER) return null;
        return JSON.parse(raw);
    }catch(error){
        console.log("Agent Agency Cache Read Error :",error.message);
        return undefined;
    }
}

export const setCachedAgentAgency=async(userId,value)=>{
    if(!isCacheReady()) return;
    try{
        if(value===null){
            await redisClient.set(keyFor(userId),NOT_MEMBER,{EX:NOT_MEMBER_TTL_SECONDS});
            return;
        }
        await redisClient.set(keyFor(userId),JSON.stringify(value),{EX:MEMBER_TTL_SECONDS});
    }catch(error){
        console.log("Agent Agency Cache Write Error :",error.message);
    }
}

export const clearCachedAgentAgency=async(userId)=>{
    if(!isCacheReady()) return;
    try{
        await redisClient.del(keyFor(userId));
    }catch(error){
        console.log("Agent Agency Cache Clear Error :",error.message);
    }
}
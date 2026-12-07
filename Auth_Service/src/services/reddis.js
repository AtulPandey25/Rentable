import {createClient} from "redis";

if(!process.env.REDIS_URL){
    throw new Error("REDIS_URL must be set")
}

export const redisClient=createClient({
    url:process.env.REDIS_URL
})

redisClient.on("error",(error)=>{
    console.error("Redis connection Error",error)
})

export const connectRedis=async()=>{
    if(!redisClient.isOpen){
        await redisClient.connect();
    }
}
import { prisma } from "../db/prisma.js";
import { isValidUuid } from "../utils/validators.js";
import { removeVehicleImage } from "../services/vehicleImage.service.js";

const VEHICLE_TYPES = ["CAR", "BIKE", "SCOOTY", "OTHER"];
const VEHICLE_STATUSES = ["ACTIVE", "INACTIVE", "MAINTENANCE"];
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const MAX_REASON_LENGTH = 500;

const toPositiveInt = (value, fallback) => {
    if (value === undefined) return fallback;
    const number = Number(value);
    return Number.isInteger(number) && number >= 1 ? number : null;
};

export const getAllVehicles=async(req,res)=>{
    try{
        const {agencyId,status,type,city,registrationNumber,blocked}=req.query;
        const where={};

        if(agencyId!==undefined){
            if(!isValidUuid(agencyId)) return res.status(400).json({msg:"Invalid agency id"})
            where.agencyId=agencyId;
        }
        if(status!==undefined){
            if(!VEHICLE_STATUSES.includes(status)) return res.status(400).json({msg:`status must be one of ${VEHICLE_STATUSES.join(", ")}`})
            where.status=status;
        }
        if(type!==undefined){
            if(!VEHICLE_TYPES.includes(type)) return res.status(400).json({msg:`type must be one of ${VEHICLE_TYPES.join(", ")}`})
            where.type=type;
        }
        if(city!==undefined){
            if(typeof city!=="string" || !city.trim() || city.trim().length>100) return res.status(400).json({msg:"city must be 1-100 characters"})
            where.city={equals:city.trim(),mode:"insensitive"};
        }
        if(registrationNumber!==undefined){
            if(typeof registrationNumber!=="string" || !registrationNumber.trim()) return res.status(400).json({msg:"registrationNumber must not be empty"})
            where.registrationNumber={contains:registrationNumber.replace(/\s+/g,"").toUpperCase()};
        }
        if(blocked!==undefined){
            if(blocked!=="true" && blocked!=="false") return res.status(400).json({msg:"blocked must be true or false"})
            where.blockedAt=blocked==="true" ? {not:null} : null;
        }

        const page=toPositiveInt(req.query.page,1);
        const limit=toPositiveInt(req.query.limit,DEFAULT_LIMIT);
        if(!page) return res.status(400).json({msg:"page must be a whole number of at least 1"})
        if(!limit || limit>MAX_LIMIT) return res.status(400).json({msg:`limit must be a whole number between 1 and ${MAX_LIMIT}`})

        const [vehicles,total]=await prisma.$transaction([
            prisma.vehicle.findMany({
                where,
                orderBy:{createdAt:"desc"},
                skip:(page-1)*limit,
                take:limit,
                include:{
                    agency:{select:{id:true,name:true,status:true}},
                    images:{where:{position:0},take:1}
                }
            }),
            prisma.vehicle.count({where})
        ])
        return res.status(200).json({
            msg:"Vehicles fetched successfully",
            vehicles,
            page,
            limit,
            total,
            totalPages:Math.ceil(total/limit)
        })
    }catch(error){
        console.log("Admin Get All Vehicles Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

export const getVehicleById=async(req,res)=>{
    try{
        const {id}=req.params;
        if(!isValidUuid(id)) return res.status(400).json({msg:"Please Select a valid vehicle"})
        const vehicle=await prisma.vehicle.findUnique({
            where:{id},
            include:{
                agency:{select:{id:true,name:true,status:true,contactEmail:true,contactPhone:true}},
                images:{orderBy:{position:"asc"}}
            }
        })
        if(!vehicle) return res.status(404).json({msg:"No vehicle found"});
        return res.status(200).json({msg:"Vehicle fetched successfully",vehicle})
    }catch(error){
        console.log("Admin Get Vehicle Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

export const blockVehicle=async(req,res)=>{
    try{
        const {id}=req.params;
        const {reason}=req.body ?? {};
        if(!isValidUuid(id)) return res.status(400).json({msg:"Please Select a valid vehicle"})
        const cleanReason=typeof reason==="string" ? reason.trim() : "";
        if(!cleanReason || cleanReason.length>MAX_REASON_LENGTH) return res.status(400).json({msg:`reason is required (1-${MAX_REASON_LENGTH} characters)`})
        const {count}=await prisma.vehicle.updateMany({
            where:{id,blockedAt:null},
            data:{blockedAt:new Date(),blockedBy:req.user,blockReason:cleanReason}
        })
        if(count===0){
            const exists=await prisma.vehicle.findUnique({where:{id},select:{id:true}})
            if(!exists) return res.status(404).json({msg:"No vehicle found"});
            return res.status(409).json({msg:"Vehicle is already blocked"})
        }
        const vehicle=await prisma.vehicle.findUnique({where:{id}})
        return res.status(200).json({msg:"Vehicle blocked successfully",vehicle})
    }catch(error){
        console.log("Admin Block Vehicle Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

export const unblockVehicle=async(req,res)=>{
    try{
        const {id}=req.params;
        if(!isValidUuid(id)) return res.status(400).json({msg:"Please Select a valid vehicle"})
        const {count}=await prisma.vehicle.updateMany({
            where:{id,blockedAt:{not:null}},
            data:{blockedAt:null,blockedBy:null,blockReason:null}
        })
        if(count===0){
            const exists=await prisma.vehicle.findUnique({where:{id},select:{id:true}})
            if(!exists) return res.status(404).json({msg:"No vehicle found"});
            return res.status(409).json({msg:"Vehicle is not blocked"})
        }
        const vehicle=await prisma.vehicle.findUnique({where:{id}})
        return res.status(200).json({msg:"Vehicle unblocked successfully",vehicle})
    }catch(error){
        console.log("Admin Unblock Vehicle Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

export const adminDeleteVehicleImage=async(req,res)=>{
    try{
        const {id,imageId}=req.params;
        if(!isValidUuid(id) || !isValidUuid(imageId)) return res.status(400).json({msg:"Invalid vehicle id or image id"})
        const image=await prisma.vehicleImage.findFirst({
            where:{id:imageId,vehicleId:id}
        })
        if(!image) return res.status(404).json({msg:"No image found"});
        const removed=await removeVehicleImage(image);
        if(!removed) return res.status(502).json({msg:"Could not delete image from Cloudinary, try again"})
        return res.status(200).json({msg:"Image deleted successfully"})
    }catch(error){
        console.log("Admin Delete Vehicle Image Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

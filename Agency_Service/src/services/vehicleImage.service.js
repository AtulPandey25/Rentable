import { prisma } from "../db/prisma.js";
import { destroyImage } from "./image.service.js";

export const removeVehicleImage=async(image)=>{
    const removed=await destroyImage(image.publicId);
    if(!removed) return false;
    await prisma.$transaction([
        prisma.vehicleImage.delete({where:{id:image.id}}),
        prisma.vehicleImage.updateMany({
            where:{vehicleId:image.vehicleId,position:{gt:image.position}},
            data:{position:{decrement:1}}
        })
    ])
    return true;
}

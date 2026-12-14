import { prisma } from "../db/prisma.js";
import { isValidUuid, isUniqueViolation } from "../utils/validators.js";
import { createUploadSignature, verifyUploadedImage, destroyImage } from "../services/image.service.js";

const removeAgencyImage=async(agencyId)=>{
    const agency=await prisma.agency.findUnique({
        where:{id:agencyId},
        select:{id:true,imagePublicId:true}
    })
    if(!agency) return {status:404,msg:"Agency not found"}
    if(!agency.imagePublicId) return {status:404,msg:"This agency has no display image"}
    const removed=await destroyImage(agency.imagePublicId);
    if(!removed) return {status:502,msg:"Could not delete image from Cloudinary, try again"}
    const {count}=await prisma.agency.updateMany({
        where:{id:agencyId,imagePublicId:agency.imagePublicId},
        data:{imageUrl:null,imagePublicId:null}
    })
    if(count===0) return {status:409,msg:"The display image was changed at the same time, try again"}
    return {status:200,msg:"Display image removed successfully"}
}

export const getAgencyImageSignature=async(req,res)=>{
    try{
        const agencyId=req.agencyId;
        if(!agencyId) return res.status(403).json({msg:"Not an Agency member"})
        return res.status(200).json({
            msg:"Upload signature created successfully",
            ...createUploadSignature(`agencies/${agencyId}`)
        })
    }catch(error){
        console.log("Agency Image Signature Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

export const setAgencyImage=async(req,res)=>{
    const {publicId}=req.body ?? {};
    let saved=false;
    try{
        const agencyId=req.agencyId;
        if(!agencyId) return res.status(403).json({msg:"Not an Agency member"})
        const uploaded=await verifyUploadedImage(publicId,`agencies/${agencyId}`);
        if(!uploaded.ok) return res.status(uploaded.status).json({msg:uploaded.msg})
        const current=await prisma.agency.findUnique({
            where:{id:agencyId},
            select:{imagePublicId:true}
        })
        if(current?.imagePublicId===publicId) return res.status(409).json({msg:"This image is already the display image"})
        const {count}=await prisma.agency.updateMany({
            where:{id:agencyId,imagePublicId:current?.imagePublicId ?? null},
            data:{imageUrl:uploaded.url,imagePublicId:publicId}
        })
        if(count===0){
            await destroyImage(publicId);
            return res.status(409).json({msg:"The display image was changed at the same time, try again"})
        }
        saved=true;
        if(current?.imagePublicId){
            const removed=await destroyImage(current.imagePublicId);
            if(!removed) console.log("Old agency image could not be deleted from Cloudinary :",current.imagePublicId)
        }
        const agency=await prisma.agency.findUnique({where:{id:agencyId}})
        return res.status(200).json({msg:"Display image updated successfully",agency})
    }catch(error){
        if(isUniqueViolation(error)) return res.status(409).json({msg:"This image is already saved"})
        console.log("Set Agency Image Error :",error)
        if(saved) return res.status(200).json({msg:"Display image updated successfully"})
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

export const removeMyAgencyImage=async(req,res)=>{
    try{
        const agencyId=req.agencyId;
        if(!agencyId) return res.status(403).json({msg:"Not an Agency member"})
        const result=await removeAgencyImage(agencyId);
        return res.status(result.status).json({msg:result.msg})
    }catch(error){
        console.log("Remove Agency Image Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

export const adminRemoveAgencyImage=async(req,res)=>{
    try{
        const {id}=req.params;
        if(!isValidUuid(id)) return res.status(400).json({msg:"Invalid agency id"})
        const result=await removeAgencyImage(id);
        return res.status(result.status).json({msg:result.msg})
    }catch(error){
        console.log("Admin Remove Agency Image Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

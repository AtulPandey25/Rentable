import { randomUUID } from "node:crypto";
import cloudinary from "./cloudinary.service.js";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_FORMATS = ["jpg", "jpeg", "png", "webp"];

// Signed direct upload into `folder` (e.g. "vehicles/<id>" or "agencies/<id>").
// The server picks the public_id, so the browser can only upload to that exact name.
export const createUploadSignature=(folder)=>{
    const publicId=`${folder}/${randomUUID()}`;
    const timestamp=Math.round(Date.now()/1000);
    const paramsToSign={
        timestamp,
        public_id:publicId,
        allowed_formats:ALLOWED_FORMATS.join(",")
    }
    const signature=cloudinary.utils.api_sign_request(paramsToSign,process.env.CLOUDINARY_API_SECRET);
    return {
        signature,
        timestamp,
        publicId,
        allowedFormats:paramsToSign.allowed_formats,
        apiKey:process.env.CLOUDINARY_API_KEY,
        uploadUrl:`https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`
    }
}

// Checks an uploaded file with Cloudinary itself. Returns { ok: true, url } or { ok: false, status, msg }.
// Files that are too big or the wrong format are deleted. Cloudinary outages are thrown (→ 500).
export const verifyUploadedImage=async(publicId,folder)=>{
    if(typeof publicId!=="string" || !publicId.startsWith(`${folder}/`)) return {ok:false,status:400,msg:"Invalid publicId for this upload"}
    let asset;
    try{
        asset=await cloudinary.api.resource(publicId);
    }catch(err){
        if(err?.error?.http_code===404) return {ok:false,status:400,msg:"Image not found on Cloudinary. Upload it first"}
        throw err;
    }
    if(asset.bytes>MAX_IMAGE_BYTES || !ALLOWED_FORMATS.includes(asset.format)){
        await cloudinary.uploader.destroy(publicId);
        return {ok:false,status:400,msg:"Image must be jpg, png or webp and at most 5 MB"}
    }
    return {ok:true,url:asset.secure_url}
}

// true if the file is gone (deleted now, or already missing).
export const destroyImage=async(publicId)=>{
    const result=await cloudinary.uploader.destroy(publicId);
    return result.result==="ok" || result.result==="not found";
}

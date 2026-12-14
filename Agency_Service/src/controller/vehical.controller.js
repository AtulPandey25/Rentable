import { prisma } from "../db/prisma.js";
import { isNotFound, isUniqueViolation, isValidUuid } from "../utils/validators.js";
import { removeVehicleImage } from "../services/vehicleImage.service.js";
import { createUploadSignature, verifyUploadedImage } from "../services/image.service.js";

const VEHICLE_TYPES = ["CAR", "BIKE", "SCOOTY", "OTHER"];
const VEHICLE_STATUSES = ["ACTIVE", "INACTIVE", "MAINTENANCE"];
const SORTABLE_FIELDS = ["createdAt", "dailyRate", "year"];
const SORT_ORDERS = ["asc", "desc"];
const REGISTRATION_PATTERN = /^[A-Z0-9-]{4,15}$/;
const MIN_YEAR = 1980;
// Max rate per unit, in paise (dailyRate 10_000_000 = ₹1,00,000 per day).
const RATE_LIMITS = {
    hourlyRate: 1_000_000,
    dailyRate: 10_000_000,
    weeklyRate: 70_000_000,
    monthlyRate: 300_000_000,
};
// dailyRate is required; these are optional (null = that duration is not offered).
const OPTIONAL_RATES = ["hourlyRate", "weeklyRate", "monthlyRate"];
const MAX_IMAGES = 10;

const cleanText = (value, max = 100) => {
    if (typeof value !== "string") return { ok: false };
    const trimmed = value.trim();
    if (trimmed.length < 1 || trimmed.length > max) return { ok: false };
    return { ok: true, value: trimmed };
};

const cleanType = (type) =>
    VEHICLE_TYPES.includes(type) ? { ok: true, value: type } : { ok: false };

const cleanOtherType = (type, otherType) => {
    if (type !== "OTHER") return { ok: true, value: null };
    return cleanText(otherType, 50);
};

const cleanYear = (year) => {
    const maxYear = new Date().getFullYear() + 1; // allow next year's models
    if (!Number.isInteger(year) || year < MIN_YEAR || year > maxYear) return { ok: false };
    return { ok: true, value: year };
};

const cleanRegistration = (value) => {
    if (typeof value !== "string") return { ok: false };
    const cleaned = value.replace(/\s+/g, "").toUpperCase();
    if (!REGISTRATION_PATTERN.test(cleaned)) return { ok: false };
    return { ok: true, value: cleaned };
};

const cleanSeats = (seats) => {
    if (seats === undefined || seats === null) return { ok: true, value: null };
    if (!Number.isInteger(seats) || seats < 1 || seats > 50) return { ok: false };
    return { ok: true, value: seats };
};

// Number.isInteger rejects 1500.5 and the string "1500" (typeof would accept 1500.5).
const cleanDailyRate = (rate) => {
    if (!Number.isInteger(rate) || rate <= 0 || rate > RATE_LIMITS.dailyRate) return { ok: false };
    return { ok: true, value: rate };
};

// undefined or null -> null (not offered); otherwise same rules as dailyRate with its own max.
const cleanOptionalRate = (field, rate) => {
    if (rate === undefined || rate === null) return { ok: true, value: null };
    if (!Number.isInteger(rate) || rate <= 0 || rate > RATE_LIMITS[field]) return { ok: false };
    return { ok: true, value: rate };
};

const rateError = (field) =>
    `${field} must be a positive whole number in paise (at most ${RATE_LIMITS[field]}), or null if not offered`;

export const createVehical = async (req, res) => {
    try {
        const {
            type, otherType, brand, model, year,
            registrationNumber, seats, city, dailyRate,
        } = req.body ?? {};
        const body = req.body ?? {};

        const cType = cleanType(type);
        if (!cType.ok) {
            return res.status(400).json({ msg: `type must be one of ${VEHICLE_TYPES.join(", ")}` });
        }

        const cOtherType = cleanOtherType(cType.value, otherType);
        if (!cOtherType.ok) {
            return res.status(400).json({ msg: "otherType (1-50 characters) is required when type is OTHER" });
        }

        const cBrand = cleanText(brand);
        if (!cBrand.ok) {
            return res.status(400).json({ msg: "brand is required (1-100 characters)" });
        }

        const cModel = cleanText(model);
        if (!cModel.ok) {
            return res.status(400).json({ msg: "model is required (1-100 characters)" });
        }

        const cYear = cleanYear(year);
        if (!cYear.ok) {
            return res.status(400).json({ msg: `year must be a whole number between ${MIN_YEAR} and ${new Date().getFullYear() + 1}` });
        }

        const cRegistration = cleanRegistration(registrationNumber);
        if (!cRegistration.ok) {
            return res.status(400).json({ msg: "registrationNumber must be 4-15 letters, digits or dashes" });
        }

        const cSeats = cleanSeats(seats);
        if (!cSeats.ok) {
            return res.status(400).json({ msg: "seats must be a whole number between 1 and 50" });
        }

        const cCity = cleanText(city);
        if (!cCity.ok) {
            return res.status(400).json({ msg: "city is required (1-100 characters)" });
        }

        const cRate = cleanDailyRate(dailyRate);
        if (!cRate.ok) {
            return res.status(400).json({ msg: "dailyRate must be a positive whole number in paise (e.g. 150000 = ₹1500)" });
        }

        const rates = {};
        for (const field of OPTIONAL_RATES) {
            const result = cleanOptionalRate(field, body[field]);
            if (!result.ok) {
                return res.status(400).json({ msg: rateError(field) });
            }
            rates[field] = result.value;
        }

        const vehicle = await prisma.vehicle.create({
            data: {
                type: cType.value,
                otherType: cOtherType.value,
                brand: cBrand.value,
                model: cModel.value,
                year: cYear.value,
                registrationNumber: cRegistration.value,
                seats: cSeats.value,
                city: cCity.value,
                dailyRate: cRate.value,
                ...rates,
                agencyId: req.agencyId, // from requireAgencyMember, never from the body
                createdBy: req.user,
            },
        });

        return res.status(201).json({ msg: "Vehicle created successfully", vehicle });
    } catch (error) {
        if (isUniqueViolation(error)) {
            return res.status(409).json({ msg: "A vehicle with this registration number already exists" });
        }
        console.error("Create vehicle failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};



export const getMyVehicles=async (req,res)=>{
    try{
        const agencyId=req.agencyId;
        if(!agencyId) return res.status(403).json({msg:"Not an Agency member"})

        const { status, sortBy = "createdAt", order = "desc" } = req.query;

        if (status !== undefined && !VEHICLE_STATUSES.includes(status)) {
            return res.status(400).json({ msg: `status must be one of ${VEHICLE_STATUSES.join(", ")}` });
        }
        if (!SORTABLE_FIELDS.includes(sortBy)) {
            return res.status(400).json({ msg: `sortBy must be one of ${SORTABLE_FIELDS.join(", ")}` });
        }
        if (!SORT_ORDERS.includes(order)) {
            return res.status(400).json({ msg: "order must be asc or desc" });
        }

        const vehicles=await prisma.vehicle.findMany({
            where: status ? { agencyId, status } : { agencyId },
            orderBy: { [sortBy]: order },
        })
        return res.status(200).json({msg:"Vehicles fetched successfully",vehicles})
    }catch(error){
        console.log("Get My vehicles Error :",error);
        return res.status(500).json({msg:"Internal Server Error"})
    }
}

export const getMyVehicle=async(req,res)=>{
    try{
        const {id} =req.params;
        if(!isValidUuid(id)) return res.status(400).json({msg:"please enter a valid vehicle id"})
        const agencyId=req.agencyId;
        if(!agencyId) return res.status(403).json({msg:"Not an Agency member"})
        const vehicle=await prisma.vehicle.findUnique({
               where:{ agencyId,id },
               include: { images: { orderBy: { position: "asc" } } }
        })
        if(!vehicle) return res.status(404).json({msg:"No vehicle found"})
        return res.status(200).json({msg:"vehicle Fetched successfully",vehicle});

    }catch(error){
        console.log("Get My vehicle Error :",error);
        return res.status(500).json({msg:"Internal Server Error"})
    }
}

export const updateVehicle = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUuid(id)) {
            return res.status(400).json({ msg: "please enter a valid vehicle id" });
        }
        const agencyId = req.agencyId;
        const body = req.body ?? {};
        const data = {};


        for (const field of ["brand", "model", "city"]) {
            if (body[field] !== undefined) {
                const result = cleanText(body[field]);
                if (!result.ok) {
                    return res.status(400).json({ msg: `${field} must be 1-100 characters` });
                }
                data[field] = result.value;
            }
        }

        if (body.year !== undefined) {
            const result = cleanYear(body.year);
            if (!result.ok) {
                return res.status(400).json({ msg: `year must be a whole number between ${MIN_YEAR} and ${new Date().getFullYear() + 1}` });
            }
            data.year = result.value;
        }

        if (body.registrationNumber !== undefined) {
            const result = cleanRegistration(body.registrationNumber);
            if (!result.ok) {
                return res.status(400).json({ msg: "registrationNumber must be 4-15 letters, digits or dashes" });
            }
            data.registrationNumber = result.value;
        }

        if (body.seats !== undefined) {
            const result = cleanSeats(body.seats); // null clears seats
            if (!result.ok) {
                return res.status(400).json({ msg: "seats must be a whole number between 1 and 50" });
            }
            data.seats = result.value;
        }

        if (body.dailyRate !== undefined) {
            const result = cleanDailyRate(body.dailyRate);
            if (!result.ok) {
                return res.status(400).json({ msg: "dailyRate must be a positive whole number in paise (e.g. 150000 = ₹1500)" });
            }
            data.dailyRate = result.value;
        }

        for (const field of OPTIONAL_RATES) {
            if (body[field] !== undefined) {
                const result = cleanOptionalRate(field, body[field]); // null stops offering it
                if (!result.ok) {
                    return res.status(400).json({ msg: rateError(field) });
                }
                data[field] = result.value;
            }
        }

        if (body.type !== undefined || body.otherType !== undefined) {
            const current = await prisma.vehicle.findUnique({
                where: { id, agencyId },
                select: { type: true, otherType: true },
            });
            if (!current) {
                return res.status(404).json({ msg: "No vehicle found" });
            }

            let finalType = current.type;
            if (body.type !== undefined) {
                const result = cleanType(body.type);
                if (!result.ok) {
                    return res.status(400).json({ msg: `type must be one of ${VEHICLE_TYPES.join(", ")}` });
                }
                finalType = result.value;
                data.type = finalType;
            }

            if (finalType === "OTHER") {
                const result = cleanOtherType("OTHER", body.otherType ?? current.otherType);
                if (!result.ok) {
                    return res.status(400).json({ msg: "otherType (1-50 characters) is required when type is OTHER" });
                }
                data.otherType = result.value;
            } else {
                if (body.otherType !== undefined && body.otherType !== null) {
                    return res.status(400).json({ msg: "otherType can only be set when type is OTHER" });
                }
                data.otherType = null; // e.g. OTHER → BIKE clears the old description
            }
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                msg: "Nothing to update (send type, otherType, brand, model, year, registrationNumber, seats, city, dailyRate, hourlyRate, weeklyRate or monthlyRate)",
            });
        }

        // Both ids in the filter: a vehicle of another agency matches nothing → 404.
        const { count } = await prisma.vehicle.updateMany({
            where: { id, agencyId },
            data,
        });
        if (count === 0) {
            return res.status(404).json({ msg: "No vehicle found" });
        }

        const vehicle = await prisma.vehicle.findUnique({
            where: { id },
            include: { images: { orderBy: { position: "asc" } } },
        });
        return res.status(200).json({ msg: "Vehicle updated successfully", vehicle });
    } catch (error) {
        if (isUniqueViolation(error)) {
            return res.status(409).json({ msg: "A vehicle with this registration number already exists" });
        }
        console.error("Update vehicle failed:", error);
        return res.status(500).json({ msg: "Internal Server Error" });
    }
};

export const updateVehicleStatus=async(req,res)=>{
    try{
        const {id}=req.params;
        const {status}=req.body ?? {};
        if(!VEHICLE_STATUSES.includes(status)) return res.status(400).json({msg:"Please enter valid status"})
        if(!isValidUuid(id)) return res.status(400).json({msg:"Please Select a valid vehicle"})
        const agencyId=req.agencyId;
        if(!agencyId) return res.status(403).json({msg:"Not an Agency member"})
        const vehicle=await prisma.vehicle.update({
            where:{id,agencyId},
            data:{status}
        })
        if(!vehicle) return res.status(404).json({msg:"No vehicle found"});
        return res.status(200).json({msg:"Vehicle status Updated successfully",vehicle})
    }catch(error){
        console.log("Update Vehicle Status Error :",error)
        if(isNotFound(error)) return res.status(404).json({msg:"No vehicle found"});
        return res.status(500).json({msg:"Internal Server Error"});
    }
    
}


export const getImageUploadSignature=async(req,res)=>{
    try{
        const {id}=req.params;
        const agencyId=req.agencyId;
        if(!isValidUuid(id)) return res.status(400).json({msg:"Please Select a valid vehicle"})
        if(!agencyId) return res.status(403).json({msg:"Not an Agency member"})
        const vehicle=await prisma.vehicle.findUnique({
            where:{id,agencyId},
            select:{id:true,_count:{select:{images:true}}}
        })
        if(!vehicle) return res.status(404).json({msg:"No vehicle found"});
        if(vehicle._count.images>=MAX_IMAGES) return res.status(409).json({msg:`A vehicle can have at most ${MAX_IMAGES} images`})
        return res.status(200).json({
            msg:"Upload signature created successfully",
            ...createUploadSignature(`vehicles/${id}`)
        })
    }catch(error){
        console.log("Upload Vehicle Image Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

export const addVehicleImage=async(req,res)=>{
    try{
        const {id}=req.params;
        const agencyId=req.agencyId;
        const {publicId}=req.body ?? {};
        if(!isValidUuid(id)) return res.status(400).json({msg:"Please Select a valid vehicle"})
        if(!agencyId) return res.status(403).json({msg:"Not an Agency member"})
        if(typeof publicId!=="string" || !publicId.startsWith(`vehicles/${id}/`)) return res.status(400).json({msg:"Invalid publicId for this vehicle"})
        const vehicle=await prisma.vehicle.findUnique({
            where:{id,agencyId},
            select:{id:true,_count:{select:{images:true}}}
        })
        if(!vehicle) return res.status(404).json({msg:"No vehicle found"});
        if(vehicle._count.images>=MAX_IMAGES) return res.status(409).json({msg:`A vehicle can have at most ${MAX_IMAGES} images`})
        const uploaded=await verifyUploadedImage(publicId,`vehicles/${id}`);
        if(!uploaded.ok) return res.status(uploaded.status).json({msg:uploaded.msg})
        const image=await prisma.vehicleImage.create({
            data:{
                vehicleId:id,
                url:uploaded.url,
                publicId,
                position:vehicle._count.images,
                createdBy:req.user
            }
        })
        return res.status(201).json({msg:"Image added successfully",image})
    }catch(error){
        if(isUniqueViolation(error)) return res.status(409).json({msg:"This image is already saved"})
        console.log("Add Vehicle Image Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

export const deleteVehicleImage=async(req,res)=>{
    try{
        const {id,imageId}=req.params;
        const agencyId=req.agencyId;
        if(!isValidUuid(id) || !isValidUuid(imageId)) return res.status(400).json({msg:"Invalid vehicle id or image id"})
        if(!agencyId) return res.status(403).json({msg:"Not an Agency member"})
        const image=await prisma.vehicleImage.findFirst({
            where:{id:imageId,vehicleId:id,vehicle:{agencyId}}
        })
        if(!image) return res.status(404).json({msg:"No image found"});
        const removed=await removeVehicleImage(image);
        if(!removed) return res.status(502).json({msg:"Could not delete image from Cloudinary, try again"})
        return res.status(200).json({msg:"Image deleted successfully"})
    }catch(error){
        console.log("Delete Vehicle Image Error :",error)
        if(isNotFound(error)) return res.status(404).json({msg:"No image found"});
        return res.status(500).json({msg:"Internal Server Error"});
    }
}
import { prisma } from "../db/prisma.js";
import { Prisma } from "../generated/prisma/client.ts";
import { isValidUuid } from "../utils/validators.js";

const VEHICLE_TYPES = ["CAR", "BIKE", "SCOOTY", "OTHER"];
const SORT_OPTIONS = ["distance", "price"];
const DEFAULT_RADIUS_KM = 25;
const MAX_RADIUS_KM = 100;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;

const PUBLIC_VEHICLE_FIELDS = {
    id: true, type: true, otherType: true, brand: true, model: true,
    year: true, seats: true, city: true,
    hourlyRate: true, dailyRate: true, weeklyRate: true, monthlyRate: true,
};

// ?duration picks which rate the price filters and price sort use.
// Column names can't be SQL parameters, so each one is a fixed fragment chosen from this whitelist.
const RATE_FIELDS = { hourly: "hourlyRate", daily: "dailyRate", weekly: "weeklyRate", monthly: "monthlyRate" };
const RATE_COLUMNS = {
    hourly: Prisma.sql`v."hourlyRate"`,
    daily: Prisma.sql`v."dailyRate"`,
    weekly: Prisma.sql`v."weeklyRate"`,
    monthly: Prisma.sql`v."monthlyRate"`,
};
const DURATIONS = Object.keys(RATE_FIELDS);

const toNumber = (value) => {
    if (value === undefined) return undefined;
    if (typeof value !== "string" || value.trim() === "") return NaN;
    return Number(value);
};

const toWholeNumber = (value, fallback, min, max) => {
    const number = toNumber(value);
    if (number === undefined) return fallback;
    return Number.isInteger(number) && number >= min && number <= max ? number : null;
};

const parseQuery = (query) => {
    const lat = toNumber(query.lat);
    const lng = toNumber(query.lng);
    if ((lat === undefined) !== (lng === undefined)) return { ok: false, msg: "Send lat and lng together" };
    if (lat !== undefined && (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180)) {
        return { ok: false, msg: "lat must be -90 to 90 and lng -180 to 180" };
    }

    const radiusKm = toNumber(query.radiusKm) ?? DEFAULT_RADIUS_KM;
    if (!Number.isFinite(radiusKm) || radiusKm <= 0 || radiusKm > MAX_RADIUS_KM) {
        return { ok: false, msg: `radiusKm must be more than 0 and at most ${MAX_RADIUS_KM}` };
    }

    const page = toWholeNumber(query.page, 1, 1, Number.MAX_SAFE_INTEGER);
    const limit = toWholeNumber(query.limit, DEFAULT_LIMIT, 1, MAX_LIMIT);
    if (!page) return { ok: false, msg: "page must be a whole number of at least 1" };
    if (!limit) return { ok: false, msg: `limit must be a whole number between 1 and ${MAX_LIMIT}` };

    if (query.type !== undefined && !VEHICLE_TYPES.includes(query.type)) {
        return { ok: false, msg: `type must be one of ${VEHICLE_TYPES.join(", ")}` };
    }
    const minRate = toWholeNumber(query.minRate, undefined, 0, Number.MAX_SAFE_INTEGER);
    const maxRate = toWholeNumber(query.maxRate, undefined, 0, Number.MAX_SAFE_INTEGER);
    const seats = toWholeNumber(query.seats, undefined, 1, 50);
    if (minRate === null || maxRate === null) return { ok: false, msg: "minRate and maxRate must be whole numbers in paise" };
    if (minRate !== undefined && maxRate !== undefined && minRate > maxRate) return { ok: false, msg: "minRate cannot be more than maxRate" };
    if (seats === null) return { ok: false, msg: "seats must be a whole number between 1 and 50" };

    const duration = query.duration ?? "daily";
    if (!DURATIONS.includes(duration)) return { ok: false, msg: `duration must be one of ${DURATIONS.join(", ")}` };

    const sortBy = query.sortBy ?? "distance";
    if (!SORT_OPTIONS.includes(sortBy)) return { ok: false, msg: `sortBy must be one of ${SORT_OPTIONS.join(", ")}` };

    let city;
    if (query.city !== undefined) {
        city = typeof query.city === "string" ? query.city.trim() : "";
        if (!city || city.length > 100) return { ok: false, msg: "city must be 1-100 characters" };
    }

    return {
        ok: true,
        value: {
            lat, lng, hasLocation: lat !== undefined,
            radiusKm, radiusMeters: radiusKm * 1000,
            page, limit, offset: (page - 1) * limit,
            type: query.type, minRate, maxRate, seats, sortBy, city,
            duration, rateField: RATE_FIELDS[duration], rateColumn: RATE_COLUMNS[duration],
        },
    };
};

const getCoverImages = async (vehicleIds) => {
    if (vehicleIds.length === 0) return new Map();
    const images = await prisma.vehicleImage.findMany({
        where: { vehicleId: { in: vehicleIds }, position: 0 },
        select: { vehicleId: true, url: true },
    });
    return new Map(images.map((image) => [image.vehicleId, image.url]));
};

const pageInfo = (page, limit, total) => ({ page, limit, total, totalPages: Math.ceil(total / limit) });

export const getNearbyAgencies=async(req,res)=>{
    try{
        const parsed=parseQuery(req.query);
        if(!parsed.ok) return res.status(400).json({msg:parsed.msg})
        const {lat,lng,hasLocation,radiusKm,radiusMeters,page,limit,offset}=parsed.value;
        if(!hasLocation) return res.status(400).json({msg:"lat and lng are required"})

        const me=Prisma.sql`ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography`;
        const visible=Prisma.sql`
            a.status = 'ACTIVE'
            AND a.location IS NOT NULL
            AND ST_DWithin(a.location, ${me}, ${radiusMeters})
            AND EXISTS (
                SELECT 1 FROM "Vehicle" v
                WHERE v."agencyId" = a.id AND v.status = 'ACTIVE' AND v."blockedAt" IS NULL
            )`;

        const [agencies,countRows]=await Promise.all([
            prisma.$queryRaw`
                SELECT a.id, a.name, a.address, a."imageUrl", a.latitude, a.longitude,
                    ROUND((ST_Distance(a.location, ${me}) / 1000)::numeric, 1)::float AS "distanceKm",
                    (SELECT COUNT(*) FROM "Vehicle" v
                        WHERE v."agencyId" = a.id AND v.status = 'ACTIVE' AND v."blockedAt" IS NULL)::int AS "availableVehicles"
                FROM "Agency" a
                WHERE ${visible}
                ORDER BY a.location <-> ${me}
                LIMIT ${limit} OFFSET ${offset}`,
            prisma.$queryRaw`SELECT COUNT(*)::int AS total FROM "Agency" a WHERE ${visible}`
        ])
        return res.status(200).json({
            msg:"Nearby agencies fetched successfully",
            agencies,
            radiusKm,
            ...pageInfo(page,limit,countRows[0].total)
        })
    }catch(error){
        console.log("Catalog Nearby Agencies Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

export const getCatalogVehicles=async(req,res)=>{
    try{
        const parsed=parseQuery(req.query);
        if(!parsed.ok) return res.status(400).json({msg:parsed.msg})
        const q=parsed.value;
        if(!q.hasLocation && !q.city) return res.status(400).json({msg:"Send your location (lat and lng) or a city"})

        if(q.hasLocation){
            const me=Prisma.sql`ST_SetSRID(ST_MakePoint(${q.lng}, ${q.lat}), 4326)::geography`;
            const rate=q.rateColumn;
            const filters=[Prisma.sql`AND ${rate} IS NOT NULL`];
            if(q.type) filters.push(Prisma.sql`AND v.type = ${q.type}::"VehicleType"`);
            if(q.minRate!==undefined) filters.push(Prisma.sql`AND ${rate} >= ${q.minRate}`);
            if(q.maxRate!==undefined) filters.push(Prisma.sql`AND ${rate} <= ${q.maxRate}`);
            if(q.seats!==undefined) filters.push(Prisma.sql`AND v.seats >= ${q.seats}`);
            const where=Prisma.sql`
                v.status = 'ACTIVE' AND v."blockedAt" IS NULL
                AND a.status = 'ACTIVE' AND a.location IS NOT NULL
                AND ST_DWithin(a.location, ${me}, ${q.radiusMeters})
                ${Prisma.join(filters, " ")}`;
            const orderBy=q.sortBy==="price"
                ? Prisma.sql`${rate} ASC, a.location <-> ${me}`
                : Prisma.sql`a.location <-> ${me}, ${rate} ASC`;

            const [rows,countRows]=await Promise.all([
                prisma.$queryRaw`
                    SELECT v.id, v.type::text AS type, v."otherType", v.brand, v.model, v.year, v.seats, v.city,
                        v."hourlyRate", v."dailyRate", v."weeklyRate", v."monthlyRate",
                        a.id AS "agencyId", a.name AS "agencyName", a.address AS "agencyAddress", a."imageUrl" AS "agencyImage",
                        ROUND((ST_Distance(a.location, ${me}) / 1000)::numeric, 1)::float AS "distanceKm"
                    FROM "Vehicle" v
                    JOIN "Agency" a ON a.id = v."agencyId"
                    WHERE ${where}
                    ORDER BY ${orderBy}
                    LIMIT ${q.limit} OFFSET ${q.offset}`,
                prisma.$queryRaw`
                    SELECT COUNT(*)::int AS total
                    FROM "Vehicle" v JOIN "Agency" a ON a.id = v."agencyId"
                    WHERE ${where}`
            ])
            const covers=await getCoverImages(rows.map((row)=>row.id));
            const vehicles=rows.map(({agencyId,agencyName,agencyAddress,agencyImage,...vehicle})=>({
                ...vehicle,
                agency:{id:agencyId,name:agencyName,address:agencyAddress,imageUrl:agencyImage},
                coverImage:covers.get(vehicle.id) ?? null
            }))
            return res.status(200).json({
                msg:"Vehicles fetched successfully",
                vehicles,
                duration:q.duration,
                radiusKm:q.radiusKm,
                ...pageInfo(q.page,q.limit,countRows[0].total)
            })
        }

        const where={
            status:"ACTIVE",
            blockedAt:null,
            agency:{status:"ACTIVE"},
            city:{equals:q.city,mode:"insensitive"}
        }
        if(q.type) where.type=q.type;
        if(q.rateField!=="dailyRate") where.NOT={[q.rateField]:null};
        if(q.minRate!==undefined || q.maxRate!==undefined){
            where[q.rateField]={};
            if(q.minRate!==undefined) where[q.rateField].gte=q.minRate;
            if(q.maxRate!==undefined) where[q.rateField].lte=q.maxRate;
        }
        if(q.seats!==undefined) where.seats={gte:q.seats};

        const [rows,total]=await prisma.$transaction([
            prisma.vehicle.findMany({
                where,
                orderBy:q.sortBy==="price" ? {[q.rateField]:"asc"} : {createdAt:"desc"},
                skip:q.offset,
                take:q.limit,
                select:{
                    ...PUBLIC_VEHICLE_FIELDS,
                    agency:{select:{id:true,name:true,address:true,imageUrl:true}},
                    images:{where:{position:0},take:1,select:{url:true}}
                }
            }),
            prisma.vehicle.count({where})
        ])
        const vehicles=rows.map(({images,...vehicle})=>({
            ...vehicle,
            distanceKm:null,
            coverImage:images[0]?.url ?? null
        }))
        return res.status(200).json({
            msg:"Vehicles fetched successfully",
            vehicles,
            duration:q.duration,
            ...pageInfo(q.page,q.limit,total)
        })
    }catch(error){
        console.log("Catalog Vehicles Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

export const getCatalogVehicle=async(req,res)=>{
    try{
        const {id}=req.params;
        if(!isValidUuid(id)) return res.status(400).json({msg:"Please Select a valid vehicle"})
        const vehicle=await prisma.vehicle.findFirst({
            where:{id,status:"ACTIVE",blockedAt:null,agency:{status:"ACTIVE"}},
            select:{
                ...PUBLIC_VEHICLE_FIELDS,
                registrationNumber:true,
                agency:{select:{id:true,name:true,address:true,imageUrl:true,latitude:true,longitude:true}},
                images:{orderBy:{position:"asc"},select:{id:true,url:true,position:true}}
            }
        })
        if(!vehicle) return res.status(404).json({msg:"No vehicle found"});
        return res.status(200).json({msg:"Vehicle fetched successfully",vehicle})
    }catch(error){
        console.log("Catalog Vehicle Error :",error)
        return res.status(500).json({msg:"Internal Server Error"});
    }
}

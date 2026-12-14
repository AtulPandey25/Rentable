const AGENCY_TIMEOUT_MS=3000;

export class AgencyUnavailableError extends Error{
    constructor(message="Agency service unavailable"){
        super(message);
        this.name="AgencyUnavailableError";
    }
}


const callAgency=async (path,token)=>{
    const headers={};
    if(token) headers.Cookie=`token=${token}`

    let response;
    try{
        response =await fetch(`${process.env.AGENCY_SERVICE_URL}${path}`,{headers,
            signal:AbortSignal.timeout(AGENCY_TIMEOUT_MS)
        });

    }catch(error){
        throw new AgencyUnavailableError(`Agency request failed: ${error.name}`)
    }
    if(response.status>=500) throw new AgencyUnavailableError(`Agency answered ${response.status}`);
    let body=null;
    try{
        body=await response.json();
    }catch{
        body=null;
    }
    return {status:response.status,body};
}

export const getRentableVehicle=async(vehicleId)=>{
    const {status,body}=await callAgency(`/catalog/vehicles/${encodeURIComponent(vehicleId)}`);
    if(status===200 && body?.vehicle) return body.vehicle;
    if(status===404 || status===400) return null;
    throw new AgencyUnavailableError(`Unexpected vehicle response ${status}`);
}

export const getAgentAgency=async(token)=>{
    const {status,body}=await callAgency("/agencies/me",token);
    if(status===200 && body?.agency) return body.agency;
    if(status===404) return null;
    throw new AgencyUnavailableError(`Unexpected agency response ${status}`);
}
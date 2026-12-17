const BOOKING_TIMEOUT_MS=3000;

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
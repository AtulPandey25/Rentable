const HOUR_MS=60*60*1000;
const IST_OFFSET_MS=5.5*HOUR_MS;
const MIN_LEAD_HOURS=1;
const MAX_DAYS_AHEAD=15;
const MIN_HOURS=1;
const MAX_HOURS=90*24;

const toDate=(value)=>{
    if(typeof value!=="string" || value.trim()==="") return null;
    const date=new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

const isWholeIstHour=(date)=>(date.getTime()+IST_OFFSET_MS)%HOUR_MS===0;

export const parseBookingWindow=(startAt,endAt,now=new Date())=>{
    const start=toDate(startAt);
    const end=toDate(endAt);
    if(!start || !end) return {ok:false,msg:"startAt and endAt must be valid dates (e.g. 2026-12-17T09:00:00+05:30)"};

    if(!isWholeIstHour(start) || !isWholeIstHour(end)) return {ok:false,msg:"Bookings must start and end on a whole hour (e.g. 9:00, 10:00)"};
    if(end<=start) return {ok:false,msg:"endAt must be after startAt"};

    if(start.getTime()<now.getTime()+MIN_LEAD_HOURS*HOUR_MS) return {ok:false,msg:`Booking must start at least ${MIN_LEAD_HOURS} hour from now`};
    if(start.getTime()>now.getTime()+MAX_DAYS_AHEAD*24*HOUR_MS) return {ok:false,msg:`Booking can start at most ${MAX_DAYS_AHEAD} days from now`};

    const hours=(end.getTime()-start.getTime())/HOUR_MS;
    if(hours<MIN_HOURS || hours>MAX_HOURS) return {ok:false,msg:`Booking must be between ${MIN_HOURS} hour and ${MAX_HOURS/24} days long`};

    return {ok:true,value:{start,end,hours}};
}

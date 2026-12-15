export const DELIVERY_FEE=20000;

const UNITS=[
    {name:"hours",field:"hourlyRate",hours:1},
    {name:"days",field:"dailyRate",hours:24},
    {name:"weeks",field:"weeklyRate",hours:168},
    {name:"months",field:"monthlyRate",hours:720},
];

const isRate=(rate)=>Number.isInteger(rate) && rate>0;

const priceFor=(hours,offered,level)=>{
    const unit=offered[level];

    if(level===0){
        const count=Math.ceil(hours/unit.hours);
        return {amount:count*unit.rate,counts:{[unit.name]:count}};
    }

    const count=Math.floor(hours/unit.hours);
    const rest=hours-count*unit.hours;
    const result={amount:count*unit.rate,counts:{[unit.name]:count}};
    if(rest===0) return result;

    const smaller=priceFor(rest,offered,level-1);
    if(smaller.amount<unit.rate){
        result.amount+=smaller.amount;
        for(const [name,n] of Object.entries(smaller.counts)) result.counts[name]=(result.counts[name] ?? 0)+n;
    }else{
        result.amount+=unit.rate;
        result.counts[unit.name]+=1;
    }
    return result;
}

export const calculatePrice=(vehicle,hours,fulfilment)=>{
    if(!Number.isInteger(hours) || hours<1) throw new TypeError("hours must be a positive whole number");
    if(!isRate(vehicle?.dailyRate)) throw new TypeError("vehicle.dailyRate is missing");
    if(fulfilment!=="PICKUP" && fulfilment!=="DELIVERY") throw new TypeError("fulfilment must be PICKUP or DELIVERY");

    const offered=UNITS
        .filter((unit)=>isRate(vehicle[unit.field]))
        .map((unit)=>({...unit,rate:vehicle[unit.field]}));

    const {amount,counts}=priceFor(hours,offered,offered.length-1);
    const deliveryFee=fulfilment==="DELIVERY" ? DELIVERY_FEE : 0;

    return {
        billedHours:hours,
        priceBreakdown:{
            months:counts.months ?? 0,
            weeks:counts.weeks ?? 0,
            days:counts.days ?? 0,
            hours:counts.hours ?? 0,
            rates:{
                hourly:isRate(vehicle.hourlyRate) ? vehicle.hourlyRate : null,
                daily:vehicle.dailyRate,
                weekly:isRate(vehicle.weeklyRate) ? vehicle.weeklyRate : null,
                monthly:isRate(vehicle.monthlyRate) ? vehicle.monthlyRate : null,
            },
        },
        subtotal:amount,
        deliveryFee,
        totalAmount:amount+deliveryFee,
    };
}

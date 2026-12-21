const getItemStatus = (expiresOn) => {
    
    //check if expiry date available
    if(!expiresOn){
        return "no-expiry";
    }


const calcDayDifference = () =>{
    const expiryDate = new Date(expiresOn) //expiry date
    const today = new Date() //today's date
    if (Number.isNaN(expiryDate.getTime())) {
    return null;
}
    today.setUTCHours(0, 0, 0, 0); //set the time to midnight
    expiryDate.setUTCHours(0, 0, 0, 0);

    const difference = expiryDate - today
    const dayDifference = difference / (1000*60*60*24)    //milliseconds in a day
    return dayDifference
}
const day = calcDayDifference()

if(day == null){
    return "invalid expiry date"
}
//expiry status based on the days differenc

if(day < 0){
    return "expired"
}
else if(day <= 3){
    return "expiring-soon"
}
else{
    return "fresh"
}


} 
module.exports  = {getItemStatus}
export const ArrivalTime = (departureTime, travelHours) => {
    const traveltime = travelHours / 3600
    const [hours, minutes] = departureTime.split(":").map(Number);
    let totalMinutes = hours * 60 + minutes;
    totalMinutes += traveltime * 60;
    totalMinutes %= 24 * 60;
    const arrivalHours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
    const arrivalMinutes = String(totalMinutes % 60).padStart(2, "0");
    return `${arrivalHours}:${arrivalMinutes}`;
}
export const TimeCalculation = (str) => {
    const [h, m] = str.split(".");
    return [h && `${h} h`, "  ", Number(m) ? `${m} m` : null].filter(Boolean);
};
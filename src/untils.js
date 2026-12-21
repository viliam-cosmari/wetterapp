export function convertTo24Hour(time) {
  const [timePart, modifier] = time.split(" ");
  let [hours, minutes] = timePart.split(":");

  if (hours === "12") {
    hours = "00";
  }

  if (modifier === "PM") {
    hours = Number(hours) + 12;
  }

  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

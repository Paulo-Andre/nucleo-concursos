const formatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
});

/** Dia civil de Brasília, independente do fuso do servidor ou navegador. */
export function brazilStudyDayKey(date = new Date()) {
  const parts = formatter.formatToParts(date);
  const value = (field: string) => parts.find(part => part.type === field)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}

export function brazilPreviousDay(date = new Date()) {
  return new Date(date.getTime() - 24 * 60 * 60 * 1000);
}

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  timeZone:"America/Sao_Paulo",day:"2-digit",month:"2-digit",year:"numeric",
});
const timeFormat = new Intl.DateTimeFormat("pt-BR", {
  timeZone:"America/Sao_Paulo",hour:"2-digit",minute:"2-digit",hourCycle:"h23",
});
export function formatBrazilDate(value:Date|string|number,withTime=false){
  if(typeof value==="string"&&/^\d{4}-\d\d-\d\d$/.test(value)){
    const date=new Date(value);
    return Number.isFinite(+date)&&date.toISOString().startsWith(value)?value.split("-").reverse().join("/"):"—";
  }
  const date=new Date(value);
  if(!Number.isFinite(+date))return "—";
  return dateFormat.format(date)+(withTime?", "+timeFormat.format(date):"");
}

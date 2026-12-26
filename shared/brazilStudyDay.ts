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

export function brazilDateInput(value?:Date|string|null) {
  if (!value) return "";
  if (typeof value==="string" && /^\d{4}-\d\d-\d\d$/.test(value)) return formatBrazilDate(value)==="—"?"":value;
  const date=new Date(value);
  return Number.isFinite(+date)?brazilStudyDayKey(date):"";
}

export function brazilDateTimeInput(value:Date) {
  return brazilStudyDayKey(value)+"T"+timeFormat.format(value);
}

export function parseBrazilDateTime(value:string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value)) return new Date(NaN);
  const wall=Date.parse(value+":00Z");
  if (!Number.isFinite(wall)) return new Date(NaN);
  // Calcular o deslocamento do fuso na data solicitada, sem depender do fuso do dispositivo.
  const guess=new Date(wall+3*3600000);
  const delta=wall-Date.parse(brazilDateTimeInput(guess)+":00Z");
  const result=new Date(+guess+delta);
  return brazilDateTimeInput(result)===value ? result : new Date(NaN);
}

export function couponBoundary(day:string,end:boolean,original?:Date|string|null) {
  if (!day) return null;
  if (original && brazilDateInput(original)===day) return new Date(original);
  const time=parseBrazilDateTime(day+(end?"T23:59":"T00:00"));
  if (!Number.isFinite(+time)) throw new Error("Data de validade inválida.");
  return new Date(+time+(end?59000:0));
}

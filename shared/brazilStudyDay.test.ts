import { describe, expect, it } from "vitest";
import { brazilStudyDayKey, brazilDateInput, couponBoundary, formatBrazilDate, brazilDateTimeInput, parseBrazilDateTime } from "./brazilStudyDay";

describe("datas de estudo no Brasil", () => {
  it("não considera o novo dia UTC como novo dia brasileiro", () => {
    expect(brazilStudyDayKey(new Date("2026-10-20T00:30:00.000Z"))).toBe("2026-10-19");
    expect(brazilStudyDayKey(new Date("2026-10-20T03:30:00.000Z"))).toBe("2026-10-20");
  });
});

it("a validade do cupom respeita todo o dia de Brasília e preserva datas cadastradas",()=>{
 expect(couponBoundary("2026-12-31",false)?.toISOString()).toBe("2026-12-31T03:00:00.000Z");
 const end=couponBoundary("2026-12-31",true);
 expect(end?.toISOString()).toBe("2027-01-01T02:59:59.000Z");
 expect(brazilDateInput(end)).toBe("2026-12-31");
 expect(formatBrazilDate(end!)).toBe("31/12/2026");
 expect(couponBoundary("2026-12-31",false,"2026-12-31T15:00:00Z")?.toISOString()).toBe("2026-12-31T15:00:00.000Z");
 expect(couponBoundary("",true)).toBeNull();
});

it("interpreta a matrícula no horário de Brasília mesmo quando o dispositivo usa outro fuso",()=>{
 const instant=parseBrazilDateTime("2026-12-31T23:45");
 expect(instant.toISOString()).toBe("2027-01-01T02:45:00.000Z");
 expect(brazilDateTimeInput(instant)).toBe("2026-12-31T23:45");
 expect(Number.isNaN(+parseBrazilDateTime("2026-02-30T12:00"))).toBe(true);
});

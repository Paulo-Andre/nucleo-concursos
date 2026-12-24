import {expect,it} from "vitest";
import {formatBrazilDate} from "@shared/brazilStudyDay";
it("mantém datas civis e converte instantes para São Paulo",()=>{
 expect(formatBrazilDate("2026-12-24")).toBe("24/12/2026");
 expect(formatBrazilDate("2026-12-24T01:05:00Z",true)).toBe("23/12/2026, 22:05");
 expect(formatBrazilDate("2026-12-24T03:05:00Z",true)).toBe("24/12/2026, 00:05");
 expect(formatBrazilDate("inválido")).toBe("—");
});

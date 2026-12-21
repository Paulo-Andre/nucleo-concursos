import { describe, expect, it } from "vitest";
import { focusRemainingSeconds, focusTimeLabel } from "./focusTimer";

describe("cronômetro de concentração", () => {
  it("mantém a contagem legível e sem valores negativos", () => {
    expect(focusTimeLabel(1510)).toBe("25:10");
    expect(focusTimeLabel(-100)).toBe("00:00");
    expect(focusRemainingSeconds(151000, 150200)).toBe(1);
    expect(focusRemainingSeconds(150000, 150200)).toBe(0);
  });
});

import {focusSummary,readFocus} from "./focusTimer";
it("retoma o foco com pausas e atribui sessões completas ao dia de Brasília sem duplicação",()=>{
  const now=Date.parse("2026-12-22T02:59:00Z");
  const raw=JSON.stringify({minutes:15,remaining:577,deadline:now+5000,history:[]});
  expect(readFocus(raw,now).remaining).toBe(5);
  const done=readFocus(raw,now+120000);
  expect(done.remaining).toBe(0);
  const again=readFocus(JSON.stringify(done),now+240000);
  expect(again.history).toHaveLength(1);
  expect(focusSummary(again,"2026-12-21")).toBe(15);
  expect(focusSummary(again,"2026-12-22")).toBe(0);
  expect(readFocus(JSON.stringify({...done,remaining:300,deadline:null}),now).remaining).toBe(300);
  expect(readFocus("?",now).remaining).toBe(1500);
});

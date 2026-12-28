import { describe, expect, it } from "vitest";
import { effectiveCoursePrice, validateIndividualCoursePrice } from "./courseCommerce";

describe("individual course commerce", () => {
  it("uses a valid promotion while preserving the manually configured base price", () => {
    expect(effectiveCoursePrice({ priceCents: 12_500, promotionalPriceCents: 8_900, accessDurationDays: 30 })).toBe(8_900);
    expect(effectiveCoursePrice({ priceCents: 12_500, promotionalPriceCents: 12_500, accessDurationDays: null })).toBe(12_500);
  });

  it("accepts free and lifetime courses", () => {
    expect(validateIndividualCoursePrice({ priceCents: 0, promotionalPriceCents: null, accessDurationDays: null })).toBeNull();
  });

  it("rejects invalid prices, promotions, and durations", () => {
    expect(validateIndividualCoursePrice({ priceCents: -1, promotionalPriceCents: null, accessDurationDays: null })).toMatch(/Preço inválido/);
    expect(validateIndividualCoursePrice({ priceCents: 1000, promotionalPriceCents: 1000, accessDurationDays: null })).toMatch(/promocional/);
    expect(validateIndividualCoursePrice({ priceCents: 1000, promotionalPriceCents: 500, accessDurationDays: 0 })).toMatch(/validade/);
  });
});

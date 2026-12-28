export type IndividualCoursePrice = {
  priceCents: number;
  promotionalPriceCents: number | null;
  accessDurationDays: number | null;
};

export function effectiveCoursePrice(course: IndividualCoursePrice): number {
  if (course.promotionalPriceCents !== null && course.promotionalPriceCents < course.priceCents) {
    return course.promotionalPriceCents;
  }
  return course.priceCents;
}

export function validateIndividualCoursePrice(course: IndividualCoursePrice): string | null {
  if (!Number.isInteger(course.priceCents) || course.priceCents < 0 || course.priceCents > 100_000_000) return "Preço inválido.";
  if (course.promotionalPriceCents !== null && (!Number.isInteger(course.promotionalPriceCents) || course.promotionalPriceCents < 0 || course.promotionalPriceCents >= course.priceCents)) return "O preço promocional deve ser menor que o preço normal.";
  if (course.accessDurationDays !== null && (!Number.isInteger(course.accessDurationDays) || course.accessDurationDays < 1 || course.accessDurationDays > 36500)) return "Informe uma validade entre 1 e 36.500 dias ou vitalícia.";
  return null;
}

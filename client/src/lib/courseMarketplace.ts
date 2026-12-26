import {normalizeStudySearch} from "./studyLibraryFilters";
import type { PublicStorefrontPlan } from "./publicStorefront";

export type CourseMarketplaceFilters = { search: string; state: string; area: string; kind: "all" | "concurso" | "tutorial" };

export function filterMarketplacePlans(plans: PublicStorefrontPlan[], filters: CourseMarketplaceFilters) {
  const terms = normalizeStudySearch(filters.search).split(/\s+/).filter(Boolean);
  return plans.filter(plan => {
    const label = normalizeStudySearch([plan.title,plan.description].join(" "));
    const courses = plan.courses ?? [];
    if (!courses.length) return !filters.state && !filters.area && filters.kind==="all" && terms.every(t=>label.includes(t));
    return courses.some(course=>{
      if (filters.state && (course.stateCode || "Nacional")!==filters.state) return false;
      if (filters.area && course.courseArea!==filters.area) return false;
      if (filters.kind!=="all" && course.courseType!==filters.kind) return false;
      if (!terms.length) return true;
      const text=normalizeStudySearch([course.title,course.track,course.courseArea,course.stateCode || "Nacional",course.description].join(" "));
      return terms.every(t=>label.includes(t)||text.includes(t));
    });
  });
}

export function marketplaceFilterOptions(plans: PublicStorefrontPlan[]) {
  const courses = plans.flatMap(plan => plan.courses ?? []);
  return {
    states: Array.from(new Set(courses.map(course => course.stateCode || "Nacional"))).sort() as string[],
    areas: Array.from(new Set(courses.map(course => course.courseArea).filter(Boolean))).sort() as string[],
  };
}

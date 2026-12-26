import {safeIcon} from "@shared/brand";
import {lazy,Suspense,useEffect,useState} from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import AccessGate from "@/pages/AccessGate";
import { trpc } from "@/lib/trpc";
import { PublicStorefront } from "@/components/PublicStorefront";
import { CourseMarketplace } from "@/components/CourseMarketplace";
import { isStorefrontPreviewMode } from "@/lib/storefrontPreview";

const StudyWorkspace=lazy(()=>import("./Home"));

export default function Home() {
  const identity=trpc.platform.settings.useQuery(undefined,{staleTime:60000,refetchOnWindowFocus:false});
  useEffect(()=>{
    const brand=identity.data;
    if(!brand)return;
    document.title=brand.brandName || "Núcleo Concursos";
    const icon=document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const source=brand.faviconUrl||brand.logoUrl||"";
    if(icon){
      icon.removeAttribute("type");
      icon.href=safeIcon(source)||/^\/manus-storage\/[a-zA-Z0-9._/-]+$/.test(source)?source:"/favicon.svg";
    }
  },[identity.data]);
  // The useAuth hook reads the local session created by the cadastro/login screen.
  const { user, loading, isAuthenticated, logout } = useAuth();
  const storefrontPreview = isStorefrontPreviewMode(window.location.search);
  const courseMarketplacePath = window.location.pathname === "/cursos";
  const [accessMode, setAccessMode] = useState<"login" | "register" | "reset" | null>(() => new URLSearchParams(window.location.search).get("reset") ? "reset" : null);
  const [pendingPlanId, setPendingPlanId] = useState<string | null>(() => window.sessionStorage.getItem("nucleo-purchase-plan") ?? new URLSearchParams(window.location.search).get("purchase"));

  const startPlanAcquisition = (planId: string) => {
    window.sessionStorage.setItem("nucleo-purchase-plan", planId);
    setPendingPlanId(planId);
    setAccessMode("register");
  };

  const leavePurchaseFlow = () => {
    window.sessionStorage.removeItem("nucleo-purchase-plan");
    setPendingPlanId(null);
    setAccessMode(null);
    window.history.replaceState({}, "", "/");
  };

  const goToStorefrontHome = () => {
    leavePurchaseFlow();
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 0);
  };

  const goToStorefrontPackages = () => {
    leavePurchaseFlow();
    window.setTimeout(() => document.getElementById("pacotes")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  if (loading) return <div className="grid min-h-screen place-items-center bg-[#152d38] text-sm font-bold text-[#e8e4d9]">Carregando credencial...</div>;
  if (storefrontPreview) return <PublicStorefront previewMode onLogin={() => undefined} onChoosePlan={() => undefined} />;
  if (courseMarketplacePath && !isAuthenticated && !accessMode) {
    return <CourseMarketplace brandName={identity.data?.brandName} onChoosePlan={startPlanAcquisition} onBack={() => window.location.assign("/")} />;
  }
  if (!isAuthenticated) {
    if (accessMode) return <AccessGate identity={identity.data} initialMode={accessMode} selectedPlanPending={Boolean(pendingPlanId)} onGoHome={goToStorefrontHome} onViewPackages={goToStorefrontPackages} onBackToStorefront={goToStorefrontHome} onAuthenticated={(hadActiveSession) => { if (hadActiveSession) window.sessionStorage.setItem("nucleo-session-replaced-notice", "1"); window.location.reload(); }} />;
    return <PublicStorefront onLogin={() => setAccessMode("login")} onChoosePlan={startPlanAcquisition} />;
  }

  return <Suspense fallback={<main role="status" className="grid min-h-screen place-items-center">Abrindo sua área de estudos…</main>}>
    <StudyWorkspace user={user!} logout={logout} initialView={courseMarketplacePath ? "Cursos" : "Painel"} initialCommercePlanId={pendingPlanId} onCommercePlanConsumed={() => { window.sessionStorage.removeItem("nucleo-purchase-plan"); setPendingPlanId(null); }} />
  </Suspense>;
}

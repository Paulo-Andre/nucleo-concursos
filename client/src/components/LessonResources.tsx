import {lessonLabel} from "@/lib/publishedStudyContents";
import { PdfReader } from "./PdfReader";
import React from "react";
import { Download, ExternalLink, FileText, PlayCircle } from "lucide-react";
import { LessonVideoPlayer } from "./LessonVideoPlayer";

export type LessonResourceData = {
  title: string;
  videoUrl?: string | null;
  videoLabel?: string | null;
  videoChannel?: string | null;
  videoNote?: string | null;
  videoOrigin?: "discipline" | "editorial";
  materialUrl?: string | null;
  materialLabel?: string | null;
};

/** Apenas HTTP(S) ou arquivos internos da biblioteca podem virar links clicáveis. */
export function safeLessonResourceUrl(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null;
  const value = raw.trim();
  if (/^\/manus-storage\/[a-zA-Z0-9._/-]+$/.test(value) && !value.includes("..") && !value.includes("//")) return value;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? value : null;
  } catch {
    return null;
  }
}

export function isPdfLessonResource(url: string): boolean {
  try {
    return /\.pdf$/i.test(new URL(url, "https://example.invalid").pathname);
  } catch {
    return false;
  }
}

export function LessonResources({ content }: { content: LessonResourceData }) {
  const [reading, setReading] = React.useState(false);
  React.useEffect(() => { setReading(false); }, [content.materialUrl]);
  const video = safeLessonResourceUrl(content.videoUrl);
  const material = safeLessonResourceUrl(content.materialUrl);
  const pdf = material ? isPdfLessonResource(material) : false;
  const pdfName = (content.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 70) || "material-aula") + ".pdf";

  if(!material&&!video)return null;
  return <section className="nc-resources" aria-label="Materiais disponíveis">
    {video && <a className="ghost-button" href="#reprodutor-da-aula"><PlayCircle aria-hidden="true" size={17}/>Reproduzir vídeo</a>}
    {material && <>
      <a className="ghost-button" href={material} target="_blank" rel="noopener noreferrer"><ExternalLink size={17}/>{pdf ? "Visualizar PDF" : (content.materialLabel||"Abrir documento")}</a>
      {pdf && material.startsWith("/manus-storage/content-pdfs/") && <button type="button" aria-expanded={reading} className="ghost-button" onClick={()=>setReading(!reading)}><FileText size={17}/>{reading?"Fechar leitor":"Ler nesta página"}</button>}
      {pdf && <a href={material} download={pdfName} className="action-button"><Download size={17}/>Baixar PDF</a>}
      {pdf && content.materialLabel && <p className="basis-full text-sm text-muted-foreground">{content.materialLabel}</p>}
    </>}
    {reading && pdf && material?.startsWith("/manus-storage/content-pdfs/") &&
      <PdfReader key={material} material={material} title={lessonLabel(content.title)}/>}
    {video && <div id="reprodutor-da-aula" className="mt-4 scroll-mt-5"><LessonVideoPlayer url={video} title={content.videoLabel || content.title} channel={content.videoChannel || undefined} note={content.videoNote || undefined}/></div>}
  </section>;
}

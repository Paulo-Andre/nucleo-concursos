import { ReadingIdentity,ReadingScope } from "./ReadingScope";
import {useReaderSync} from "@/lib/useReaderSync";
import { readingKey } from "@/lib/reading";
import React from "react";
import { ExternalLink, PlayCircle } from "lucide-react";
import { resolveLessonVideoSource } from "@/lib/videoPlayer";

type Props = {
  url: string;
  title: string;
  channel?: string;
  note?: string;
};

export function LessonVideoPlayer({ url, title, channel, note }: Props) {
  const source = resolveLessonVideoSource(url);
  const video = React.useRef<HTMLVideoElement>(null);
  const [rate, setRate] = React.useState(1);
  const scope = React.useContext(ReadingScope);
  const identity=React.useContext(ReadingIdentity);
  const key = scope && readingKey(scope + ":video",url);
  const resource="video-"+readingKey("video",url).split(":").pop();
  const [savedSeconds,setSavedSeconds]=React.useState(0);
  const sync=useReaderSync(key,resource,value=>{
    const seconds=Number(JSON.parse(value));
    if(Number.isSafeInteger(seconds)&&seconds>=0&&seconds<=86400)setSavedSeconds(seconds);
  });
  const last = React.useRef(0);

  React.useEffect(()=>{
    const player=video.current;
    if(savedSeconds>0&&player&&player.readyState>=1&&savedSeconds<player.duration-3)player.currentTime=savedSeconds;
  },[savedSeconds]);
  React.useEffect(()=>{try{if(key&&identity){const legacy=sessionStorage.getItem(key);if(legacy&&!localStorage.getItem(key)){const seconds=Number(legacy);if(Number.isSafeInteger(seconds)&&seconds>=0&&seconds<=86400)localStorage.setItem(key,JSON.stringify(seconds));}}}catch{/* A reprodução continua mesmo sem armazenamento. */}},[key,identity]);

  return (
    <section className="overflow-hidden rounded-2xl border border-[#c8d9e4] bg-[#f4f9fd]">
      <div className="flex items-start gap-3 p-5 pb-4">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#dcecf6] text-[#0e5a70]"><PlayCircle className="h-5 w-5" /></span>
        <div className="min-w-0">
          <p className="eyebrow text-[#245c70]">VÍDEO COMPLEMENTAR · OPCIONAL</p>
          <h3 className="font-display mt-1 text-base font-bold text-[#173d4a]">{title}</h3>
          {channel && <p className="mt-1 text-xs font-bold text-[#416a7c]">{channel}</p>}
          {note && <p className="mt-2 text-sm leading-6 text-[#426373]">{note}</p>}
        </div>
      </div>

      <div className="border-y border-[#c8d9e4] bg-[#173d4a] p-2 sm:p-3">
        {source.kind === "youtube" ? (
          <div className="aspect-video overflow-hidden rounded-xl bg-black">
            <iframe
              className="h-full w-full"
              src={source.embedUrl}
              title={`Vídeo: ${title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        ) : source.kind === "direct" ? (
          <div><video key={url} ref={video}
            className="aspect-video w-full rounded-xl bg-black object-contain"
            controls
            controlsList="nodownload noremoteplayback"
            disablePictureInPicture
            playsInline
            preload="metadata"
            onLoadedMetadata={e=>{
              const player=e.currentTarget;
              player.playbackRate=rate;
              try {
                if (!key) return;
                const raw=localStorage.getItem(key)??sessionStorage.getItem(key);
                const parsed=JSON.parse(raw??"null");
                const local=typeof parsed==="number"?parsed:Number(raw);
                const seconds=savedSeconds||local;
                if(seconds>0 && seconds<player.duration-3) player.currentTime=seconds;
              } catch { /* Sem armazenamento no navegador. */ }
            }}
            onTimeUpdate={e=>{
              const seconds = Math.floor(e.currentTarget.currentTime);
              if(Math.abs(last.current-seconds)<3) return;
              last.current=seconds;
              try { if(key)localStorage.setItem(key,JSON.stringify(seconds)); } catch { /* A fila de conta continua ativa. */ }
              sync.current(JSON.stringify(seconds));
            }}
            onEnded={()=>{try {if(key){sessionStorage.removeItem(key);localStorage.removeItem(key);sync.current(JSON.stringify(Math.floor(video.current?.duration??0)));}} catch { /* A reprodução termina normalmente. */ }}}
            onContextMenu={(event) => event.preventDefault()}
          >
            <source src={source.url} />
            Seu navegador não conseguiu reproduzir este vídeo.
          </video>
          <label className="mt-3 flex items-center justify-end gap-3 text-sm text-white">Velocidade de reprodução
            <select value={rate} className="min-h-11 rounded-lg bg-card px-3 text-foreground" onChange={e=>{
              const speed=Number(e.target.value);
              setRate(speed);
              if(video.current) video.current.playbackRate=speed;
            }}>{[0.5,0.75,1,1.25,1.5,1.75,2].map(n=><option key={n} value={n}>{n}×</option>)}</select>
          </label></div>
        ) : (
          <div className="flex aspect-video flex-col items-center justify-center rounded-xl bg-[#102b35] p-5 text-center text-[#dbe8ea]">
            <PlayCircle className="h-8 w-8 text-[#93d6c6]" />
            <p className="mt-3 text-sm font-bold">Esta fonte ainda não permite reprodução integrada.</p>
            <a href={source.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#93d6c6]/60 px-3 py-2 text-xs font-bold text-white hover:bg-white/10">Abrir fonte autorizada <ExternalLink className="h-3.5 w-3.5" /></a>
          </div>
        )}
      </div>

    </section>
  );
}

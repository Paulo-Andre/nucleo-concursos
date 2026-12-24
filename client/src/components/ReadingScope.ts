import { createContext } from "react";

// O leitor e o reprodutor podem ser renderizados fora de uma sessão em prévias.
export const ReadingScope = createContext<string | null>(null);

export const ReadingIdentity=createContext<{owner:number;courseId:string;contentId:number}|null>(null);

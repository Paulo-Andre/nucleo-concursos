export function safeIcon(url:string) {
  try {
    const value=new URL(url);
    return value.protocol==="https:" && !value.username && !value.password;
  } catch {return false;}
}

function luminance(color:string){
  const [r,g,b]=[1,3,5].map(start=>{
    const v=parseInt(color.slice(start,start+2),16)/255;
    return v<=0.04045?v/12.92:((v+.055)/1.055)**2.4;
  });
  return .2126*r+.7152*g+.0722*b;
}
export function contrast(bg:string,ink:string) {
  const a=luminance(bg),b=luminance(ink);
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}
export function readable(bg:string,ink:string){
  if(contrast(bg,ink)>=4.5)return ink;
  return contrast(bg,"#ffffff")>=4.5?"#ffffff":"#000000";
}
export function palette<T extends {primaryColor:string;heroTextColor:string;heroMutedTextColor:string;backgroundColor:string;textColor:string;mutedTextColor:string;accentColor:string;accentTextColor:string}>(p:T){
  const accentColor=readable(p.primaryColor,p.accentColor);
  return {...p,accentColor,accentTextColor:readable(accentColor,p.accentTextColor),
    heroTextColor:readable(p.primaryColor,p.heroTextColor),
    heroMutedTextColor:readable(p.primaryColor,p.heroMutedTextColor),
    textColor:readable(p.backgroundColor,p.textColor),
    mutedTextColor:readable(p.backgroundColor,p.mutedTextColor)};
}

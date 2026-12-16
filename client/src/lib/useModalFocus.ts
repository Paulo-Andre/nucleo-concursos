import {useRef,useLayoutEffect} from "react";

export function useModalFocus(close:()=>void){
  const root=useRef<HTMLElement>(null);
  const action=useRef(close);
  action.current=close;
  useLayoutEffect(()=>{
    const dialog=root.current;
    if(!dialog)return;
    const previous=document.activeElement;
    const scroll=document.body.style.overflow;
    document.body.style.overflow="hidden";
    dialog.focus();
    function keyboard(event:KeyboardEvent){
      if(event.defaultPrevented)return;
      if(event.key==="Escape"){event.preventDefault();action.current();return;}
      if(event.key!=="Tab"||!dialog)return;
      const items=Array.from(dialog.querySelectorAll<HTMLElement>("a[href],button,input,select,textarea,summary,[tabindex]")).filter(el=>el.tabIndex>=0&&el.getClientRects().length&&!el.matches(":disabled"));
      const start=items[0],end=items.at(-1);
      if(!start||!end){event.preventDefault();return;}
      if(event.shiftKey&&(document.activeElement===start||document.activeElement===dialog)){
        event.preventDefault();end.focus();
      }else if(!event.shiftKey&&document.activeElement===end){
        event.preventDefault();start.focus();
      }
    }
    dialog.addEventListener("keydown",keyboard);
    return ()=>{
      dialog.removeEventListener("keydown",keyboard);
      document.body.style.overflow=scroll;
      if(previous instanceof HTMLElement)previous.focus();
    };
  },[]);
  return root;
}

import {createHash} from "node:crypto";
export const settingKey=(courseId:string,field:string)=>
  "prefs:"+createHash("sha256").update(JSON.stringify([courseId,field])).digest("hex");

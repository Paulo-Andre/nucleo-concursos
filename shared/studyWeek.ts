export type StudyWeek={
  start:string;
  tasks:{name:string;done:boolean;study:number;review:number;practice:number}[];
};

export function readStudyWeek(raw:string):StudyWeek|null{
  try{
    const week=JSON.parse(raw);
    if(typeof week.start!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(week.start)||
      !new Date(week.start).toISOString().startsWith(week.start)||!Array.isArray(week.tasks)||
      !week.tasks.length||week.tasks.length>7)return null;
    for(const task of week.tasks){
      if(typeof task.name!=="string"||!task.name.trim()||task.name.length>255||typeof task.done!=="boolean"||
        ![task.study,task.review,task.practice].every(n=>Number.isInteger(n)&&n>=0)||
        ![15,30,45,60,90,120].includes(task.study+task.review+task.practice))return null;
    }
    return week;
  }catch{return null;}
}

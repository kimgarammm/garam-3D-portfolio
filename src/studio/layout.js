import { projects } from '../portfolio.js'

const {sin, cos} = Math
export const stops=projects.map((_,i)=>i<5?[.115+i*.1925,.215]:i<9?[.818-(i-5)*.212,.505]:[.182+(i-9)*.212,.791])
export const pad=i=>String(i+1).padStart(2,'0')
export const frameX=.027,frameY=2.456,frameZ=-3.473,frameW=4.359,frameH=2.316
export const screenAngle=1.235, bookAngle=.22
export const monitorX=-3.522,monitorZ=-.176,tableX=2.327,tableZ=1.185
export const sheetCenter=[tableX,1.147,tableZ]
export const screenCenter=[monitorX-.245*sin(screenAngle),1.83,monitorZ-.245*cos(screenAngle)]
export const anchor=[[frameX,frameY,frameZ],screenCenter,sheetCenter]

export function routePoint(i) {
  const [x,y] = stops[i]
  return [frameX + (x - .5) * frameW, frameY + (.5 - y) * frameH, frameZ]
}

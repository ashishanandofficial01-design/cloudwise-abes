import { CONFIG, TRAFFIC_TEMPLATES } from './config';
export type Workload = { users:number; traffic:number[]; storageGB:number; dataOutGB:number; osControl:boolean; onCampusData:boolean; template:string; variantSuffix:string };
const round=(n:number)=>Math.round(n*100)/100;
const sum=(a:number[])=>a.reduce((x,y)=>x+y,0);
const peak=(a:number[])=>Math.max(0,...a);
export function normalizeWorkload(x:any):Workload {
  const template=TRAFFIC_TEMPLATES[x?.template]?x.template:'College ERP';
  const traffic=Array.isArray(x?.traffic)&&x.traffic.length===24?x.traffic.map((v:any)=>Math.max(0,Number(v)||0)):[...TRAFFIC_TEMPLATES[template]];
  return {users:Math.max(1,Math.floor(Number(x?.users)||100)),traffic,storageGB:Math.max(0,Number(x?.storageGB)||0),dataOutGB:Math.max(0,Number(x?.dataOutGB)||0),osControl:!!x?.osControl,onCampusData:!!x?.onCampusData,template,variantSuffix:'22'};
}
function bill(w:Workload,compute:number){const storage=w.storageGB*CONFIG.storageRate,transfer=w.dataOutGB*CONFIG.transferRate;return {compute:round(compute),storage:round(storage),transfer:round(transfer),total:round(compute+storage+transfer)}}
function scale(capacity:number,traffic:number[]){
  const required=traffic.map(r=>Math.max(1,Math.ceil(r/(capacity*CONFIG.targetUtilization))));
  const available:number[]=[]; let current=1;
  for(let h=0;h<24;h++){
    if(required[h]>current){ if(h===0) current=1; else current=Math.max(current,required[h-1]); }
    else current=required[h];
    available.push(Math.max(1,current));
  }
  const fixed=Math.max(1,...required), breaches=traffic.map((r,h)=>({hour:h,requestsPerSecond:r,requiredInstances:required[h],availableInstances:available[h]})).filter(x=>x.availableInstances<x.requiredInstances);
  const fixedHours=fixed*24,scaledHours=sum(available),waste=required.reduce((a,n)=>a+Math.max(0,fixed-n),0);
  return {requiredInstances:required,availableInstances:available,fixedPeakInstances:fixed,overProvisioningWastePercent:round(fixedHours?100*waste/fixedHours:0),instanceHoursSaved:Math.max(0,fixedHours-scaledHours),slaBreaches:breaches};
}
export function estimate(w:Workload){
  const max=peak(w.traffic),avg=sum(w.traffic)/24;
  const iaas=CONFIG.iaas.map(vm=>{const n=Math.max(1,Math.ceil(max/(vm.capacity*CONFIG.targetUtilization)));return {...vm,peakInstances:n,onDemand:bill(w,n*vm.hourly*720),reserved:bill(w,n*vm.hourly*720*(1-CONFIG.reservedDiscount))}});
  const chosen=iaas[2];
  const elasticity=scale(CONFIG.paas.capacity,w.traffic);
  const scaledCompute=sum(elasticity.availableInstances)*CONFIG.paas.hourly*30;
  const fixedCompute=elasticity.fixedPeakInstances*CONFIG.paas.hourly*720;
  const paas=bill(w,scaledCompute),fixedPaaS=bill(w,fixedCompute);
  const saas=bill(w,w.users*CONFIG.saasPerUser);
  const onPremCompute=CONFIG.onPremiseCapital/CONFIG.onPremiseMonths+CONFIG.onPremiseUpkeep;
  const onPrem=bill(w,onPremCompute);
  const reservedBase=Math.max(1,Math.min(elasticity.fixedPeakInstances,Math.ceil(avg/(CONFIG.paas.capacity*CONFIG.targetUtilization))));
  const mixedCompute=reservedBase*6*720*0.6+Math.max(0,elasticity.fixedPeakInstances-reservedBase)*6*720;
  const serviceModel=w.osControl?'IaaS':'PaaS';
  const serviceReason=w.osControl?'OS-level control is required; IaaS provides control over the virtual machine operating system.':'No OS-level control is required; PaaS provides a managed runtime and reduces infrastructure administration.';
  const deploymentModel=w.onCampusData?'Private Cloud':'Public Cloud';
  const deploymentReason=w.onCampusData?'The workload requires on-campus data residency/control, so Private Cloud is recommended.':'No on-campus data constraint was selected; Public Cloud offers pooled resources, elasticity and pay-as-you-go economics.';
  return {
    rollNumber:CONFIG.rollNumber,variantSuffix:'22',parameters:{targetUtilization:.7,minInstances:1,scaleUpDelayHours:1,billingHours:720},
    recommendation:{serviceModel,serviceReason,deploymentModel,deploymentReason},
    costs:[{option:'On-demand IaaS (Large)',...chosen.onDemand},{option:'Reserved IaaS (Large)',...chosen.reserved},{option:'Elastic PaaS',...paas},{option:'SaaS subscription',...saas},{option:'On-premise equivalent',...onPrem}],
    iaasOptions:iaas.map(v=>({name:v.name,capacity:v.capacity,peakInstances:v.peakInstances,onDemand:v.onDemand,reserved:v.reserved})),
    elasticity:{...elasticity,fixedPeakMonthlyCost:fixedPaaS.total,scaledMonthlyCost:paas.total,moneySavedByScaling:round(Math.max(0,fixedPaaS.total-paas.total))},
    bonus:{mixedPlan:{reservedBaseInstances:reservedBase,onDemandPeakInstances:Math.max(0,elasticity.fixedPeakInstances-reservedBase),...bill(w,mixedCompute)},breakEven:{onPremiseMonthlyEquivalent:onPrem.total,elasticPaaSMonthly:paas.total,estimatedMonth:null,note:'Compare cumulative monthly totals over a selected planning horizon; fixed capital is amortized over 36 months in the monthly comparison.'}},
    assumptions:['30-day billing month = 720 hours.','IaaS uses peak provisioning for the monthly cost comparison.','PaaS hourly instance counts from the 24-hour curve are repeated for 30 days.','Scale-up delay is one hour; any hour with insufficient carried-forward capacity is listed as an SLA breach.','Reserved IaaS is discounted 40% and charged for all 720 hours.','Variant suffix 22 is identified from the roll number; no missing personalized lookup formula has been invented.']
  };
}

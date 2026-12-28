export const CONFIG = {
  rollNumber: '2500320100322', variantSuffix: '22', targetUtilization: 0.70,
  minInstances: 1, scaleUpDelayHours: 1, simulationHours: 24, billingHours: 720,
  storageRate: 2, transferRate: 5, saasPerUser: 150,
  onPremiseCapital: 240000, onPremiseMonths: 36, onPremiseUpkeep: 3000,
  reservedDiscount: 0.40,
  iaas: [
    { key: 'small', name: 'IaaS VM Small', vcpu: 2, ram: 4, hourly: 4, capacity: 100 },
    { key: 'medium', name: 'IaaS VM Medium', vcpu: 4, ram: 8, hourly: 8, capacity: 200 },
    { key: 'large', name: 'IaaS VM Large', vcpu: 8, ram: 16, hourly: 16, capacity: 400 }
  ],
  paas: { name: 'PaaS app instance', hourly: 6, capacity: 150 }
} as const;
export const TRAFFIC_TEMPLATES: Record<string, number[]> = {
  'College ERP': [12,10,8,7,7,10,25,55,80,95,110,120,115,105,100,110,125,115,90,65,45,30,20,15],
  'Food delivery': [20,15,12,10,12,18,30,45,55,65,80,110,140,125,95,80,90,130,180,210,190,140,75,35],
  'Steady workload': Array(24).fill(60),
  'Flash sale': [8,8,7,7,7,8,10,12,15,20,35,80,180,320,380,300,180,90,45,25,18,12,10,8]
};

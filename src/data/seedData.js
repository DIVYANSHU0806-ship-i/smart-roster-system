export const PROCESSES = ['CS', 'ACC', 'NDR', 'RETENTION'];

export const RULE_TYPES = {
  DAYS_365: '365_DAYS',
  NO_HOLIDAYS: 'NO_HOLIDAYS',
  NO_SUN_NO_HOLIDAY: 'NO_SUN_NO_HOLIDAY',
};

export const PUBLIC_HOLIDAYS = [
  '2026-12-25',
  '2027-01-01',
  '2027-01-26',
];

export const INITIAL_PODS = [
  { id: 'pod-1', name: 'Pod Alpha', leadName: 'Rohan Verma' },
  { id: 'pod-2', name: 'Pod Beta', leadName: 'Ananya Nair' },
  { id: 'pod-3', name: 'Pod Gamma', leadName: 'Vikram Joshi' },
  { id: 'pod-4', name: 'Pod Delta', leadName: 'Meera Iyer' },
];

export const INITIAL_BRANDS = [
  { id: 'brand-1', name: 'Urban Loom', podId: 'pod-1', ruleType: '365_DAYS', minStaffPerDay: 1, processes: ['CS', 'ACC'] },
  { id: 'brand-2', name: 'Glow Botanics', podId: 'pod-1', ruleType: 'NO_HOLIDAYS', minStaffPerDay: 1, processes: ['CS', 'NDR'] },
  { id: 'brand-3', name: 'Kicks & Co', podId: 'pod-1', ruleType: 'NO_SUN_NO_HOLIDAY', minStaffPerDay: 1, processes: ['CS', 'RETENTION'] },
  { id: 'brand-4', name: 'PureSip Tea', podId: 'pod-2', ruleType: '365_DAYS', minStaffPerDay: 1, processes: ['CS', 'ACC', 'NDR'] },
  { id: 'brand-5', name: 'CraftDesk', podId: 'pod-2', ruleType: 'NO_SUN_NO_HOLIDAY', minStaffPerDay: 1, processes: ['CS'] },
  { id: 'brand-6', name: 'Petal Home', podId: 'pod-2', ruleType: 'NO_HOLIDAYS', minStaffPerDay: 1, processes: ['CS', 'ACC'] },
  { id: 'brand-7', name: 'FitFuel Labs', podId: 'pod-3', ruleType: '365_DAYS', minStaffPerDay: 1, processes: ['CS', 'RETENTION'] },
  { id: 'brand-8', name: 'Monsoon Threads', podId: 'pod-3', ruleType: 'NO_HOLIDAYS', minStaffPerDay: 1, processes: ['CS', 'NDR'] },
  { id: 'brand-9', name: 'ByteGear', podId: 'pod-3', ruleType: 'NO_SUN_NO_HOLIDAY', minStaffPerDay: 1, processes: ['CS', 'ACC'] },
  { id: 'brand-10', name: 'Aroma Hearth', podId: 'pod-4', ruleType: '365_DAYS', minStaffPerDay: 1, processes: ['CS', 'ACC', 'RETENTION'] },
  { id: 'brand-11', name: 'StrideActive', podId: 'pod-4', ruleType: 'NO_HOLIDAYS', minStaffPerDay: 1, processes: ['CS', 'NDR'] },
  { id: 'brand-12', name: 'Nest & Nook', podId: 'pod-4', ruleType: 'NO_SUN_NO_HOLIDAY', minStaffPerDay: 1, processes: ['CS'] },
  { id: 'brand-13', name: 'VelvetCart', podId: 'pod-1', ruleType: '365_DAYS', minStaffPerDay: 2, processes: ['CS', 'ACC', 'NDR'] },
  { id: 'brand-14', name: 'Solace Skin', podId: 'pod-2', ruleType: 'NO_HOLIDAYS', minStaffPerDay: 2, processes: ['CS', 'ACC', 'RETENTION'] },
  { id: 'brand-15', name: 'TrailBlaze Gear', podId: 'pod-3', ruleType: '365_DAYS', minStaffPerDay: 2, processes: ['CS', 'NDR', 'RETENTION'] },
];

export const INITIAL_EMPLOYEES = [
  { id: 'emp-1', name: 'Aarav Sharma', podId: 'pod-1', preferredOffDay: 0, leaves: [] },
  { id: 'emp-2', name: 'Priya Patel', podId: 'pod-1', preferredOffDay: 1, leaves: [] },
  { id: 'emp-3', name: 'Kabir Mehta', podId: 'pod-1', preferredOffDay: 2, leaves: [] },
  { id: 'emp-4', name: 'Neha Kulkarni', podId: 'pod-1', preferredOffDay: 3, leaves: [] },
  { id: 'emp-5', name: 'Siddharth Rao', podId: 'pod-1', preferredOffDay: 4, leaves: [] },
  { id: 'emp-6', name: 'Ishita Sen', podId: 'pod-1', preferredOffDay: 5, leaves: [] },
  { id: 'emp-7', name: 'Arjun Malhotra', podId: 'pod-1', preferredOffDay: 6, leaves: [] },
  { id: 'emp-8', name: 'Diya Kapoor', podId: 'pod-1', preferredOffDay: 0, leaves: [] },
  { id: 'emp-9', name: 'Riya Chatterjee', podId: 'pod-2', preferredOffDay: 1, leaves: [] },
  { id: 'emp-10', name: 'Devansh Tiwari', podId: 'pod-2', preferredOffDay: 2, leaves: [] },
  { id: 'emp-11', name: 'Simran Kaur', podId: 'pod-2', preferredOffDay: 3, leaves: [] },
  { id: 'emp-12', name: 'Aditya Deshmukh', podId: 'pod-2', preferredOffDay: 4, leaves: [] },
  { id: 'emp-13', name: 'Pooja Hegde', podId: 'pod-2', preferredOffDay: 5, leaves: [] },
  { id: 'emp-14', name: 'Karan Gill', podId: 'pod-2', preferredOffDay: 6, leaves: [] },
  { id: 'emp-15', name: 'Anjali Menon', podId: 'pod-2', preferredOffDay: 0, leaves: [] },
  { id: 'emp-16', name: 'Harshvardhan Dubey', podId: 'pod-2', preferredOffDay: 1, leaves: [] },
  { id: 'emp-17', name: 'Sneha Pandey', podId: 'pod-3', preferredOffDay: 2, leaves: [] },
  { id: 'emp-18', name: 'Nikhil Bansal', podId: 'pod-3', preferredOffDay: 3, leaves: [] },
  { id: 'emp-19', name: 'Tanvi Saxena', podId: 'pod-3', preferredOffDay: 4, leaves: [] },
  { id: 'emp-20', name: 'Manish Yadav', podId: 'pod-3', preferredOffDay: 5, leaves: [] },
  { id: 'emp-21', name: 'Kavya Reddy', podId: 'pod-3', preferredOffDay: 6, leaves: [] },
  { id: 'emp-22', name: 'Pranav Gokhale', podId: 'pod-3', preferredOffDay: 0, leaves: [] },
  { id: 'emp-23', name: 'Shruti Agarwal', podId: 'pod-3', preferredOffDay: 1, leaves: [] },
  { id: 'emp-24', name: 'Yashwant Thakur', podId: 'pod-3', preferredOffDay: 2, leaves: [] },
  { id: 'emp-25', name: 'Nandini Choudhary', podId: 'pod-4', preferredOffDay: 3, leaves: [] },
  { id: 'emp-26', name: 'Raghavendra Kulkarni', podId: 'pod-4', preferredOffDay: 4, leaves: [] },
  { id: 'emp-27', name: 'Megha Jain', podId: 'pod-4', preferredOffDay: 5, leaves: [] },
  { id: 'emp-28', name: 'Tarun Solanki', podId: 'pod-4', preferredOffDay: 6, leaves: [] },
  { id: 'emp-29', name: 'Pallavi Mishra', podId: 'pod-4', preferredOffDay: 0, leaves: [] },
  { id: 'emp-30', name: 'Sandeep Chauhan', podId: 'pod-4', preferredOffDay: 1, leaves: [] },
  { id: 'emp-31', name: 'Kritika Roy', podId: 'pod-4', preferredOffDay: 2, leaves: [] },
  { id: 'emp-32', name: 'Vivek Srivastava', podId: 'pod-4', preferredOffDay: 3, leaves: [] },
];

export const INITIAL_ASSIGNMENTS = [
  { id: 'asg-1', employeeId: 'emp-1', brandId: 'brand-1', processes: ['CS', 'ACC'], isPrimaryOwner: true },
  { id: 'asg-2', employeeId: 'emp-2', brandId: 'brand-2', processes: ['CS', 'NDR'], isPrimaryOwner: true },
  { id: 'asg-3', employeeId: 'emp-3', brandId: 'brand-3', processes: ['CS', 'RETENTION'], isPrimaryOwner: true },
  { id: 'asg-4', employeeId: 'emp-9', brandId: 'brand-4', processes: ['CS', 'ACC', 'NDR'], isPrimaryOwner: true },
  { id: 'asg-5', employeeId: 'emp-10', brandId: 'brand-5', processes: ['CS'], isPrimaryOwner: true },
  { id: 'asg-6', employeeId: 'emp-11', brandId: 'brand-6', processes: ['CS', 'ACC'], isPrimaryOwner: true },
  { id: 'asg-7', employeeId: 'emp-17', brandId: 'brand-7', processes: ['CS', 'RETENTION'], isPrimaryOwner: true },
  { id: 'asg-8', employeeId: 'emp-18', brandId: 'brand-8', processes: ['CS', 'NDR'], isPrimaryOwner: true },
  { id: 'asg-9', employeeId: 'emp-19', brandId: 'brand-9', processes: ['CS', 'ACC'], isPrimaryOwner: true },
  { id: 'asg-10', employeeId: 'emp-25', brandId: 'brand-10', processes: ['CS', 'ACC', 'RETENTION'], isPrimaryOwner: true },
  { id: 'asg-11', employeeId: 'emp-26', brandId: 'brand-11', processes: ['CS', 'NDR'], isPrimaryOwner: true },
  { id: 'asg-12', employeeId: 'emp-27', brandId: 'brand-12', processes: ['CS'], isPrimaryOwner: true },
  { id: 'asg-13', employeeId: 'emp-4', brandId: 'brand-13', processes: ['CS'], isPrimaryOwner: false },
  { id: 'asg-14', employeeId: 'emp-5', brandId: 'brand-13', processes: ['ACC', 'CS'], isPrimaryOwner: false },
  { id: 'asg-15', employeeId: 'emp-6', brandId: 'brand-13', processes: ['NDR'], isPrimaryOwner: false },
  { id: 'asg-16', employeeId: 'emp-12', brandId: 'brand-14', processes: ['CS', 'ACC'], isPrimaryOwner: false },
  { id: 'asg-17', employeeId: 'emp-13', brandId: 'brand-14', processes: ['RETENTION'], isPrimaryOwner: false },
  { id: 'asg-18', employeeId: 'emp-20', brandId: 'brand-15', processes: ['CS'], isPrimaryOwner: false },
  { id: 'asg-19', employeeId: 'emp-21', brandId: 'brand-15', processes: ['NDR', 'RETENTION'], isPrimaryOwner: false },
  { id: 'asg-20', employeeId: 'emp-22', brandId: 'brand-15', processes: ['NDR'], isPrimaryOwner: false },
];
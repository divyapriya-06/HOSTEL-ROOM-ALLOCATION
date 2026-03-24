export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  department: string;
  roomNumber: string;
  hostelName: string;
  floor: string;
  gender: string; // "Boy" or "Girl"
  wardenName: string;
  wardenPhoneNumber: string;
  phoneNumber: string;
  parentsDetails: string;
}

export interface Warden {
  id: string;
  name: string;
  email: string;
  hostelName: string;
  floor: string;
  gender: string; // "Boy" or "Girl"
  phoneNumber: string;
}

export interface Hostel {
  name: string;
  type: string; // "Boy" or "Girl"
  totalStudents: number;
  totalWardens: number;
  vacancies: number;
  cotAvailability: { [key: string]: number }; // {"2-Cot": 5, "4-Cot": 10, "6-Cot": 2}
}

export interface Request {
  id: string;
  studentName: string;
  rollNumber: string;
  department: string;
  currentRoom: string;
  currentHostel: string;
  floor: string;
  wardenName: string;
  wardenStatus: string; // "Approved", "Pending", "Rejected", "On Hold"
  reason: string;
  type: string; // "Vacate Hostel" or "Room Change"
  targetHostel: string; // Only for Room Change, empty if Vacate
  phoneNumber: string;
  parentsDetails: string;
  status: string; // "Pending", "Accepted", "Rejected", "On Hold"
  timestamp: Date;
}

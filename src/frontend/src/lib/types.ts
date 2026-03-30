export interface Worker {
  id: number;
  name: string;
  dailyWage: number;
}

export interface Attendance {
  id?: number;
  workerId: number;
  date: string;
  type: "full" | "half" | "absent" | "extra";
  extraAmount?: number;
}

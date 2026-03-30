import type { Attendance, Worker } from "./types";

const DB_NAME = "FarmTrackerDB";
const DB_VERSION = 1;

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains("workers")) {
        db.createObjectStore("workers", { keyPath: "id", autoIncrement: true });
      }
      if (!db.objectStoreNames.contains("attendance")) {
        const store = db.createObjectStore("attendance", {
          keyPath: "id",
          autoIncrement: true,
        });
        store.createIndex("workerDate", ["workerId", "date"], { unique: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllWorkers(): Promise<Worker[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("workers", "readonly");
    const req = tx.objectStore("workers").getAll();
    req.onsuccess = () => resolve(req.result as Worker[]);
    req.onerror = () => reject(req.error);
  });
}

export async function addWorker(
  name: string,
  dailyWage: number,
): Promise<number> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("workers", "readwrite");
    const req = tx.objectStore("workers").add({ name, dailyWage });
    req.onsuccess = () => resolve(req.result as number);
    req.onerror = () => reject(req.error);
  });
}

export async function updateWorker(
  id: number,
  name: string,
  dailyWage: number,
): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("workers", "readwrite");
    const req = tx.objectStore("workers").put({ id, name, dailyWage });
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function deleteWorker(id: number): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("workers", "readwrite");
    const req = tx.objectStore("workers").delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function getAttendanceForDate(
  date: string,
): Promise<Attendance[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("attendance", "readonly");
    const req = tx.objectStore("attendance").getAll();
    req.onsuccess = () => {
      const all = req.result as Attendance[];
      resolve(all.filter((a) => a.date === date));
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveAttendance(
  record: Omit<Attendance, "id">,
): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("attendance", "readwrite");
    const store = tx.objectStore("attendance");
    const index = store.index("workerDate");
    const getReq = index.get([record.workerId, record.date]);
    getReq.onsuccess = () => {
      const existing = getReq.result as Attendance | undefined;
      if (existing) {
        const putReq = store.put({ ...record, id: existing.id });
        putReq.onsuccess = () => resolve();
        putReq.onerror = () => reject(putReq.error);
      } else {
        const addReq = store.add(record);
        addReq.onsuccess = () => resolve();
        addReq.onerror = () => reject(addReq.error);
      }
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

export async function getAllAttendance(): Promise<Attendance[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("attendance", "readonly");
    const req = tx.objectStore("attendance").getAll();
    req.onsuccess = () => resolve(req.result as Attendance[]);
    req.onerror = () => reject(req.error);
  });
}

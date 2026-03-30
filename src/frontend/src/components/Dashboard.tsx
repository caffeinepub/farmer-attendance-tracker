import { useCallback, useEffect, useState } from "react";
import { getAllWorkers, getAttendanceForDate, saveAttendance } from "../lib/db";
import type { Attendance, Worker } from "../lib/types";
import ExtraModal from "./ExtraModal";

function toLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

type AttType = "full" | "half" | "absent" | "extra";

const TYPE_STYLES: Record<
  AttType,
  { btn: string; chip: string; label: string }
> = {
  full: {
    btn: "bg-green-700 hover:bg-green-800 text-white",
    chip: "bg-green-50 text-green-700 ring-1 ring-green-700",
    label: "Full",
  },
  half: {
    btn: "bg-orange-400 hover:bg-orange-500 text-white",
    chip: "bg-orange-50 text-orange-600 ring-1 ring-orange-400",
    label: "Half",
  },
  absent: {
    btn: "bg-red-500 hover:bg-red-600 text-white",
    chip: "bg-red-50 text-red-600 ring-1 ring-red-400",
    label: "Absent",
  },
  extra: {
    btn: "bg-blue-600 hover:bg-blue-700 text-white",
    chip: "bg-blue-50 text-blue-600 ring-1 ring-blue-400",
    label: "Extra",
  },
};

const ATT_TYPES: AttType[] = ["full", "half", "absent", "extra"];

interface PendingExtra {
  workerId: number;
}

export default function Dashboard({
  onGoToWorkers,
}: { onGoToWorkers: () => void }) {
  const [date, setDate] = useState(toLocalDateString(new Date()));
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [attendance, setAttendance] = useState<Map<number, Attendance>>(
    new Map(),
  );
  const [pendingExtra, setPendingExtra] = useState<PendingExtra | null>(null);
  const [flash, setFlash] = useState<number | null>(null);

  const loadData = useCallback(async () => {
    const [ws, atts] = await Promise.all([
      getAllWorkers(),
      getAttendanceForDate(date),
    ]);
    setWorkers(ws);
    const map = new Map<number, Attendance>();
    for (const a of atts) map.set(a.workerId, a);
    setAttendance(map);
  }, [date]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAttendance = async (workerId: number, type: AttType) => {
    if (type === "extra") {
      setPendingExtra({ workerId });
      return;
    }
    await saveAttendance({ workerId, date, type });
    setFlash(workerId);
    setTimeout(() => setFlash(null), 600);
    await loadData();
  };

  const handleExtraConfirm = async (amount: number) => {
    if (!pendingExtra) return;
    await saveAttendance({
      workerId: pendingExtra.workerId,
      date,
      type: "extra",
      extraAmount: amount,
    });
    setFlash(pendingExtra.workerId);
    setTimeout(() => setFlash(null), 600);
    setPendingExtra(null);
    await loadData();
  };

  const getWageForWorker = (
    worker: Worker,
    att: Attendance | undefined,
  ): number => {
    if (!att) return 0;
    if (att.type === "full") return worker.dailyWage;
    if (att.type === "half") return worker.dailyWage / 2;
    if (att.type === "absent") return 0;
    if (att.type === "extra") return att.extraAmount ?? 0;
    return 0;
  };

  const totalPresent = workers.filter((w) => {
    const a = attendance.get(w.id);
    return a && a.type !== "absent";
  }).length;
  const fullCount = [...attendance.values()].filter(
    (a) => a.type === "full",
  ).length;
  const halfCount = [...attendance.values()].filter(
    (a) => a.type === "half",
  ).length;
  const absentCount = [...attendance.values()].filter(
    (a) => a.type === "absent",
  ).length;
  const extraCount = [...attendance.values()].filter(
    (a) => a.type === "extra",
  ).length;
  const totalWages = workers.reduce(
    (sum, w) => sum + getWageForWorker(w, attendance.get(w.id)),
    0,
  );

  const formattedDate = new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    },
  );

  return (
    <div className="space-y-4">
      {/* Date selector */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Attendance Date
            </p>
            <p className="text-sm font-semibold text-gray-800 mt-0.5">
              {formattedDate}
            </p>
          </div>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
            data-ocid="dashboard.date_input"
          />
        </div>
      </div>

      {/* Worker table */}
      {workers.length === 0 ? (
        <div
          className="bg-white rounded-xl border border-gray-200 shadow-xs p-10 text-center"
          data-ocid="dashboard.empty_state"
        >
          <div className="text-4xl mb-3">🌾</div>
          <p className="text-gray-700 font-semibold mb-1">No workers yet</p>
          <p className="text-gray-500 text-sm mb-4">
            Add workers to start tracking attendance
          </p>
          <button
            type="button"
            onClick={onGoToWorkers}
            className="px-5 py-2.5 rounded-lg text-white text-sm font-medium"
            style={{ backgroundColor: "oklch(0.42 0.11 145)" }}
            data-ocid="dashboard.add_workers_button"
          >
            Add Workers
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-ocid="dashboard.table">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    Worker
                  </th>
                  {ATT_TYPES.map((t) => (
                    <th
                      key={t}
                      className="px-2 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide text-center"
                    >
                      {TYPE_STYLES[t].label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {workers.map((worker, idx) => {
                  const att = attendance.get(worker.id);
                  const isFlashing = flash === worker.id;
                  return (
                    <tr
                      key={worker.id}
                      className={`transition-colors ${
                        isFlashing ? "bg-green-50" : "hover:bg-gray-50/50"
                      }`}
                      data-ocid={`dashboard.row.${idx + 1}`}
                    >
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium text-gray-900">
                            {worker.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            ₹{worker.dailyWage}/day
                          </p>
                        </div>
                      </td>
                      {ATT_TYPES.map((type) => {
                        const isActive = att?.type === type;
                        const styles = TYPE_STYLES[type];
                        return (
                          <td key={type} className="px-2 py-3 text-center">
                            {isActive ? (
                              <span
                                className={`inline-flex items-center justify-center px-2 py-1 rounded-full text-xs font-semibold ${styles.chip}`}
                              >
                                {type === "extra" && att?.extraAmount != null
                                  ? `₹${att.extraAmount}`
                                  : styles.label}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  handleAttendance(worker.id, type)
                                }
                                className={`inline-flex items-center justify-center min-w-[52px] min-h-[32px] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all active:scale-95 ${styles.btn}`}
                                data-ocid={`dashboard.${type}_button.${idx + 1}`}
                              >
                                {styles.label}
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Summary */}
      {workers.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Today's Summary
          </h3>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {[
              { label: "Total", value: workers.length, color: "text-gray-800" },
              {
                label: "Present",
                value: totalPresent,
                color: "text-green-700",
              },
              { label: "Full", value: fullCount, color: "text-green-700" },
              { label: "Half", value: halfCount, color: "text-orange-500" },
              { label: "Absent", value: absentCount, color: "text-red-500" },
              { label: "Extra", value: extraCount, color: "text-blue-600" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center">
            <span className="text-sm text-gray-600 font-medium">
              Total Wages
            </span>
            <span className="text-lg font-bold text-gray-900">
              ₹{totalWages.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      )}

      {pendingExtra && (
        <ExtraModal
          onConfirm={handleExtraConfirm}
          onCancel={() => setPendingExtra(null)}
        />
      )}
    </div>
  );
}

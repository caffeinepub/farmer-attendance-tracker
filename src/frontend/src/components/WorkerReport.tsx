import { useEffect, useState } from "react";
import { getAllAttendance } from "../lib/db";
import type { Attendance, Worker } from "../lib/types";

interface Props {
  worker: Worker;
  onClose: () => void;
}

interface DayRow {
  date: string;
  type: Attendance["type"];
  extraAmount?: number;
  wage: number;
}

export default function WorkerReport({ worker, onClose }: Props) {
  const [allRows, setAllRows] = useState<DayRow[]>([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    getAllAttendance().then((records) => {
      const mine = records
        .filter((r) => r.workerId === worker.id)
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((r) => {
          let wage = 0;
          if (r.type === "full") wage = worker.dailyWage;
          else if (r.type === "half") wage = worker.dailyWage / 2;
          else if (r.type === "extra") wage = r.extraAmount ?? 0;
          return {
            date: r.date,
            type: r.type,
            extraAmount: r.extraAmount,
            wage,
          };
        });
      setAllRows(mine);
      if (mine.length > 0) {
        setFromDate(mine[0].date);
        setToDate(mine[mine.length - 1].date);
      }
    });
  }, [worker]);

  const filtered = allRows.filter((r) => {
    if (fromDate && r.date < fromDate) return false;
    if (toDate && r.date > toDate) return false;
    return true;
  });

  const totalWage = filtered.reduce((s, r) => s + r.wage, 0);
  const fullDays = filtered.filter((r) => r.type === "full").length;
  const halfDays = filtered.filter((r) => r.type === "half").length;
  const absentDays = filtered.filter((r) => r.type === "absent").length;
  const extraDays = filtered.filter((r) => r.type === "extra").length;

  const typeLabel = (type: Attendance["type"]) => {
    if (type === "full") return "Full";
    if (type === "half") return "Half";
    if (type === "absent") return "Absent";
    return "Extra";
  };

  const typeBadge = (type: Attendance["type"]) => {
    if (type === "full") return "bg-green-100 text-green-700";
    if (type === "half") return "bg-orange-100 text-orange-700";
    if (type === "absent") return "bg-red-100 text-red-700";
    return "bg-blue-100 text-blue-700";
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40"
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div
        className="bg-white w-full max-w-lg rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-gray-100">
          <div>
            <h2 className="text-base font-bold text-gray-900">{worker.name}</h2>
            <p className="text-xs text-gray-500">
              Daily wage: ₹{worker.dailyWage.toLocaleString("en-IN")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            onKeyDown={(e) => e.key === "Escape" && onClose()}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 text-lg"
          >
            ✕
          </button>
        </div>

        {/* Date Range Filter */}
        <div className="px-5 py-3 border-b border-gray-100 bg-gray-50">
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
            Date Range
          </p>
          <div className="flex gap-3">
            <label htmlFor="report-from" className="flex-1">
              <span className="text-xs text-gray-500 mb-1 block">From</span>
              <input
                id="report-from"
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </label>
            <label htmlFor="report-to" className="flex-1">
              <span className="text-xs text-gray-500 mb-1 block">To</span>
              <input
                id="report-to"
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </label>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="px-5 py-3 grid grid-cols-4 gap-2 border-b border-gray-100">
          <div className="bg-green-50 rounded-lg p-2 text-center">
            <p className="text-lg font-bold text-green-700">{fullDays}</p>
            <p className="text-xs text-green-600">Full</p>
          </div>
          <div className="bg-orange-50 rounded-lg p-2 text-center">
            <p className="text-lg font-bold text-orange-700">{halfDays}</p>
            <p className="text-xs text-orange-600">Half</p>
          </div>
          <div className="bg-red-50 rounded-lg p-2 text-center">
            <p className="text-lg font-bold text-red-700">{absentDays}</p>
            <p className="text-xs text-red-600">Absent</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-2 text-center">
            <p className="text-lg font-bold text-blue-700">{extraDays}</p>
            <p className="text-xs text-blue-600">Extra</p>
          </div>
        </div>

        {/* Records List */}
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <p className="text-3xl mb-2">📋</p>
              <p className="text-sm">No records found</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b border-gray-100">
                  <th className="text-left px-5 py-2 text-xs font-semibold text-gray-500">
                    Date
                  </th>
                  <th className="text-left px-5 py-2 text-xs font-semibold text-gray-500">
                    Type
                  </th>
                  <th className="text-right px-5 py-2 text-xs font-semibold text-gray-500">
                    Wage
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map((row) => (
                  <tr key={row.date} className="hover:bg-gray-50/50">
                    <td className="px-5 py-2.5 text-gray-700">
                      {new Date(`${row.date}T00:00:00`).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        },
                      )}
                    </td>
                    <td className="px-5 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeBadge(row.type)}`}
                      >
                        {typeLabel(row.type)}
                        {row.type === "extra" && row.extraAmount
                          ? ` (+₹${row.extraAmount})`
                          : ""}
                      </span>
                    </td>
                    <td className="px-5 py-2.5 text-right font-medium text-gray-900">
                      ₹{row.wage.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Total */}
        <div className="px-5 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between rounded-b-2xl">
          <span className="text-sm font-semibold text-gray-700">
            Total ({filtered.length} day{filtered.length !== 1 ? "s" : ""})
          </span>
          <span
            className="text-lg font-bold"
            style={{ color: "oklch(0.42 0.11 145)" }}
          >
            ₹{totalWage.toLocaleString("en-IN")}
          </span>
        </div>
      </div>
    </div>
  );
}

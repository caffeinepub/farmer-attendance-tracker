import { useEffect, useState } from "react";
import type { Worker } from "../lib/types";

interface WorkerModalProps {
  worker?: Worker | null;
  onSave: (name: string, dailyWage: number) => void;
  onCancel: () => void;
}

export default function WorkerModal({
  worker,
  onSave,
  onCancel,
}: WorkerModalProps) {
  const [name, setName] = useState(worker?.name ?? "");
  const [wage, setWage] = useState(worker?.dailyWage?.toString() ?? "");

  useEffect(() => {
    setName(worker?.name ?? "");
    setWage(worker?.dailyWage?.toString() ?? "");
  }, [worker]);

  const handleSave = () => {
    const wageNum = Number.parseFloat(wage);
    if (name.trim() && !Number.isNaN(wageNum) && wageNum >= 0) {
      onSave(name.trim(), wageNum);
    }
  };

  const isValid =
    name.trim().length > 0 &&
    wage.trim().length > 0 &&
    !Number.isNaN(Number.parseFloat(wage));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      data-ocid="worker.modal"
    >
      <div className="bg-white rounded-xl border border-gray-200 shadow-lg p-6 w-80 mx-4">
        <h3 className="text-base font-semibold text-gray-900 mb-4">
          {worker ? "Edit Worker" : "Add Worker"}
        </h3>
        <div className="space-y-3 mb-5">
          <div>
            <label
              htmlFor="worker-name"
              className="block text-xs font-medium text-gray-600 mb-1"
            >
              Name *
            </label>
            <input
              id="worker-name"
              type="text"
              placeholder="Worker name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              data-ocid="worker.name_input"
            />
          </div>
          <div>
            <label
              htmlFor="worker-wage"
              className="block text-xs font-medium text-gray-600 mb-1"
            >
              Daily Wage (₹) *
            </label>
            <input
              id="worker-wage"
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 500"
              value={wage}
              onChange={(e) => setWage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && isValid && handleSave()}
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              data-ocid="worker.wage_input"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            data-ocid="worker.cancel_button"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!isValid}
            className="flex-1 py-2.5 rounded-lg text-white text-sm font-medium transition-colors disabled:opacity-50"
            style={{ backgroundColor: "oklch(0.42 0.11 145)" }}
            data-ocid="worker.save_button"
          >
            {worker ? "Save Changes" : "Add Worker"}
          </button>
        </div>
      </div>
    </div>
  );
}

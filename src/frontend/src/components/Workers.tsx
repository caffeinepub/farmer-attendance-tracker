import { useCallback, useEffect, useState } from "react";
import {
  addWorker,
  deleteWorker,
  getAllWorkers,
  updateWorker,
} from "../lib/db";
import type { Worker } from "../lib/types";
import WorkerModal from "./WorkerModal";
import WorkerReport from "./WorkerReport";

export default function Workers() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingWorker, setEditingWorker] = useState<Worker | null>(null);
  const [reportWorker, setReportWorker] = useState<Worker | null>(null);

  const loadWorkers = useCallback(async () => {
    const ws = await getAllWorkers();
    setWorkers(ws);
  }, []);

  useEffect(() => {
    loadWorkers();
  }, [loadWorkers]);

  const handleSave = async (name: string, dailyWage: number) => {
    if (editingWorker) {
      await updateWorker(editingWorker.id, name, dailyWage);
    } else {
      await addWorker(name, dailyWage);
    }
    setShowModal(false);
    setEditingWorker(null);
    await loadWorkers();
  };

  const handleDelete = async (worker: Worker) => {
    if (window.confirm(`Delete "${worker.name}"? This cannot be undone.`)) {
      await deleteWorker(worker.id);
      await loadWorkers();
    }
  };

  const openAdd = () => {
    setEditingWorker(null);
    setShowModal(true);
  };

  const openEdit = (worker: Worker) => {
    setEditingWorker(worker);
    setShowModal(true);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Workers</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            {workers.length} worker{workers.length !== 1 ? "s" : ""} registered
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-white text-sm font-medium transition-colors hover:opacity-90"
          style={{ backgroundColor: "oklch(0.42 0.11 145)" }}
          data-ocid="workers.add_button"
        >
          <span className="text-base leading-none">+</span> Add Worker
        </button>
      </div>

      {workers.length === 0 ? (
        <div
          className="bg-white rounded-xl border border-gray-200 shadow-xs p-10 text-center"
          data-ocid="workers.empty_state"
        >
          <div className="text-4xl mb-3">👷</div>
          <p className="text-gray-700 font-semibold mb-1">
            No workers added yet
          </p>
          <p className="text-gray-500 text-sm">
            Click "Add Worker" to get started
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs overflow-hidden">
          <table className="w-full text-sm" data-ocid="workers.table">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  #
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Name
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Daily Wage
                </th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {workers.map((worker, idx) => (
                <tr
                  key={worker.id}
                  className="hover:bg-gray-50/50"
                  data-ocid={`workers.item.${idx + 1}`}
                >
                  <td className="px-4 py-3 text-gray-400 text-xs">{idx + 1}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setReportWorker(worker)}
                      className="font-medium text-left hover:underline focus:outline-none"
                      style={{ color: "oklch(0.42 0.11 145)" }}
                      title="View attendance report"
                      data-ocid={`workers.name_link.${idx + 1}`}
                    >
                      {worker.name}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    ₹{worker.dailyWage.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(worker)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 border border-gray-300 hover:bg-gray-50 transition-colors"
                        data-ocid={`workers.edit_button.${idx + 1}`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(worker)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 border border-red-200 hover:bg-red-50 transition-colors"
                        data-ocid={`workers.delete_button.${idx + 1}`}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <WorkerModal
          worker={editingWorker}
          onSave={handleSave}
          onCancel={() => {
            setShowModal(false);
            setEditingWorker(null);
          }}
        />
      )}

      {reportWorker && (
        <WorkerReport
          worker={reportWorker}
          onClose={() => setReportWorker(null)}
        />
      )}
    </div>
  );
}

import { useState } from "react";

interface ExtraModalProps {
  onConfirm: (amount: number) => void;
  onCancel: () => void;
}

export default function ExtraModal({ onConfirm, onCancel }: ExtraModalProps) {
  const [amount, setAmount] = useState("");

  const handleConfirm = () => {
    const val = Number.parseFloat(amount);
    if (!Number.isNaN(val) && val >= 0) {
      onConfirm(val);
    }
  };

  const isValid = amount.length > 0 && !Number.isNaN(Number.parseFloat(amount));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      data-ocid="extra.modal"
    >
      <div className="bg-white rounded-xl border border-gray-200 shadow-lg p-6 w-80 mx-4">
        <h3 className="text-base font-semibold text-gray-900 mb-4">
          Enter Extra Amount
        </h3>
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleConfirm()}
          className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
          data-ocid="extra.input"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            data-ocid="extra.cancel_button"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!isValid}
            className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
            data-ocid="extra.confirm_button"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

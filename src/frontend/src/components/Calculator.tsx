import { useState } from "react";

function safeEvaluate(expr: string): number | null {
  const sanitized = expr.replace(/\s+/g, "");
  const tokens = sanitized.match(/([+\-*/])|(\d+(\.\d*)?)/g);
  if (!tokens) return null;

  const nums: number[] = [];
  const ops: string[] = [];

  let expectNum = true;
  for (const t of tokens) {
    if (expectNum) {
      const n = Number.parseFloat(t);
      if (Number.isNaN(n)) return null;
      nums.push(n);
      expectNum = false;
    } else {
      if (!"+-.*/".includes(t)) return null;
      ops.push(t);
      expectNum = true;
    }
  }
  if (nums.length !== ops.length + 1) return null;

  let i = 0;
  while (i < ops.length) {
    if (ops[i] === "*" || ops[i] === "/") {
      const result =
        ops[i] === "*" ? nums[i] * nums[i + 1] : nums[i] / nums[i + 1];
      nums.splice(i, 2, result);
      ops.splice(i, 1);
    } else {
      i++;
    }
  }

  let total = nums[0];
  for (let j = 0; j < ops.length; j++) {
    if (ops[j] === "+") total += nums[j + 1];
    else if (ops[j] === "-") total -= nums[j + 1];
  }

  return total;
}

export default function Calculator() {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState(false);

  const calculate = () => {
    if (!expr.trim()) return;
    const res = safeEvaluate(expr);
    if (res === null || Number.isNaN(res) || !Number.isFinite(res)) {
      setError(true);
      setResult(null);
    } else {
      setError(false);
      setResult(res);
    }
  };

  const insertExample = (ex: string) => {
    setExpr(ex);
    setResult(null);
    setError(false);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-5">
        <h2 className="text-base font-semibold text-gray-900 mb-1">
          Quick Wage Calculator
        </h2>
        <p className="text-xs text-gray-500 mb-4">
          Enter math expressions like 500 * 5 or 1200 / 2
        </p>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="calc-expr"
              className="block text-xs font-medium text-gray-600 mb-1.5"
            >
              Expression
            </label>
            <input
              id="calc-expr"
              type="text"
              value={expr}
              onChange={(e) => {
                setExpr(e.target.value);
                setError(false);
              }}
              onKeyDown={(e) => e.key === "Enter" && calculate()}
              placeholder="Enter expression e.g. 500 * 5"
              className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-600"
              data-ocid="calculator.input"
            />
          </div>

          <button
            type="button"
            onClick={calculate}
            className="w-full py-3 rounded-lg text-white font-medium text-sm transition-colors hover:opacity-90"
            style={{ backgroundColor: "oklch(0.42 0.11 145)" }}
            data-ocid="calculator.primary_button"
          >
            Calculate
          </button>

          {error && (
            <div
              className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg"
              data-ocid="calculator.error_state"
            >
              <span className="text-red-500 text-xs">⚠</span>
              <p className="text-red-600 text-xs font-medium">
                Invalid expression. Use numbers and +, -, *, / only.
              </p>
            </div>
          )}

          {result !== null && !error && (
            <div
              className="p-4 bg-green-50 border border-green-200 rounded-lg"
              data-ocid="calculator.success_state"
            >
              <p className="text-xs text-gray-500 mb-1">Result</p>
              <p className="text-2xl font-bold text-gray-900">
                ₹{result.toLocaleString("en-IN")}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          Quick Examples
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {[
            {
              label: "Multiply",
              example: "500 * 26",
              desc: "Daily wage × days",
            },
            { label: "Add", example: "500 + 250", desc: "Full + half day" },
            {
              label: "Subtract",
              example: "15000 - 2000",
              desc: "Deduct advances",
            },
            { label: "Divide", example: "600 / 2", desc: "Half day wage" },
          ].map((item) => (
            <button
              type="button"
              key={item.label}
              onClick={() => insertExample(item.example)}
              className="text-left p-3 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50/50 transition-colors"
              data-ocid="calculator.secondary_button"
            >
              <p className="text-xs font-semibold text-gray-700">
                {item.label}
              </p>
              <p className="text-xs text-green-700 font-mono mt-0.5">
                {item.example}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

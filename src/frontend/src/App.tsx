import { useState } from "react";
import Calculator from "./components/Calculator";
import Dashboard from "./components/Dashboard";
import Workers from "./components/Workers";

type Tab = "dashboard" | "workers" | "calculator";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: "📋" },
  { id: "workers", label: "Workers", icon: "👷" },
  { id: "calculator", label: "Calculator", icon: "🔢" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Sticky Header */}
      <header
        className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs"
        data-ocid="app.panel"
      >
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center h-14">
            <div className="flex items-center gap-2">
              <span className="text-xl">🌿</span>
              <span className="font-bold text-gray-900 text-base tracking-tight">
                FarmWages
              </span>
            </div>
            <nav
              className="ml-auto flex items-center gap-1"
              data-ocid="app.tab"
            >
              {TABS.map((tab) => (
                <button
                  type="button"
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? "text-white"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                  style={
                    activeTab === tab.id
                      ? { backgroundColor: "oklch(0.42 0.11 145)" }
                      : {}
                  }
                  data-ocid={`app.${tab.id}.link`}
                >
                  <span className="hidden sm:inline">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5">
        {activeTab === "dashboard" && (
          <Dashboard onGoToWorkers={() => setActiveTab("workers")} />
        )}
        {activeTab === "workers" && <Workers />}
        {activeTab === "calculator" && <Calculator />}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-4 text-center">
        <p className="text-xs text-gray-400">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-gray-600 transition-colors"
          >
            Built with ❤ using caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}

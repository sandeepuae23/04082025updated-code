import { useState } from "react";
import { cn } from "@/lib/utils";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: "fas fa-chart-line", active: true },
  { id: "connections", label: "Connections", icon: "fas fa-plug" },
  { id: "field-mapping", label: "Field Mapping", icon: "fas fa-project-diagram" },
  { id: "testing", label: "Testing Lab", icon: "fas fa-flask" },
  { id: "migrations", label: "Migrations", icon: "fas fa-cogs" },
  { id: "monitoring", label: "Monitoring", icon: "fas fa-chart-bar" },
];

export function Sidebar() {
  const [activeItem, setActiveItem] = useState("dashboard");

  return (
    <div className="flex-shrink-0 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 shadow-lg">
      <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">
          <i className="fas fa-database mr-2 text-primary"></i>
          Migration Tool
        </h1>
      </div>
      <nav className="mt-8 px-4">
        <div className="space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveItem(item.id)}
              className={cn(
                "w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                activeItem === item.id
                  ? "bg-blue-50 dark:bg-blue-900 text-primary border-r-4 border-primary"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white"
              )}
            >
              <i className={cn(item.icon, "mr-3")}></i>
              {item.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
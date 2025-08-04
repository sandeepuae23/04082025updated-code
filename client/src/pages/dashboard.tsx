import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { DashboardTabs } from "@/components/dashboard-tabs";
import type { SystemMetrics } from "@shared/schema";

export default function Dashboard() {
  const { data: metrics, isLoading } = useQuery<SystemMetrics>({
    queryKey: ["/api/dashboard/metrics"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Migration Dashboard</h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">Monitor and manage your data migrations</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600 dark:text-gray-400">All Systems Operational</span>
              </div>
              <button className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                <i className="fas fa-play mr-2"></i>
                New Migration
              </button>
            </div>
          </div>
        </header>
        <DashboardTabs metrics={metrics} />
      </div>
    </div>
  );
}

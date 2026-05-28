// components/layout/DashboardLayout.tsx
import Sidebar from "./Sidebar";
import Header from "./Header";

type Props = {
  children: React.ReactNode;
  noPadding?: boolean;
};

const DashboardLayout = ({ children, noPadding = false }: Props) => {
  return (
    <div className="min-h-screen md:h-screen flex flex-col overflow-hidden bg-white dark:bg-dark-bg">
      {/* HEADER */}
      <Header />

      {/* BODY */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* SIDEBAR */}
        <Sidebar />

        {/* MAIN CONTENT */}
        <main
          className={`flex-1 min-w-0 overflow-auto flex flex-col ${
            noPadding
              ? "bg-white dark:bg-dark-bg pb-16 md:pb-0"
              : "p-3 sm:p-4 md:p-6 pb-20 md:pb-6 bg-[#edf4f6] dark:bg-dark-bg"
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

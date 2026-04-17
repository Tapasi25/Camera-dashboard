// components/layout/DashboardLayout.tsx
import Sidebar from "./Sidebar";
import Header from "./Header";

type Props = {
  children: React.ReactNode;
  noPadding?: boolean;
};

const DashboardLayout = ({ children, noPadding = false }: Props) => {
  return (
    <div className="h-screen flex flex-col overflow-hidden bg-white dark:bg-dark-bg">
      {/* HEADER */}
      <Header />

      {/* BODY */}
      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR */}
        <Sidebar />

        {/* MAIN CONTENT */}
        <main
          className={`flex-1 overflow-auto flex flex-col ${
            noPadding
              ? "bg-white dark:bg-dark-bg"
              : "p-6 bg-[#edf4f6] dark:bg-dark-bg"
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;

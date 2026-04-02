import { NavLink } from "react-router-dom";

const Sidebar = () => {
  return (
    <div className="w-16 h-screen bg-white shadow flex flex-col items-center py-4">
      <div className="mb-6 text-xl font-bold">📷</div>

      <NavLink to="/" className="mb-6 text-gray-600 hover:text-blue-500">
        🏠
      </NavLink>

      <NavLink to="/dashboard" className="mb-6 text-gray-600 hover:text-blue-500">
        📊
      </NavLink>

      <NavLink to="/settings" className="text-gray-600 hover:text-blue-500">
        ⚙️
      </NavLink>
    </div>
  );
};

export default Sidebar;
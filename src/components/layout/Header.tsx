const Header = () => {
  return (
    <div className="h-16 bg-white shadow flex items-center justify-between px-6">
      <h1 className="text-lg font-semibold">Camera Dashboard</h1>

      <div className="flex items-center gap-4">
        <button className="bg-blue-500 text-white px-3 py-1 rounded">
          Quick Actions
        </button>
        <span>🔔</span>
        <span>👤</span>
      </div>
    </div>
  );
};

export default Header;
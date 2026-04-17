// components/Header.tsx

import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  IconCamera, IconBolt, IconBell, IconChevronDown,
  IconUser, IconLogout, IconMail, IconSun, IconMoon,
} from "@tabler/icons-react";
import { getProfile } from "@/api/auth";
import { clearToken } from "@/api/api";
import { useTheme } from "@/context/ThemeContext";

const Header = () => {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [user, setUser] = useState<CustomerView | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch profile once on mount
  useEffect(() => {
    getProfile().then(setUser).catch(() => null);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = () => {
    clearToken();
    setDropdownOpen(false);
    navigate("/login");
  };

  return (
    <header className="h-12 w-full border-b bg-white dark:bg-dark-nav dark:border-dark-border flex items-center justify-between px-2">

      {/* LEFT SIDE */}
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#465FFF] to-[#073D93] flex items-center justify-center">
          <IconCamera className="text-white" size={24} stroke={1.5} />
        </div>
        <h1 className="text-xl font-semibold text-[#161950] dark:text-white">Camera</h1>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex items-center gap-6">

        {/* Quick Actions */}
        <div className="flex items-center gap-2 text-sm cursor-pointer text-[#161950] dark:text-gray-200 hover:opacity-80">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#465FFF] to-[#073D93] flex items-center justify-center">
            <IconBolt className="text-white" size={20} stroke={1.5} />
          </div>
          <div className="hidden md:flex items-center gap-2 text-sm font-medium">
            <span>Quick Actions</span>
            <div className="h-3.5 w-3.5 flex items-center justify-center border-[1.5px] border-current rounded-[5px]">
              <IconChevronDown size={8} stroke={4} />
            </div>
          </div>
        </div>

        {/* Dark / Light toggle — matches icon button style */}
        <button
          onClick={toggleTheme}
          className="relative cursor-pointer text-[#161950] dark:text-gray-300 hover:opacity-70 transition-opacity"
          title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark
            ? <IconSun size={24} stroke={1.5} />
            : <IconMoon size={24} stroke={1.5} />
          }
        </button>

        {/* Notification */}
        <div className="relative cursor-pointer">
          <IconBell className="text-[#161950] dark:text-gray-300 hover:opacity-70" size={24} stroke={1.5} />
          <span className="absolute -top-1 -right-1 h-4 w-4 bg-green-500 text-white text-[10px] flex items-center justify-center rounded-full">
            2
          </span>
        </div>

        {/* Profile */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setDropdownOpen((v) => !v)}
            className="h-8 w-8 rounded-full bg-gradient-to-br from-[#465FFF] to-[#073D93] flex items-center justify-center hover:opacity-90 transition-opacity"
          >
            <IconUser className="text-white" size={20} stroke={1.5} />
          </button>

          {/* Dropdown */}
          {dropdownOpen && (
            <div className="absolute right-0 top-10 w-56 bg-white dark:bg-dark-card rounded-xl shadow-lg border border-gray-100 dark:border-dark-border py-2 z-50">

              {/* User info */}
              <div className="px-4 py-2 border-b border-gray-100 dark:border-dark-border mb-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#465FFF] to-[#073D93] flex items-center justify-center shrink-0">
                    <IconUser className="text-white" size={16} stroke={1.5} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#161950] dark:text-white truncate">{user?.name ?? "—"}</p>
                    <div className="flex items-center gap-1 text-xs text-gray-400 dark:text-gray-500">
                      <IconMail size={11} stroke={1.5} />
                      <span className="truncate">{user?.user_email ?? "—"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
              >
                <IconLogout size={16} stroke={1.5} />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};

export default Header;

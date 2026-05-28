// components/Header.tsx

import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  IconCamera, IconBolt, IconChevronDown,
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
    <header className="h-14 md:h-12 w-full border-b bg-white dark:bg-dark-nav dark:border-dark-border flex items-center justify-between gap-3 px-3 md:px-2">

      
      <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
        <div className="h-9 w-9 shrink-0 rounded-xl bg-[#161950] flex items-center justify-center">
          <IconCamera className="text-white" size={22} stroke={1.5} />
        </div>
        <h1 className="truncate text-lg md:text-xl font-semibold text-[#161950] dark:text-white">Camera</h1>
      </div>    
    </header>
  );
};

export default Header;

import {
  IconChevronDown,
  IconHome,

} from "@tabler/icons-react";
import type { ComponentType } from "react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

type NavItem = {
  id: string;
  label: string;
  path: string;
  icon: ComponentType<{
    size?: number;
    stroke?: number;
    className?: string;
  }>;
  children?: {
    label: string;
    path: string;
  }[];
};

const navItems: NavItem[] = [
  {
    id: "home",
    label: "Home",
    path: "/dashboard",
    icon: IconHome,
    children: [
      {
        label: "Dashboard",
        path: "/dashboard",
      },
      {
        label: "Track",
        path: "/track",
      },
    ],
  },

];

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [expanded, setExpanded] = useState(false);

  const [openMenu, setOpenMenu] = useState<string | null>("home");

  const isActive = (item: NavItem) => {
  if (item.id === "home") {
    return (
      location.pathname.startsWith("/dashboard") ||
      location.pathname.startsWith("/track")
    );
  }

  return false;
};

  // SUBMENU CLICK
  const handleDesktopClick = (item: NavItem) => {
    if (item.children?.length) {
      setOpenMenu((current) =>
        current === item.id ? null : item.id
      );
    } else {
      navigate(item.path);
    }
  };

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        className={`
          hidden md:flex shrink-0 flex-col border-r border-gray-100 bg-white py-4
          dark:border-dark-border dark:bg-dark-nav
          transition-all duration-300 ease-out
          ${expanded ? "w-56 px-3" : "w-14 px-2"}
        `}
      >
        <nav className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            const open = openMenu === item.id;

            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => handleDesktopClick(item)}
                  className={`
                    flex h-11 w-full items-center rounded-lg transition-all
                    ${expanded ? "justify-between px-3" : "justify-center"}
                    ${
                      active
                        ? "bg-[#161950] text-white shadow-sm"
                        : "text-[#161950] hover:bg-gray-100"
                    }
                  `}
                >
                  <span
                    className={`flex items-center ${
                      expanded ? "gap-3" : ""
                    }`}
                  >
                    <Icon size={20} stroke={1.7} />

                    {expanded && (
                      <span className="text-sm font-medium">
                        {item.label}
                      </span>
                    )}
                  </span>

                  {expanded && item.children?.length && (
                    <IconChevronDown
                      size={16}
                      stroke={1.7}
                      className={`transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </button>

                {/* SUB MENU */}
                {expanded && open && item.children?.length && (
                  <div className="mt-1 space-y-1 pl-6">
                    {item.children.map((child) => {
                      const childActive =
                        location.pathname === child.path;

                      return (
                        <button
                          key={child.label}
                          type="button"
                          onClick={() => navigate(child.path)}
                          className={`
                    flex w-full items-center rounded-md px-2 py-1.5 text-left text-[13px] transition-all
                            ${
                              childActive
                                ? "bg-blue-50 font-semibold text-[#161950]"
                                : "text-gray-500 hover:bg-gray-50 hover:text-[#161950]"
                            }
                          `}
                        >
                          {child.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* MOBILE BOTTOM NAV */}
      <nav
        className="
          fixed inset-x-0 bottom-0 z-40
          grid h-16 grid-cols-2
          border-t border-gray-100
          bg-white px-2 pb-1 pt-1.5
          shadow-[0_-8px_24px_rgba(15,23,42,0.08)]
          md:hidden
        "
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.path)}
              className={`
                flex flex-col items-center justify-center
                gap-0.5 rounded-lg text-[11px]
                font-medium transition-all
                ${
                  active
                    ? "bg-[#161950] text-white"
                    : "text-gray-500 hover:bg-gray-50"
                }
              `}
            >
              <Icon size={20} stroke={1.7} />

              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};

export default Sidebar;
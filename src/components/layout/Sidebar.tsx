import {
  IconHome,
  IconChartBar,
  IconSettings,
  IconChevronDown,
  IconFileInvoice,
} from "@tabler/icons-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Sidebar = () => {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const handleClick = (menu: string) => {
    setActive(menu);
    setOpenMenu(openMenu === menu ? null : menu);
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`
        bg-white dark:bg-dark-nav border-r dark:border-dark-border flex flex-col py-4 gap-2 transition-all duration-300
        ${hovered ? "w-48 px-2" : "w-14 items-center"}
      `}
    >
      {/* HOME */}
      <SidebarItem
        hovered={hovered}
        active={active === "home"}
        label="Home"
        onClick={() => handleClick("home")}
        open={openMenu === "home"}
      />
      {openMenu === "home" && hovered && (
        <DropdownItem label="Dashboard" />
      )}

      {/* REPORTS */}
      <SidebarItem
        hovered={hovered}
        active={active === "reports"}
        label="Reports"
        onClick={() => handleClick("reports")}
        open={openMenu === "reports"}
      />
      {openMenu === "reports" && hovered && (
        <DropdownItem label="Analytics" />
      )}

      {/* CHALLAN */}
      <SidebarItem
        hovered={hovered}
        active={active === "challan"}
        label="Challan"
        onClick={() => {
          handleClick("challan");
          navigate("/challan");
        }}
        open={false}
      />

      {/* SETTINGS */}
      <SidebarItem
        hovered={hovered}
        active={active === "settings"}
        label="Settings"
        onClick={() => handleClick("settings")}
        open={openMenu === "settings"}
      />
      {openMenu === "settings" && hovered && (
        <DropdownItem label="Profile" />
      )}
    </div>
  );
};

export default Sidebar;



// 🔹 Sidebar Item Component
const SidebarItem = ({
  hovered,
  active,
  label,
  onClick,
  open,
}: any) => {
  return (
    <div
      onClick={onClick}
      className={`
        flex items-center justify-between cursor-pointer transition-all
        ${hovered ? "px-2 py-2 rounded-xl" : "justify-center"}
        ${
          active
            ? "bg-gradient-to-br from-[#465FFF] to-[#073D93] text-white"
            : "text-[#161950] dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-hover"
        }
      `}
    >
      {/* LEFT */}
      <div className={`flex items-center ${hovered ? "gap-3" : ""}`}>

        {/* ICON BOX */}
        <div className="w-8 h-8 flex items-center justify-center rounded-lg">
          {label === "Home"    && <IconHome          size={20} stroke={1.5} />}
          {label === "Reports" && <IconChartBar      size={20} stroke={1.5} />}
          {label === "Challan" && <IconFileInvoice   size={20} stroke={1.5} />}
          {label === "Settings"&& <IconSettings      size={20} stroke={1.5} />}
        </div>

        {hovered && (
          <span className="text-sm font-medium">{label}</span>
        )}
      </div>

      {/* RIGHT ARROW */}
      {hovered && (
        <IconChevronDown
          size={16}
          stroke={1.5}
          className={`transition ${open ? "rotate-180" : ""}`}
        />
      )}
    </div>
  );
};



// 🔹 Dropdown Item
const DropdownItem = ({ label }: any) => {
  return (
    <div className="ml-10 px-2 py-1 text-sm text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white cursor-pointer">
      {label}
    </div>
  );
};

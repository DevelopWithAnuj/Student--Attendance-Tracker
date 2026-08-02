"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LogoutLink,
  useKindeBrowserClient,
} from "@kinde-oss/kinde-auth-nextjs";
import {
  GraduationCap,
  Hand,
  LayoutIcon,
  SettingsIcon,
  LayoutListIcon,
  PanelLeftClose,
  PanelLeft,
  BookOpen,
  GitBranch,
  Calendar,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  LogOut,
  HelpCircle,
  ActivitySquare,
} from "lucide-react";

export const menuList = [
  { id: 1, name: "Dashboard", icon: LayoutIcon, path: "/dashboard" },
  { id: 2, name: "Students", icon: GraduationCap, path: "/dashboard/students" },
  { id: 3, name: "Attendance", icon: Hand, path: "/dashboard/attendance" },
  { id: 4, name: "Settings", icon: SettingsIcon, path: "/dashboard/settings" },
  {
    id: 5,
    name: "Management",
    icon: LayoutListIcon,
    path: "/dashboard/management",
  },
];

export const menuConfig = [
  {
    group: "ACADEMICS",
    items: [
      {
        id: 1,
        name: "Dashboard",
        icon: LayoutIcon,
        path: "/dashboard",
        roles: ["admin", "faculty", "student"],
      },
      {
        id: 2,
        name: "Students",
        icon: GraduationCap,
        path: "/dashboard/students",
        roles: ["admin", "faculty"],
      },
      {
        id: 3,
        name: "Attendance",
        icon: Hand,
        path: "/dashboard/attendance",
        roles: ["admin", "faculty"],
      },
    ],
  },
  {
    group: "ADMINISTRATION",
    items: [
      {
        id: 4,
        name: "Management",
        icon: LayoutListIcon,
        roles: ["admin"],
        children: [
          { name: "Courses", path: "/dashboard/courses", icon: BookOpen },
          { name: "Branches", path: "/dashboard/branches", icon: GitBranch },
          { name: "Academic Years", path: "/dashboard/years", icon: Calendar },
        ],
      },
    ],
  },
  {
    group: "SYSTEM",
    items: [
      {
        id: 5,
        name: "Settings",
        icon: SettingsIcon,
        path: "/dashboard/settings",
        roles: ["admin"],
      },
    ],
  },
];

function SideNav({ isCollapsed, toggleSidebar, userRole = "admin" }) {
  const { user } = useKindeBrowserClient();
  const path = usePathname();

  const [openSubmenus, setOpenSubmenus] = useState({ Management: true });
  const [isProfileExpanded, setIsProfileExpanded] = useState(false);

  const toggleSubmenu = (name) => {
    setOpenSubmenus((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <aside
      className={`border-r border-slate-200 dark:border-slate-800 shadow-sm h-screen flex flex-col justify-between bg-white dark:bg-slate-950 transition-all duration-300 ease-in-out select-none relative z-20 overflow-hidden ${
        isCollapsed ? "w-20 p-3" : "w-64 p-6"
      }`}
    >
      {/* HEADER & MAIN NAVIGATION (No global sidebar scrollbar) */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar flex flex-col">
        {/* HEADER LOGO & TOGGLE */}
        <div>
          <div
            className={`flex items-center mb-4 ${
              isCollapsed
                ? "justify-center flex-col gap-4"
                : "justify-between px-2 gap-2"
            }`}
          >
            <div className="flex items-center gap-1 overflow-hidden">
              <div className="bg-primary/10 p-2 rounded-xl shrink-0">
                <Image
                  src={"/logo.svg"}
                  alt="Logo"
                  width={32}
                  height={32}
                  className="w-8 h-8"
                  priority
                />
              </div>
              {!isCollapsed && (
                <h1 className="font-black text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap transition-opacity duration-200">
                  Attendance <span className="text-primary font-black">AI</span>
                </h1>
              )}
            </div>

            <button
              onClick={toggleSidebar}
              type="button"
              aria-label={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50 shrink-0"
            >
              {isCollapsed ? (
                <PanelLeft className="w-5 h-5" />
              ) : (
                <PanelLeftClose className="w-5 h-5" />
              )}
            </button>
          </div>

          <hr className="border-slate-100 dark:border-slate-800/80 mb-6 transition-all" />
        </div>

        {/* SECTION GROUPS */}
        <div className="space-y-6">
          {menuConfig.map((section) => {
            const visibleItems = section.items.filter(
              (item) => !item.roles || item.roles.includes(userRole),
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={section.group} className="space-y-1.5">
                {!isCollapsed && (
                  <p className="px-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3 transition-opacity duration-200">
                    {section.group}
                  </p>
                )}

                {visibleItems.map((menu) => {
                  const Icon = menu.icon;
                  const hasChildren = Boolean(menu.children?.length);
                  const isSubOpen = openSubmenus[menu.name];
                  const isActive = path === menu.path;
                  const isChildActive = menu.children?.some(
                    (child) => path === child.path,
                  );

                  // NESTED MANAGEMENT DROPDOWN
                  if (hasChildren) {
                    return (
                      <div key={menu.id} className="space-y-1">
                        <button
                          onClick={() => toggleSubmenu(menu.name)}
                          title={isCollapsed ? menu.name : undefined}
                          className={`w-full flex items-center justify-between transition-all duration-300 group relative ${
                            isCollapsed
                              ? "w-11 h-11 mx-auto justify-center rounded-xl"
                              : "w-full px-4 py-3 rounded-2xl"
                          } ${
                            isChildActive
                              ? "bg-slate-100 dark:bg-slate-900 text-primary font-bold"
                              : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 font-bold hover:text-slate-900 dark:hover:text-white"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon
                              className={`h-5 w-5 shrink-0 transition-transform duration-300 group-hover:scale-110 ${
                                isChildActive
                                  ? "text-primary"
                                  : "text-slate-400 dark:text-slate-500"
                              }`}
                            />
                            {!isCollapsed && (
                              <span className="text-sm tracking-wide truncate">
                                {menu.name}
                              </span>
                            )}
                          </div>
                          {!isCollapsed && (
                            <div className="text-slate-400">
                              {isSubOpen ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </div>
                          )}
                        </button>

                        {/* SUB-ITEMS CONTAINER WITH ITS OWN LOCAL SCROLLBAR */}
                        {!isCollapsed && isSubOpen && (
                          <div className="ml-6 pl-3 border-l-2 border-slate-100 dark:border-slate-800 space-y-1 my-1 max-h-36 overflow-y-auto pr-1">
                            {menu.children.map((child) => {
                              const isSubItemActive = path === child.path;
                              const ChildIcon = child.icon;

                              return (
                                <Link href={child.path} key={child.name}>
                                  <div
                                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                                      isSubItemActive
                                        ? "bg-primary text-white shadow-md shadow-primary/20"
                                        : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-900"
                                    }`}
                                  >
                                    {ChildIcon && (
                                      <ChildIcon className="w-4 h-4 shrink-0" />
                                    )}
                                    <span className="truncate">
                                      {child.name}
                                    </span>
                                  </div>
                                </Link>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <Link
                      href={menu.path}
                      key={menu.id}
                      title={isCollapsed ? menu.name : undefined}
                    >
                      <div
                        className={`flex items-center gap-3 transition-all duration-300 group relative ${
                          isCollapsed
                            ? "w-11 h-11 mx-auto justify-center rounded-xl"
                            : "w-full px-4 py-3.5 rounded-2xl"
                        } ${
                          isActive
                            ? "bg-primary text-white shadow-lg shadow-primary/20 font-bold"
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 font-bold hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 shrink-0 transition-transform duration-300 group-hover:scale-110 ${
                            isActive
                              ? "text-white"
                              : "text-slate-400 dark:text-slate-500"
                          }`}
                        />

                        {!isCollapsed && (
                          <span className="text-sm tracking-wide truncate">
                            {menu.name}
                          </span>
                        )}

                        {isActive && !isCollapsed && (
                          <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white animate-pulse shrink-0" />
                        )}

                        {isActive && isCollapsed && (
                          <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* FOOTER SECTION */}
      <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <div className="space-y-1">
          <Link
            href="/dashboard/help"
            title={isCollapsed ? "Help & Documentation" : undefined}
            className={`flex items-center gap-3 transition-all rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 font-bold hover:text-slate-900 dark:hover:text-white ${
              isCollapsed
                ? "w-11 h-11 mx-auto justify-center"
                : "px-3 py-2 text-xs"
            }`}
          >
            <HelpCircle className="w-4 h-4 shrink-0 text-slate-400" />
            {!isCollapsed && <span className="truncate">Help & Docs</span>}
          </Link>

          <Link
            href="/dashboard/health"
            title={isCollapsed ? "System Health" : undefined}
            className={`flex items-center gap-3 transition-all rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 font-bold hover:text-slate-900 dark:hover:text-white ${
              isCollapsed
                ? "w-11 h-11 mx-auto justify-center"
                : "px-3 py-2 text-xs"
            }`}
          >
            <ActivitySquare className="w-4 h-4 shrink-0 text-slate-400" />
            {!isCollapsed && (
              <div className="flex items-center justify-between w-full">
                <span className="truncate">System Health</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
            )}
          </Link>
        </div>

        {/* PROFILE QUICK-CARD WIDGET */}
        <div className="rounded-2xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 p-2 transition-all">
          {!isCollapsed && isProfileExpanded && (
            <div className="mb-2 pb-2 border-b border-slate-200 dark:border-slate-800 space-y-1 animate-fadeIn">
              <LogoutLink className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors w-full">
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Sign Out</span>
              </LogoutLink>
            </div>
          )}

          <div
            onClick={() =>
              !isCollapsed && setIsProfileExpanded(!isProfileExpanded)
            }
            className={`flex items-center gap-3 cursor-pointer ${
              isCollapsed ? "justify-center" : "justify-between"
            }`}
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="relative shrink-0">
                {user?.picture ? (
                  <Image
                    src={user.picture}
                    alt="Profile"
                    width={36}
                    height={36}
                    className="rounded-xl border border-white dark:border-slate-950 shadow-sm w-9 h-9 object-cover"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center font-black text-primary text-xs">
                    {user?.given_name?.[0] || "U"}
                  </div>
                )}
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full" />
              </div>

              {!isCollapsed && (
                <div className="overflow-hidden transition-opacity duration-200">
                  <h2 className="text-xs font-black text-slate-900 dark:text-white truncate uppercase tracking-tighter">
                    {user?.given_name} {user?.family_name}
                  </h2>
                  <p className="text-[10px] text-slate-400 font-bold truncate tracking-tight">
                    {user?.email}
                  </p>
                </div>
              )}
            </div>

            {!isCollapsed && (
              <div className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                {isProfileExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronUp className="w-4 h-4" />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}

export default SideNav;

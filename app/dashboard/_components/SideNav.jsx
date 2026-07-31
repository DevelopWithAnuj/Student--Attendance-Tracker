"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import {
  GraduationCap,
  Hand,
  LayoutIcon,
  SettingsIcon,
  LayoutListIcon,
  PanelLeftClose,
  PanelLeft,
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

function SideNav({ isCollapsed, toggleSidebar }) {
  const { user } = useKindeBrowserClient();
  const path = usePathname();

  return (
    <aside
      className={`border-r border-slate-200 dark:border-slate-800 shadow-sm h-screen flex flex-col justify-between bg-white dark:bg-slate-950 transition-all duration-300 ease-in-out select-none relative z-20 ${
        isCollapsed ? "w-20 p-3" : "w-64 p-6"
      }`}
    >
      <div>
        {/* HEADER LOGO & TOGGLE */}
        <div
          className={`flex items-center mb-6 ${isCollapsed ? "justify-center flex-col gap-4" : "justify-between px-2 gap-2"}`}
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

        {/* DIVIDER BETWEEN HEADER & MENU LINKS */}
        <hr className="border-slate-100 dark:border-slate-800/80 mb-6 transition-all" />

        {/* MENU LINKS */}
        <div className="space-y-1.5">
          {!isCollapsed && (
            <p className="px-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3 transition-opacity duration-200">
              Main Menu
            </p>
          )}
          {menuList.map((menu) => {
            const isActive = path === menu.path;
            const Icon = menu.icon;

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
      </div>

      {/* PROFILE FOOTER */}
      <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
        <div
          className={`flex items-center gap-3 p-2 rounded-2xl bg-slate-50/50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 transition-all ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <div className="relative shrink-0">
            {user?.picture ? (
              <Image
                src={user.picture}
                alt="Profile"
                width={40}
                height={40}
                className="rounded-xl border border-white dark:border-slate-950 shadow-sm w-10 h-10 object-cover"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center font-black text-primary text-xs">
                {user?.given_name?.[0] || "U"}
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full" />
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
      </div>
    </aside>
  );
}

export default SideNav;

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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  ChevronDown,
  ChevronRight,
  LogOut,
  HelpCircle,
  ActivitySquare,
} from "lucide-react";

// Import configuration from your SideNav file
import { menuConfig } from "./SideNav";

export default function MobileSideNav({ userRole = "admin", user: propUser }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [openSubmenus, setOpenSubmenus] = useState({
    Management: true,
  });

  const { user: clientUser } = useKindeBrowserClient();
  const user = propUser || clientUser;

  const toggleSubmenu = (name) => {
    setOpenSubmenus((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Open Mobile Navigation"
          className="flex items-center gap-3 cursor-pointer group focus:outline-none"
        >
          <div className="relative">
            {user?.picture ? (
              <Image
                src={user.picture}
                alt="Profile"
                width={36}
                height={36}
                className="rounded-xl border-2 border-white dark:border-slate-900 shadow-md group-hover:scale-105 transition-transform object-cover"
              />
            ) : (
              <div className="w-9 h-9 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20 shadow-inner">
                <span className="text-primary font-black text-xs uppercase">
                  {user?.given_name?.[0] || "U"}
                </span>
              </div>
            )}
            <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full" />
          </div>
        </button>
      </PopoverTrigger>

      <PopoverContent
        side="bottom"
        align="start"
        className="w-[300px] p-0 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden mt-2 bg-white dark:bg-slate-950 z-50"
      >
        {/* HEADER */}
        <div className="p-5 bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary/10 p-1.5 rounded-xl shrink-0">
              <Image
                src="/logo.svg"
                alt="Logo"
                width={24}
                height={24}
                className="w-6 h-6"
              />
            </div>
            <h1 className="font-black text-base tracking-tight text-slate-900 dark:text-white">
              Attendance <span className="text-primary font-black">AI</span>
            </h1>
          </div>
        </div>

        {/* NAVIGATION LIST */}
        <div className="p-4 space-y-5 max-h-[60vh] overflow-y-auto overflow-x-hidden no-scrollbar">
          {menuConfig.map((section) => {
            const visibleItems = section.items.filter(
              (item) => !item.roles || item.roles.includes(userRole),
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={section.group} className="space-y-1.5">
                <p className="px-3 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2">
                  {section.group}
                </p>

                {visibleItems.map((menu) => {
                  const Icon = menu.icon;
                  const hasChildren = Boolean(menu.children?.length);
                  const isSubOpen = openSubmenus[menu.name];
                  const isActive = path === menu.path;
                  const isChildActive = menu.children?.some(
                    (child) => path === child.path,
                  );

                  // NESTED SUBMENU ITEM
                  if (hasChildren) {
                    return (
                      <div key={menu.id} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => toggleSubmenu(menu.name)}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-all duration-200 ${
                            isChildActive
                              ? "bg-slate-100 dark:bg-slate-900 text-primary font-bold"
                              : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 font-bold"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                isChildActive
                                  ? "text-primary"
                                  : "text-slate-400"
                              }`}
                            />
                            <span className="text-xs tracking-wide truncate">
                              {menu.name}
                            </span>
                          </div>
                          <div className="text-slate-400">
                            {isSubOpen ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                          </div>
                        </button>

                        {/* SUB-CHILDREN */}
                        {isSubOpen && (
                          <div className="ml-5 pl-2.5 border-l-2 border-slate-100 dark:border-slate-800 space-y-1 my-1">
                            {menu.children?.map((child) => {
                              const isSubItemActive = path === child.path;
                              const ChildIcon = child.icon;

                              return (
                                <Link
                                  href={child.path}
                                  key={child.name}
                                  onClick={() => setOpen(false)}
                                >
                                  <div
                                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                                      isSubItemActive
                                        ? "bg-primary text-white shadow-md shadow-primary/20"
                                        : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900"
                                    }`}
                                  >
                                    {ChildIcon && (
                                      <ChildIcon className="w-3.5 h-3.5 shrink-0" />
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

                  // SINGLE MENU ITEM
                  return (
                    <Link
                      href={menu.path || "#"}
                      key={menu.id}
                      onClick={() => setOpen(false)}
                    >
                      <div
                        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all duration-200 ${
                          isActive
                            ? "bg-primary text-white shadow-lg shadow-primary/20 font-bold"
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 font-bold"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? "text-white" : "text-slate-400"
                          }`}
                        />
                        <span className="text-xs tracking-wide truncate">
                          {menu.name}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            );
          })}

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
            <Link
              href="/dashboard/help"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
            >
              <HelpCircle className="w-4 h-4 text-slate-400" />
              <span>Help & Docs</span>
            </Link>

            <Link
              href="/dashboard/health"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all"
            >
              <div className="flex items-center gap-3">
                <ActivitySquare className="w-4 h-4 text-slate-400" />
                <span>System Health</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </Link>
          </div>
        </div>

        {/* PROFILE & LOGOUT FOOTER */}
        {user && (
          <div className="p-4 bg-slate-50/80 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center font-black text-primary text-xs shrink-0">
                  {user?.given_name?.[0] || "U"}
                </div>
                <div className="overflow-hidden">
                  <h2 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {user?.given_name} {user?.family_name}
                  </h2>
                  <p className="text-[10px] text-slate-400 truncate font-semibold">
                    {user?.email}
                  </p>
                </div>
              </div>
            </div>

            <LogoutLink
              onClick={() => setOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-rose-600 dark:text-rose-400 font-bold text-xs uppercase tracking-wider hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-all border border-rose-200/50 dark:border-rose-900/30"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </LogoutLink>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

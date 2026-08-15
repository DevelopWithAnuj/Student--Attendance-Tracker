"use client";

import React, { useState, useEffect } from "react";
import SideNav from "./_components/SideNav";
import Header from "./_components/Header";
import { NotificationProvider } from "../_context/NotificationContext";
import GlobalApi from "../_services/GlobalApi";

const Layout = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  const [userRole, setUserRole] = useState("student");

  // Lazy Initialization: Function executes once on client mount
  const [isCollapsed, setIsCollapsed] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("sidebar_collapsed");
      return saved !== null ? JSON.parse(saved) : false;
    }
    return false;
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    GlobalApi.GetCurrentUser()
      .then((response) => {
        setUserRole(response.data?.result?.role || "student");
      })
      .catch(() => {
        setUserRole("student");
      });
  }, []);

  const toggleSidebar = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("sidebar_collapsed", JSON.stringify(next));
      return next;
    });
  };

  return (
    <NotificationProvider>
      <div className="min-h-screen bg-slate-50/30 dark:bg-slate-950">
        {/* Dynamic Sidebar Container */}
        <div
          className={`fixed hidden md:block h-full z-50 transition-all duration-300 ease-in-out ${
            mounted && isCollapsed ? "w-20" : "w-64"
          }`}
        >
          <SideNav
            isCollapsed={mounted ? isCollapsed : false}
            toggleSidebar={toggleSidebar}
            userRole={userRole}
          />
        </div>

        {/* Dynamic Main Body Content */}
        <div
          className={`flex flex-col min-h-screen transition-all duration-300 ease-in-out ${
            mounted && isCollapsed ? "md:ml-20" : "md:ml-64"
          }`}
        >
          <Header userRole={userRole} />
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </NotificationProvider>
  );
};

export default Layout;

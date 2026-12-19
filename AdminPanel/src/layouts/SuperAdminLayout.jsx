import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import SuperAdminSidebar from "../pages/super-admin/components/SuperAdminSidebar";
import SuperAdminHeader from "../pages/super-admin/components/SuperAdminHeader";

function SuperAdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-surface">

            {/* SIDEBAR */}
            <SuperAdminSidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

            {/* MAIN CONTENT */}
            <main className="min-h-screen lg:ml-70">

                {/* HEADER */}
                <SuperAdminHeader setSidebarOpen={setSidebarOpen} />

                {/* PAGE CONTENT */}
                <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
                    <Outlet />
                </div>

            </main>
        </div>
    );
}

export default SuperAdminLayout;
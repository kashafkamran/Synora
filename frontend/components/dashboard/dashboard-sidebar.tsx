"use client";

import { useRouter, usePathname } from "next/navigation";
import { Home, LayoutGrid, BarChart3 } from "lucide-react";
import { Tooltip as UITooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { SynoraLogo } from "./dashboard-logo";

function SidebarButton({ icon: Icon, label, active = false, onClick }: { icon: React.ElementType; label: string; active?: boolean; onClick?: () => void }) {
  return (
    <UITooltip>
      <TooltipTrigger onClick={onClick} className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 ${active ? "bg-gradient-to-br from-purple-500/30 to-purple-600/20 border border-purple-500/40 text-purple-300 shadow-lg shadow-purple-500/20" : "text-slate-500 hover:bg-white/5 hover:text-slate-300"}`}>
        <Icon className="w-5 h-5" />
      </TooltipTrigger>
      <TooltipContent side="right" className="bg-[#0a0a14] border-white/10 text-white">{label}</TooltipContent>
    </UITooltip>
  );
}

export function DashboardSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <aside className="hidden md:flex fixed left-0 top-0 h-screen w-16 bg-[#0a0a14] border-r border-white/5 z-40 flex-col items-center justify-between py-6">
      <div className="flex flex-col gap-3">
        <SidebarButton icon={Home} label="Home" active={pathname === "/"} onClick={() => router.push("/")} />
        <SidebarButton icon={BarChart3} label="Training" active={pathname === "/training"} onClick={() => router.push("/training")} />
        <SidebarButton icon={LayoutGrid} label="Results" active={pathname === "/dashboard"} onClick={() => router.push("/dashboard")} />
      </div>
      <SynoraLogo size={28} />
    </aside>
  );
}

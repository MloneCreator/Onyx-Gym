import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  Users, 
  CreditCard, 
  Settings, 
  Dumbbell,
  LogOut,
  ChevronRight,
  MessageSquare
} from "lucide-react";

import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";

const menuItems = [
  { icon: LayoutDashboard, label: "Visão Geral", path: "/dashboard" },
  { icon: Users, label: "Alunos", path: "/dashboard/students" },
  { icon: MessageSquare, label: "Mensagens", path: "/dashboard/messages" },
  { icon: CreditCard, label: "Pagamentos", path: "/dashboard/payments" },
  { icon: Dumbbell, label: "Planos", path: "/dashboard/plans" },
  { icon: Settings, label: "Configurações", path: "/dashboard/settings" },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <aside className="w-64 bg-[#1C1C1E] border-r border-[#2C2C2E] flex flex-col h-[calc(100vh-64px)] sticky top-16">
      <div className="p-6">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#8E8E93] mb-6">Menu Administrativo</p>
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center justify-between px-4 py-3 text-sm font-bold uppercase tracking-wider transition-all group",
                  isActive 
                    ? "bg-[#CCFF00] text-black" 
                    : "text-[#8E8E93] hover:text-white hover:bg-[#2C2C2E]"
                )}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={cn("h-4 w-4", isActive ? "text-black" : "text-[#CCFF00]")} />
                  {item.label}
                </div>
                {isActive && <ChevronRight className="h-4 w-4" />}
              </Link>
            );
          })}
        </nav>
      </div>
      
      <div className="mt-auto p-6 border-t border-[#2C2C2E]">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 text-sm font-bold uppercase tracking-wider text-red-500 hover:bg-red-500/10 w-full transition-all"
        >
          <LogOut className="h-4 w-4" />
          Sair
        </button>
      </div>
    </aside>
  );
}

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Dumbbell, LayoutDashboard, CreditCard, MessageSquare, Dumbbell as WorkoutIcon, LogOut, User as UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/AuthProvider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LoginModal } from "./LoginModal";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, isAdmin, signOut } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleLogout = () => {
    toast.info("A terminar sessão...");
    
    // Dispara o logout mas não fica à espera infinitamente caso a internet falhe
    signOut().catch(console.error);
    
    // Força a limpeza rápida da cache do Supabase estancada
    setTimeout(() => {
      localStorage.clear();
      window.location.href = "/";
    }, 400);
  };

  const navItems = [
    { name: "Home", path: "/", icon: Dumbbell },
    { name: "Planos", path: "/plans", icon: CreditCard },
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, hidden: !isAdmin },
    { name: "Portal Aluno", path: "/student", icon: WorkoutIcon, hidden: isAdmin === true || !user },
    { name: "Contato", path: "/contact", icon: MessageSquare },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[#2C2C2E] bg-[#0F0F10]/95 backdrop-blur supports-[backdrop-filter]:bg-[#0F0F10]/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-black text-xl tracking-tighter uppercase">
          ONYX<span className="text-[#CCFF00]">ACADEMY</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navItems.filter(item => !item.hidden).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "text-xs font-bold uppercase tracking-widest transition-colors hover:text-[#CCFF00] flex items-center gap-2",
                location.pathname === item.path ? "text-[#CCFF00]" : "text-[#8E8E93]"
              )}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {!user ? (
            <>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setIsLoginModalOpen(true)}
                className="border-[#2C2C2E] text-xs font-bold uppercase tracking-wider hover:bg-[#2C2C2E]"
              >
                Entrar
              </Button>
              <Button 
                size="sm" 
                onClick={() => setIsLoginModalOpen(true)}
                className="bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 text-xs font-bold uppercase tracking-wider"
              >
                Começar
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <Link 
                to={isAdmin ? "/dashboard/settings" : "/student/profile"}
                className="transition-transform hover:scale-105 active:scale-95"
                title="Meu Perfil"
              >
                <Avatar className="h-8 w-8 rounded-none border border-[#2C2C2E] hover:border-[#CCFF00] transition-colors">
                  <AvatarImage src={profile?.photo_url || ""} alt={profile?.display_name || ""} />
                  <AvatarFallback className="bg-[#1C1C1E] text-[#CCFF00] font-bold">
                    {profile?.display_name?.charAt(0) || user?.email?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
              </Link>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                className="hidden sm:flex text-[#8E8E93] hover:text-red-500 font-bold uppercase text-[10px] tracking-widest px-2 h-8"
              >
                <LogOut className="h-3.5 w-3.5 mr-1.5" />
                Sair
              </Button>
            </div>
          )}
        </div>
      </div>
      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </nav>
  );
}

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "./AuthProvider";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function LoginModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await signInWithEmail(email, password);
        if (error) {
           if (error.message === "Invalid login credentials") {
               throw new Error("Credenciais inválidas. Verifique o seu email e senha, ou confirme o email se acabou de se registar.");
           } else if (error.message.includes("Email not confirmed")) {
               throw new Error("Por favor, confirme o seu endereço de email antes de fazer login.");
           }
           throw error;
        }
        toast.success("Login efetuado com sucesso!");
        onClose();
      } else {
        const { error } = await signUpWithEmail(email, password, name);
        if (error) throw error;
        toast.success("Conta criada! Confirme o seu email ou faça login.");
        setIsLogin(true);
      }
    } catch (error: any) {
      toast.error(error.message || "Ocorreu um erro.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px] bg-[#1C1C1E] border-[#2C2C2E] text-white rounded-none">
        <DialogHeader>
          <DialogTitle className="text-xl font-black uppercase tracking-tighter">
            {isLogin ? "Entrar na Plataforma" : "Criar Nova Conta"}
          </DialogTitle>
          <DialogDescription className="text-xs text-[#8E8E93] uppercase tracking-widest font-bold">
            {isLogin ? "Bem-vindo(a) de volta à Onyx Academy" : "Registe-se para começar o seu treino"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          {!isLogin && (
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Nome Completo</Label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]"
                placeholder="Ex: João Silva"
              />
            </div>
          )}
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Email</Label>
            <Input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]"
              placeholder="seu@email.com"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Senha</Label>
            <Input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]"
              placeholder="••••••••"
            />
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none font-bold uppercase tracking-wider"
          >
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : (isLogin ? "Entrar" : "Criar Conta")}
          </Button>
        </form>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-[#2C2C2E]" />
          </div>
          <div className="relative flex justify-center text-xs text-uppercase">
            <span className="bg-[#1C1C1E] px-2 text-[#8E8E93] text-[10px] font-bold uppercase tracking-widest">Ou continue com</span>
          </div>
        </div>

        <Button 
          type="button" 
          variant="outline" 
          onClick={signInWithGoogle}
          className="w-full border-[#2C2C2E] bg-[#0F0F10] hover:bg-[#2C2C2E] rounded-none font-bold uppercase tracking-wider text-xs"
        >
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Conta Google
        </Button>

        <div className="text-center mt-4">
          <button 
            type="button" 
            onClick={() => setIsLogin(!isLogin)}
            className="text-[10px] text-[#8E8E93] hover:text-white uppercase tracking-widest font-bold"
          >
            {isLogin ? "Não tem conta? Registe-se" : "Já tem conta? Entre"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

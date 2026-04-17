import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, MapPin, MessageSquare, Send } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { Link } from "react-router-dom";

export default function Contact() {
  const { user, isAdmin } = useAuth();

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em]">Suporte Onyx</p>
        <h1 className="text-4xl font-black uppercase tracking-tighter">Entre em Contato</h1>
        <p className="text-[#8E8E93] max-w-md mx-auto">Estamos aqui para ajudar você a atingir sua melhor forma física.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="space-y-6">
          <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6 space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-[#CCFF00]/10 flex items-center justify-center">
                <Mail className="h-5 w-5 text-[#CCFF00]" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Email</p>
                <p className="text-sm font-bold">suporte@onyxacademy.ao</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-[#CCFF00]/10 flex items-center justify-center">
                <Phone className="h-5 w-5 text-[#CCFF00]" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Telefone</p>
                <p className="text-sm font-bold">+244 923 000 000</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-[#CCFF00]/10 flex items-center justify-center">
                <MapPin className="h-5 w-5 text-[#CCFF00]" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Localização</p>
                <p className="text-sm font-bold">Luanda, Angola</p>
              </div>
            </div>
          </Card>

          {user && (
            <Card className="bg-[#CCFF00] border-none rounded-none p-6 space-y-4 text-black">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-6 w-6" />
                <h3 className="text-lg font-black uppercase tracking-tight">Chat Direto</h3>
              </div>
              <p className="text-xs font-bold uppercase leading-relaxed">
                Como aluno, você tem acesso ao chat direto com seu instrutor.
              </p>
              <Button 
                variant="outline" 
                className="w-full border-black text-black hover:bg-black hover:text-[#CCFF00] rounded-none font-bold uppercase tracking-wider text-xs"
                asChild
              >
                <Link to={isAdmin ? "/dashboard/messages" : "/student/contact"}>Abrir Chat</Link>
              </Button>
            </Card>
          )}
        </div>

        <Card className="md:col-span-2 bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8">
          <h3 className="text-xl font-black uppercase tracking-tighter mb-6">Envie uma Mensagem</h3>
          <form className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Nome Completo</label>
                <Input placeholder="Seu nome" className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Email</label>
                <Input type="email" placeholder="seu@email.com" className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Assunto</label>
              <Input placeholder="Como podemos ajudar?" className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Mensagem</label>
              <Textarea placeholder="Descreva sua dúvida ou sugestão..." className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00] min-h-[150px]" />
            </div>
            <Button className="w-full bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none font-bold uppercase tracking-wider">
              <Send className="mr-2 h-4 w-4" />
              Enviar Mensagem
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

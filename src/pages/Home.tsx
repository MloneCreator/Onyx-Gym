import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Users, TrendingUp, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      <section className="text-center space-y-6 py-12">
        <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em] mb-2">Dashboard Administrativo</p>
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase">
          ONYX <span className="text-[#CCFF00] italic">ACADEMY</span>
        </h1>
        <p className="text-lg text-[#8E8E93] max-w-[600px] mx-auto font-medium">
          Gestão de elite para academias em Angola. Mensalidades, treinos com IA e controle total.
        </p>
        <div className="flex justify-center gap-4 pt-4">
          <Link 
            to="/plans" 
            className={cn(
              buttonVariants({ size: "lg" }),
              "bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none px-10 font-bold uppercase tracking-wider"
            )}
          >
            Ver Planos
          </Link>
          <Link 
            to="/workout" 
            className={cn(
              buttonVariants({ size: "lg", variant: "outline" }),
              "border-[#2C2C2E] rounded-none px-10 font-bold uppercase tracking-wider hover:bg-[#1C1C1E]"
            )}
          >
            Gerador IA
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8 hover:border-[#CCFF00]/50 transition-all group">
          <Zap className="h-8 w-8 text-[#CCFF00] mb-6 group-hover:scale-110 transition-transform" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#8E8E93] mb-2">Tecnologia</h3>
          <CardTitle className="text-xl font-bold mb-2 uppercase">Treinos com IA</CardTitle>
          <p className="text-sm text-[#8E8E93]">Planilhas de alta performance baseadas em biometria avançada.</p>
        </Card>

        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8 hover:border-[#CCFF00]/50 transition-all group">
          <TrendingUp className="h-8 w-8 text-[#CCFF00] mb-6 group-hover:scale-110 transition-transform" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#8E8E93] mb-2">Financeiro</h3>
          <CardTitle className="text-xl font-bold mb-2 uppercase">Gestão de Mensalidades</CardTitle>
          <p className="text-sm text-[#8E8E93]">Controle rigoroso via Multicaixa Express e Transferências.</p>
        </Card>

        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8 hover:border-[#CCFF00]/50 transition-all group">
          <Users className="h-8 w-8 text-[#CCFF00] mb-6 group-hover:scale-110 transition-transform" />
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#8E8E93] mb-2">Comunidade</h3>
          <CardTitle className="text-xl font-bold mb-2 uppercase">Portal do Aluno</CardTitle>
          <p className="text-sm text-[#8E8E93]">Conexão direta e instantânea entre alunos e instrutores.</p>
        </Card>
      </div>

      {/* Social Proof / Stats */}
      <section className="bg-[#1C1C1E] border border-[#2C2C2E] p-12 text-center">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="space-y-2">
            <h3 className="text-4xl font-black text-[#CCFF00]">500+</h3>
            <p className="text-xs font-bold uppercase tracking-widest text-[#8E8E93]">Alunos Ativos</p>
          </div>
          <div className="space-y-2">
            <h3 className="text-4xl font-black text-[#CCFF00]">15+</h3>
            <p className="text-xs font-bold uppercase tracking-widest text-[#8E8E93]">Instrutores</p>
          </div>
          <div className="space-y-2">
            <h3 className="text-4xl font-black text-[#CCFF00]">98%</h3>
            <p className="text-xs font-bold uppercase tracking-widest text-[#8E8E93]">Satisfação</p>
          </div>
          <div className="space-y-2">
            <h3 className="text-4xl font-black text-[#CCFF00]">24/7</h3>
            <p className="text-xs font-bold uppercase tracking-widest text-[#8E8E93]">Suporte</p>
          </div>
        </div>
      </section>
    </div>
  );
}

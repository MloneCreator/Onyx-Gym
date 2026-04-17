import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dumbbell, Calendar, Trophy, Zap, ArrowRight, AlertCircle, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabase";

export default function StudentOverview() {
  const { user, profile } = useAuth();
  const [daysRemaining, setDaysRemaining] = useState<number | null>(null);
  
  useEffect(() => {
    if (!user) return;

    const fetchLatestPayment = async () => {
      const { data } = await supabase
        .from('payments')
        .select('date')
        .eq('student_id', user.id)
        .eq('status', 'Concluído')
        .order('date', { ascending: false })
        .limit(1)
        .single();

      if (data) {
        const latestPaymentDate = new Date(data.date).getTime();
        const expirationDate = latestPaymentDate + (30 * 24 * 60 * 60 * 1000);
        const today = new Date().getTime();
        const daysLeft = Math.ceil((expirationDate - today) / (1000 * 60 * 60 * 24));
        setDaysRemaining(daysLeft);
      } else {
        setDaysRemaining(null);
      }
    };

    fetchLatestPayment();
  }, [user]);

  // Adjust display status based on dynamic dates.
  let isPending = profile?.status === 'Pendente' || !profile?.status;
  let isExpired = false;

  if (profile?.status === 'Ativo' && daysRemaining !== null && daysRemaining <= 0) {
    isExpired = true;
    isPending = true; // Treats as needing renewal
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end flex-wrap gap-4">
        <div>
          <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em] mb-2">
            Bem-vindo de volta, {profile?.display_name?.split(' ')[0] || 'Atleta'}
          </p>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Meu Painel</h1>
        </div>
        <div className="text-right">
          <p className="text-[#8E8E93] text-xs font-bold uppercase tracking-widest flex items-center justify-end gap-2 mb-1">
            Status / Plano
            {(daysRemaining !== null && !isPending && !isExpired) && (
              <span className={cn(
                "px-2 py-0.5 rounded-none font-bold text-[9px] flex items-center gap-1",
                daysRemaining > 5 ? "bg-[#2C2C2E] text-white" : "bg-yellow-500/20 text-yellow-500"
              )}>
                <Clock className="w-3 h-3" />
                {daysRemaining} dias
              </span>
            )}
          </p>
          <div className="flex items-center gap-2">
            <span className={cn(
              "text-[10px] uppercase font-black px-2 py-1",
              isPending || isExpired ? "bg-yellow-500/20 text-yellow-500" : "bg-green-500/20 text-green-500"
            )}>
              {isExpired ? "Expirado" : isPending ? "Pendente" : "Ativo"}
            </span>
            <p className="text-sm font-bold text-[#CCFF00]">{profile?.plan || 'PADRÃO'}</p>
          </div>
        </div>
      </div>

      {(isPending || isExpired) && (
        <div className="bg-yellow-500/10 border border-yellow-500/50 p-4 text-yellow-500 flex items-start gap-4">
          <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
          <div>
            <h3 className="font-bold uppercase tracking-widest text-sm mb-1">
              {isExpired ? "Mensalidade Expirada" : "Adesão Pendente"}
            </h3>
            <p className="text-xs opacity-80">
              {isExpired ? "A sua mensalidade chegou ao fim dos 30 dias. Por favor efetue o pagamento da renovação." : "O seu plano ainda não está ativo. Por favor efetue o pagamento da sua inscrição e aguarde que a administração confirme o seu acesso."}
              Pode solicitar a renovação / plano no menu <strong>Planos</strong>.
            </p>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6 col-span-2">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-lg font-bold uppercase tracking-tight mb-1">Próximo Treino</h3>
              <p className="text-sm text-[#8E8E93]">Foco em Membros Superiores e Core</p>
            </div>
            <Zap className="h-6 w-6 text-[#CCFF00]" />
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-[#0F0F10] border border-[#2C2C2E]">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#CCFF00]/10 flex items-center justify-center">
                  <Dumbbell className="h-5 w-5 text-[#CCFF00]" />
                </div>
                <div>
                  <p className="text-sm font-bold uppercase">Supino Inclinado</p>
                  <p className="text-xs text-[#8E8E93]">4 Séries x 12 Repetições</p>
                </div>
              </div>
              <p className="text-xs font-bold text-[#8E8E93]">30kg</p>
            </div>
            <div className="flex items-center justify-between p-4 bg-[#0F0F10] border border-[#2C2C2E]">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#CCFF00]/10 flex items-center justify-center">
                  <Dumbbell className="h-5 w-5 text-[#CCFF00]" />
                </div>
                <div>
                  <p className="text-sm font-bold uppercase">Puxada Frontal</p>
                  <p className="text-xs text-[#8E8E93]">3 Séries x 15 Repetições</p>
                </div>
              </div>
              <p className="text-xs font-bold text-[#8E8E93]">45kg</p>
            </div>
          </div>
          <Button className="w-full mt-6 bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none font-bold uppercase tracking-wider" asChild>
            <Link to="/student/workout">Começar Treino Agora</Link>
          </Button>
        </Card>

        <div className="space-y-6">
          <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6">
            <div className="flex items-center gap-3 mb-4">
              <Calendar className="h-5 w-5 text-[#CCFF00]" />
              <h3 className="text-sm font-bold uppercase tracking-widest">Frequência</h3>
            </div>
            <div className="flex justify-between items-end">
              <div>
                <p className="text-3xl font-black">12</p>
                <p className="text-[10px] font-bold text-[#8E8E93] uppercase">Dias este mês</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-green-500">+20%</p>
              </div>
            </div>
          </Card>

          <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6">
            <div className="flex items-center gap-3 mb-4">
              <Trophy className="h-5 w-5 text-[#CCFF00]" />
              <h3 className="text-sm font-bold uppercase tracking-widest">Conquistas</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-[#CCFF00] rounded-full"></div>
                <p className="text-xs font-medium">7 Dias Seguidos</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-[#CCFF00] rounded-full"></div>
                <p className="text-xs font-medium">Novo Recorde no Agachamento</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6">
          <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Dica de Nutrição IA</h3>
          <p className="text-sm text-[#8E8E93] leading-relaxed italic">
            "Para o seu treino de hoje, foque no consumo de carboidratos complexos 2 horas antes. Isso garantirá a energia necessária para as séries de alta intensidade."
          </p>
        </Card>
        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6 flex items-center justify-between group cursor-pointer hover:border-[#CCFF00]/50 transition-all">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest mb-1">Falar com Instrutor</h3>
            <p className="text-xs text-[#8E8E93]">Tire suas dúvidas em tempo real</p>
          </div>
          <ArrowRight className="h-5 w-5 text-[#CCFF00] group-hover:translate-x-1 transition-transform" />
        </Card>
      </div>
    </div>
  );
}

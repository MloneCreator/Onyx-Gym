import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/components/AuthProvider";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

const plans = [
  {
    id: "price_standard",
    name: "Standard",
    price: "15.000",
    period: "mês",
    features: ["Acesso Total (06h - 22h)", "Avaliação Física Mensal", "Treino Personalizado IA", "Suporte via Chat"],
    popular: true
  },
  {
    id: "price_economico",
    name: "Económico",
    price: "10.000",
    period: "mês",
    features: ["Acesso Período Manhã", "Treino Básico", "Acesso aos Balneários"],
    popular: false
  },
  {
    id: "price_vip",
    name: "VIP",
    price: "25.000",
    period: "mês",
    features: ["Acesso 24/7", "Personal Trainer Dedicado", "Plano Nutricional IA", "Massagem Semanal"],
    popular: false
  }
];

export default function Plans() {
  const { user } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);

  const handleSubscribe = async (planName: string, price: string) => {
    if (!user) {
      toast.error("Por favor, faça login para aderir a um plano.");
      return;
    }

    setLoading(planName);
    try {
      // Create a pending subscription request in the DB
      const { error } = await supabase.from('payments').insert([{
        user_id: user.id,
        amount: parseFloat(price.replace(".", "")),
        status: 'pending',
        notes: `Pedido de adesão ao plano: ${planName}`,
        date: new Date().toISOString()
      }]);

      if (error) {
        console.error("Payment insert error:", error);
        toast.error("Erro ao enviar pedido de subscrição.");
      } else {
        toast.success(
          "Pedido Enviado!",
          { description: "Por favor, efetue o pagamento por Multicaixa Express ou Transferência e envie o comprovativo para a gestão ser ativada." }
        );
      }
    } catch (error: any) {
      console.error("Subscription error:", error);
      toast.error(error.message || "Erro ao processar subscrição.");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-12">
      <div className="text-center space-y-4">
        <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em]">Subscrições</p>
        <h1 className="text-4xl font-black uppercase tracking-tighter">Escolha o seu Plano</h1>
        <p className="text-[#8E8E93] max-w-md mx-auto">Acesso ilimitado à Onyx Academy e treinos personalizados por IA.</p>
      </div>
      
      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card 
            key={plan.id} 
            className={cn(
              "bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8 hover:border-[#CCFF00] transition-all space-y-6 relative overflow-hidden flex flex-col",
              plan.popular && "border-[#CCFF00]/50"
            )}
          >
            {plan.popular && (
              <div className="absolute top-0 right-0 bg-[#CCFF00] text-black px-4 py-1 text-[10px] font-black uppercase tracking-widest">
                Popular
              </div>
            )}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#8E8E93] mb-2">{plan.name}</h3>
              <p className="text-4xl font-black">{plan.price} <span className="text-sm font-bold text-[#8E8E93] uppercase tracking-tighter">Kz/{plan.period}</span></p>
            </div>
            <ul className="space-y-4 text-[13px] font-medium flex-1">
              {plan.features.map((feature, i) => (
                <li key={i} className="flex items-center gap-3 border-b border-[#2C2C2E] pb-3 last:border-0 last:pb-0">
                  <span className="text-[#CCFF00]">✓</span> {feature}
                </li>
              ))}
            </ul>
            <Button 
              onClick={() => handleSubscribe(plan.name, plan.price)}
              disabled={loading !== null}
              className={cn(
                "w-full rounded-none font-bold uppercase tracking-wider",
                plan.popular 
                  ? "bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90" 
                  : "border-[#2C2C2E] border hover:bg-[#2C2C2E]"
              )}
              variant={plan.popular ? "default" : "ghost"}
              size="lg"
            >
              {loading === plan.name ? <Loader2 className="h-4 w-4 animate-spin" /> : "Solicitar Inscrição"}
            </Button>
          </Card>
        ))}
      </div>

      <div className="mt-12 p-8 bg-[#1C1C1E] border border-[#2C2C2E] text-center space-y-4">
        <p className="text-xs font-bold uppercase tracking-widest text-[#8E8E93]">
          Após solicitar inscrição, efetue o pagamento para:
        </p>
        <div className="flex flex-col gap-2 font-mono text-sm">
          <p>IBAN: <span className="text-white">AO06 0000 0000 0000 0000 0</span></p>
          <p>Nº Conta: <span className="text-white">000000000</span></p>
          <p className="text-[#CCFF00]">Envie o comprovativo para o WhatsApp: +244 9XX XXX XXX</p>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Check, 
  X,
  Dumbbell,
  Clock,
  Zap
} from "lucide-react";
import { toast } from "sonner";

interface Plan {
  id: string;
  name: string;
  price: number;
  period: string;
  features: string[];
  popular?: boolean;
}

const initialPlans: Plan[] = [
  {
    id: "1",
    name: "Mensal",
    price: 15000,
    period: "mês",
    features: ["Acesso total", "Treino básico", "Suporte chat"],
    popular: false
  },
  {
    id: "2",
    name: "Trimestral",
    price: 40000,
    period: "3 meses",
    features: ["Acesso total", "Treino personalizado", "Avaliação física", "Suporte prioritário"],
    popular: true
  },
  {
    id: "3",
    name: "Anual",
    price: 140000,
    period: "ano",
    features: ["Acesso total", "Treino personalizado", "Avaliação física mensal", "Suporte 24/7", "Nutricionista"],
    popular: false
  }
];

export default function Plans() {
  const [plans, setPlans] = useState<Plan[]>(initialPlans);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setPlans(plans.filter(p => p.id !== id));
    toast.success("Plano removido com sucesso");
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em] mb-2">Gestão</p>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Planos de Subscrição</h1>
        </div>
        <Button className="bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none font-bold uppercase tracking-wider">
          <Plus className="mr-2 h-4 w-4" />
          Novo Plano
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card key={plan.id} className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none overflow-hidden flex flex-col relative group">
            {plan.popular && (
              <div className="absolute top-0 right-0 bg-[#CCFF00] text-black text-[10px] font-black px-3 py-1 uppercase tracking-widest">
                Popular
              </div>
            )}
            
            <div className="p-8 flex-1">
              <div className="flex justify-between items-start mb-6">
                <div className="w-12 h-12 bg-[#0F0F10] border border-[#2C2C2E] flex items-center justify-center">
                  {plan.name === "Mensal" && <Clock className="h-6 w-6 text-[#CCFF00]" />}
                  {plan.name === "Trimestral" && <Zap className="h-6 w-6 text-[#CCFF00]" />}
                  {plan.name === "Anual" && <Dumbbell className="h-6 w-6 text-[#CCFF00]" />}
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-[#8E8E93] hover:text-[#CCFF00]">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-[#8E8E93] hover:text-red-500"
                    onClick={() => handleDelete(plan.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <h3 className="text-xl font-black uppercase tracking-tight mb-2">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-3xl font-black">{plan.price.toLocaleString('pt-AO')} Kz</span>
                <span className="text-[#8E8E93] text-xs font-bold uppercase tracking-widest">/ {plan.period}</span>
              </div>

              <ul className="space-y-3">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-[#8E8E93] font-medium">
                    <Check className="h-4 w-4 text-[#CCFF00] shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 bg-[#0F0F10] border-t border-[#2C2C2E]">
              <Button variant="outline" className="w-full border-[#2C2C2E] rounded-none font-bold uppercase tracking-widest text-[10px] hover:bg-[#2C2C2E]">
                Editar Detalhes
              </Button>
            </div>
          </Card>
        ))}

        <button className="border-2 border-dashed border-[#2C2C2E] rounded-none p-8 flex flex-col items-center justify-center text-[#8E8E93] hover:border-[#CCFF00] hover:text-[#CCFF00] transition-all group min-h-[400px]">
          <div className="w-12 h-12 rounded-full border-2 border-dashed border-[#2C2C2E] group-hover:border-[#CCFF00] flex items-center justify-center mb-4">
            <Plus className="h-6 w-6" />
          </div>
          <p className="font-black uppercase tracking-widest text-xs">Adicionar Novo Plano</p>
        </button>
      </div>

      <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8">
        <h3 className="text-sm font-bold uppercase tracking-widest mb-6 border-b border-[#2C2C2E] pb-4">Configurações do Stripe</h3>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <p className="text-xs text-[#8E8E93] font-medium leading-relaxed">
              Os planos acima são sincronizados automaticamente com o seu Dashboard do Stripe. 
              Certifique-se de que os IDs dos produtos coincidem para garantir o processamento correto dos pagamentos.
            </p>
            <div className="flex items-center gap-2 text-[10px] font-black text-green-500 uppercase">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Conectado ao Stripe Live
            </div>
          </div>
          <div className="flex justify-end items-center">
            <Button variant="outline" className="border-[#2C2C2E] rounded-none font-bold uppercase tracking-widest text-xs">
              Configurar Webhooks
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Loader2, Dumbbell } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

export default function Workout() {
  const [loading, setLoading] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    weight: "",
    height: "",
    goal: ""
  });

  const handleGenerate = async () => {
    if (!formData.weight || !formData.height || !formData.goal) {
      toast.error("Por favor, preencha todos os campos.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/generate-workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Falha ao gerar treino");
      
      const data = await response.json();
      setGeneratedPlan(data.plan);
      toast.success("Treino personalizado gerado com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao conectar com a IA. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em]">Tecnologia Onyx</p>
        <h1 className="text-4xl font-black uppercase tracking-tighter">Gerador de Treino IA</h1>
        <p className="text-[#8E8E93] max-w-md mx-auto">Experimente o poder da nossa inteligência artificial para criar sua planilha de treino personalizada.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6 h-fit">
          <h3 className="text-sm font-bold uppercase tracking-widest mb-6">Seus Dados</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Peso (kg)</Label>
              <Input 
                type="number" 
                placeholder="75" 
                className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]" 
                value={formData.weight}
                onChange={(e) => setFormData({...formData, weight: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Altura (cm)</Label>
              <Input 
                type="number" 
                placeholder="180" 
                className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]" 
                value={formData.height}
                onChange={(e) => setFormData({...formData, height: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Objetivo</Label>
              <Select onValueChange={(value: string) => setFormData({...formData, goal: value})}>
                <SelectTrigger className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus:ring-[#CCFF00]">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent className="bg-[#1C1C1E] border-[#2C2C2E] text-white rounded-none">
                  <SelectItem value="hipertrofia">Hipertrofia</SelectItem>
                  <SelectItem value="perda-peso">Perda de Peso</SelectItem>
                  <SelectItem value="resistencia">Resistência</SelectItem>
                  <SelectItem value="manutencao">Manutenção</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              onClick={handleGenerate}
              disabled={loading}
              className="w-full bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none font-bold uppercase tracking-wider mt-4"
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Gerar Treino Grátis
            </Button>
          </div>
        </Card>

        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6 min-h-[400px] flex flex-col">
          {!generatedPlan ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 opacity-50">
              <Dumbbell className="h-12 w-12 text-[#2C2C2E]" />
              <div>
                <h3 className="text-lg font-bold uppercase tracking-tight">Resultado</h3>
                <p className="text-sm text-[#8E8E93]">Sua planilha aparecerá aqui após a geração.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#2C2C2E] pb-4">
                <h3 className="text-xl font-black uppercase tracking-tighter">Sua Planilha</h3>
              </div>
              
              <div className="prose prose-invert max-w-none text-sm text-[#8E8E93] prose-headings:text-white prose-headings:uppercase prose-headings:tracking-tighter prose-strong:text-[#CCFF00]">
                <ReactMarkdown>{generatedPlan}</ReactMarkdown>
              </div>

              <div className="mt-auto pt-6">
                <p className="text-[10px] text-center text-[#8E8E93] font-bold uppercase tracking-widest">
                  Gostou? <span className="text-[#CCFF00]">Subscreva</span> para salvar e ter acesso total.
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

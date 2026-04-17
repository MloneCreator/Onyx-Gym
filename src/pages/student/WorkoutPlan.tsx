import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dumbbell, Sparkles, Loader2, CheckCircle2, FileText, Download, History } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { jsPDF } from "jspdf";
import { Link } from "react-router-dom";

import { useAuth } from "@/components/AuthProvider";

import { supabase } from "@/lib/supabase";

export default function WorkoutPlan() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    weight: profile?.weight?.toString() || "",
    height: profile?.height?.toString() || "",
    goal: profile?.goal || ""
  });

  const handleSave = async () => {
    if (!user || !generatedPlan) return;
    
    setSaving(true);
    try {
      // Save to history instead of overwriting
      const { error: insertError } = await supabase
        .from('workouts')
        .insert([{
          student_id: user.id,
          plan_data: generatedPlan,
          generated_at: new Date().toISOString(),
          metadata: formData,
          type: "ia_generated"
        }]);
      
      if (insertError) throw insertError;
      
      // Update basic profile info if needed
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          weight: Number(formData.weight),
          height: Number(formData.height),
          goal: formData.goal,
          // note: lastWorkoutUpdate not in schema, ignoring or adding if needed
        })
        .eq('id', user.id);
      
      if (updateError) throw updateError;
      
      toast.success("Plano de treino guardado no seu histórico!");
    } catch (error) {
      console.error("Error saving workout:", error);
      toast.error("Erro ao guardar o treino.");
    } finally {
      setSaving(false);
    }
  };

  const exportPDF = () => {
    if (!generatedPlan) return;

    try {
      const doc = new jsPDF();
      const margin = 15;
      const width = doc.internal.pageSize.getWidth();
      const lineHeight = 10;
      let y = 20;

      // Header
      doc.setFillColor(20, 20, 22);
      doc.rect(0, 0, width, 40, 'F');
      
      doc.setTextColor(204, 255, 0); // Neon Green
      doc.setFont("helvetica", "bold");
      doc.setFontSize(24);
      doc.text("ONYX ACADEMY", margin, 25);
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.text("PLANO DE TREINO PERSONALIZADO - IA", margin, 35);

      // Student Info
      y = 50;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(`ALUNO: ${profile?.display_name?.toUpperCase()}`, margin, y);
      y += 6;
      doc.setFont("helvetica", "normal");
      doc.text(`DATA: ${new Date().toLocaleDateString('pt-AO')}`, margin, y);
      y += 6;
      doc.text(`OBJETIVO: ${formData.goal.toUpperCase()}`, margin, y);
      y += 10;

      // Content (Simple markdown to text conversion for PDF)
      const cleanText = generatedPlan
        .replace(/^#+\s*/gm, '') // Remove headers
        .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
        .replace(/\*(.*?)\*/g, '$1') // Remove italic
        .replace(/`{1,3}(.*?)`{1,3}/g, '$1') // Remove code
        .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Remove links
        .replace(/^\s*[-*]\s+/gm, '• '); // Universal bullet points
      
      const lines = doc.splitTextToSize(cleanText, width - (margin * 2));
      
      lines.forEach((line: string) => {
        if (y > 280) {
          doc.addPage();
          y = 20;
        }
        doc.text(line, margin, y);
        y += 6;
      });

      doc.save(`Treino_Onyx_${profile?.display_name?.replace(/\s+/g, '_')}.pdf`);
      toast.success("PDF descarregado com sucesso!");
    } catch (error) {
      console.error("PDF Export error:", error);
      toast.error("Erro ao gerar PDF.");
    }
  };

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
      toast.error("Erro ao conectar com a IA. Verifique se a chave API está configurada.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em] mb-2">Inteligência Artificial</p>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Gerador de Treino</h1>
        </div>
        <Button variant="ghost" asChild className="text-[#8E8E93] hover:text-[#CCFF00] font-bold uppercase text-[10px] tracking-widest">
          <Link to="/student/profile" className="flex items-center gap-2">
            <History className="h-3.5 w-3.5" />
            Ver Histórico
          </Link>
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6 md:col-span-1 h-fit">
          <h3 className="text-sm font-bold uppercase tracking-widest mb-6">Meus Dados</h3>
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
              Gerar Planilha
            </Button>
          </div>
        </Card>

        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6 md:col-span-2 min-h-[400px] flex flex-col">
          {!generatedPlan ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 opacity-50">
              <Dumbbell className="h-12 w-12 text-[#2C2C2E]" />
              <div>
                <h3 className="text-lg font-bold uppercase tracking-tight">Aguardando Dados</h3>
                <p className="text-sm text-[#8E8E93]">Preencha as informações ao lado para gerar seu treino com IA.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#2C2C2E] pb-4">
                <h3 className="text-xl font-black uppercase tracking-tighter">Planilha Gerada</h3>
                <Badge className="bg-[#CCFF00] text-black rounded-none font-bold uppercase text-[10px]">Alta Performance</Badge>
              </div>
              
              <div className="prose prose-invert max-w-none text-sm text-[#8E8E93] prose-headings:text-white prose-headings:uppercase prose-headings:tracking-tighter prose-strong:text-[#CCFF00]">
                <ReactMarkdown>{(generatedPlan || "") as string}</ReactMarkdown>
              </div>

              <div className="mt-auto pt-6 flex gap-4">
                <Button 
                  onClick={exportPDF}
                  variant="outline" 
                  className="flex-1 border-[#2C2C2E] rounded-none font-bold uppercase tracking-wider"
                >
                  <Download className="mr-2 h-4 w-4" /> Exportar PDF
                </Button>
                <Button 
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none font-bold uppercase tracking-wider"
                >
                  {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Guardar no Histórico
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

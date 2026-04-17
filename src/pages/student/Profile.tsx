import { useAuth } from "@/components/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { User, Mail, Calendar, Shield, Weight, Ruler, Target, Camera, Loader2, Dumbbell, Download, Trash2, History as HistoryIcon } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { jsPDF } from "jspdf";

export default function Profile() {
  const { user, profile } = useAuth();
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [loadingWorkouts, setLoadingWorkouts] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;

    const fetchWorkouts = async () => {
      const { data, error } = await supabase
        .from('workouts')
        .select('*')
        .eq('student_id', user.id)
        .order('generated_at', { ascending: false });
      
      if (data) {
        setWorkouts(data);
      }
      setLoadingWorkouts(false);
    };

    fetchWorkouts();

    const subscription = supabase
      .channel('profile-workouts')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'workouts',
        filter: `student_id=eq.${user.id}`
      }, () => {
        fetchWorkouts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [user]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Apenas imagens são permitidas");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("A imagem deve ter menos de 2MB");
      return;
    }

    setUploading(true);
    
    try {
      // For now, we'll use a placeholder or simpler approach if storage isn't ready
      // In a real app with Supabase, we'd use supabase.storage.from('avatars').upload(...)
      toast.info("Upload de fotos via Supabase Storage está em fase de configuração.");
      
      // Update only the profile record for now
      // This is a placeholder for actual storage logic
      const photoUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${user.email}`;

      const { error } = await supabase
        .from('profiles')
        .update({ photo_url: photoUrl })
        .eq('id', user.id);

      if (error) throw error;
      toast.success("Foto de perfil atualizada!");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Erro ao atualizar foto de perfil.");
    } finally {
      setUploading(false);
    }
  };

  const deleteWorkout = async (id: string) => {
    if (!window.confirm("Tem a certeza que deseja apagar este treino?")) return;
    
    try {
      const { error } = await supabase
        .from('workouts')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success("Treino removido do histórico");
    } catch (error) {
      toast.error("Erro ao apagar treino");
    }
  };

  const downloadWorkout = (workout: any) => {
    try {
      const pdf = new jsPDF();
      const margin = 15;
      const width = pdf.internal.pageSize.getWidth();
      let y = 20;

      // Header
      pdf.setFillColor(20, 20, 22);
      pdf.rect(0, 0, width, 40, 'F');
      
      pdf.setTextColor(204, 255, 0);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(24);
      pdf.text("ONYX ACADEMY", margin, 25);
      
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(12);
      pdf.text("PLANO DE TREINO - HISTÓRICO", margin, 35);

      y = 50;
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(10);
      pdf.text(`OBEJETIVO: ${workout.metadata?.goal?.toUpperCase() || '---'}`, margin, y);
      y += 6;
      pdf.text(`GERADO EM: ${new Date(workout.generated_at).toLocaleDateString('pt-AO')}`, margin, y);
      y += 10;

      const planData = workout.plan_data || "";
      const cleanText = planData
        .replace(/^#+\s*/gm, '') // Remove headers
        .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
        .replace(/\*(.*?)\*/g, '$1') // Remove italic
        .replace(/`{1,3}(.*?)`{1,3}/g, '$1') // Remove code
        .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Remove links
        .replace(/^\s*[-*]\s+/gm, '• '); // Universal bullet points
      
      const lines = pdf.splitTextToSize(cleanText, width - (margin * 2));
      
      lines.forEach((line: string) => {
        if (y > 280) {
          pdf.addPage();
          y = 20;
        }
        pdf.text(line, margin, y);
        y += 6;
      });

      pdf.save(`Onyx_Treino_${new Date(workout.generated_at).getTime()}.pdf`);
    } catch (error) {
      toast.error("Erro ao gerar PDF");
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-8 pb-12">
      <div>
        <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em] mb-2">Configurações</p>
        <h1 className="text-3xl font-black uppercase tracking-tighter">Meu Perfil</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8 flex flex-col items-center text-center">
          <div className="relative group mb-6">
            <Avatar className="h-32 w-32 rounded-none border-2 border-[#CCFF00]">
              <AvatarImage src={profile?.photo_url || ""} alt={profile?.display_name || ""} />
              <AvatarFallback className="bg-[#0F0F10] text-[#CCFF00] text-4xl font-black">
                {profile?.display_name?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
            >
              {uploading ? <Loader2 className="h-6 w-6 animate-spin text-[#CCFF00]" /> : <Camera className="h-6 w-6 text-[#CCFF00]" />}
              <span className="text-[8px] font-black uppercase mt-1 text-[#CCFF00]">Mudar Foto</span>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handlePhotoUpload}
            />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight mb-1">{profile?.display_name}</h2>
          <p className="text-[#8E8E93] text-sm mb-4">{profile?.email}</p>
          <Badge className="bg-[#CCFF00] text-black rounded-none font-bold uppercase tracking-widest text-[10px] px-4 py-1">
            {profile?.role || 'ALUNO'}
          </Badge>
        </Card>

        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8 md:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-widest mb-8 border-b border-[#2C2C2E] pb-4">Informações da Conta</h3>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#0F0F10] border border-[#2C2C2E] flex items-center justify-center">
                  <User className="h-4 w-4 text-[#CCFF00]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-widest">Nome Completo</p>
                  <p className="text-sm font-bold uppercase">{profile?.display_name}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#0F0F10] border border-[#2C2C2E] flex items-center justify-center">
                  <Mail className="h-4 w-4 text-[#CCFF00]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-widest">Email</p>
                  <p className="text-sm font-bold">{profile?.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#0F0F10] border border-[#2C2C2E] flex items-center justify-center">
                  <Calendar className="h-4 w-4 text-[#CCFF00]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-widest">Membro desde</p>
                  <p className="text-sm font-bold uppercase">
                    {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('pt-AO') : '---'}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#0F0F10] border border-[#2C2C2E] flex items-center justify-center">
                  <Weight className="h-4 w-4 text-[#CCFF00]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-widest">Peso Atual</p>
                  <p className="text-sm font-bold uppercase">{profile?.weight ? `${profile.weight} kg` : 'Não definido'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#0F0F10] border border-[#2C2C2E] flex items-center justify-center">
                  <Ruler className="h-4 w-4 text-[#CCFF00]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-widest">Altura</p>
                  <p className="text-sm font-bold uppercase">{profile?.height ? `${profile.height} cm` : 'Não definido'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#0F0F10] border border-[#2C2C2E] flex items-center justify-center">
                  <Target className="h-4 w-4 text-[#CCFF00]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-widest">Objetivo Principal</p>
                  <p className="text-sm font-bold uppercase">{profile?.goal || 'Não definido'}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black uppercase tracking-tighter">Meus Planos de Treino</h3>
          <p className="text-xs font-bold text-[#8E8E93] uppercase tracking-widest">{workouts.length} Planos Guardados</p>
        </div>

        {loadingWorkouts ? (
          <div className="flex justify-center p-12">
            <Loader2 className="h-8 w-8 animate-spin text-[#CCFF00]" />
          </div>
        ) : workouts.length === 0 ? (
          <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-12 text-center opacity-50">
            <Dumbbell className="h-12 w-12 mx-auto mb-4 text-[#2C2C2E]" />
            <p className="text-sm font-bold uppercase tracking-widest">Ainda não gerou nenhum plano</p>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workouts.map((workout) => (
              <Card key={workout.id} className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6 group hover:border-[#CCFF00]/50 transition-all flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 bg-[#0F0F10] border border-[#2C2C2E] flex items-center justify-center">
                    <HistoryIcon className="h-5 w-5 text-[#CCFF00]" />
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-[#8E8E93] hover:text-[#CCFF00]"
                      onClick={() => downloadWorkout(workout)}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-[#8E8E93] hover:text-red-500"
                      onClick={() => deleteWorkout(workout.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <h4 className="text-sm font-black uppercase tracking-tight mb-1">
                  Treino de {workout.metadata?.goal || 'Performance'}
                </h4>
                <p className="text-[10px] font-bold text-[#8E8E93] uppercase tracking-widest mb-4">
                  Gerado em {new Date(workout.generated_at).toLocaleDateString('pt-AO')}
                </p>
                <div className="mt-auto">
                  <div className="line-clamp-3 text-[11px] text-[#8E8E93] leading-relaxed mb-4">
                    <ReactMarkdown>{workout.plan_data}</ReactMarkdown>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full border-[#2C2C2E] rounded-none text-[10px] font-bold uppercase tracking-widest hover:bg-[#2C2C2E]"
                    onClick={() => downloadWorkout(workout)}
                  >
                    Ver Detalhes (PDF)
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Save, 
  MapPin, 
  Phone, 
  Mail, 
  Globe,
  Camera,
  Shield,
  Bell,
  Palette
} from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const [loading, setLoading] = useState(false);

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Configurações salvas com sucesso!");
    }, 1000);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em] mb-2">Administração</p>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Configurações</h1>
        </div>
        <Button 
          onClick={handleSave}
          disabled={loading}
          className="bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none font-bold uppercase tracking-wider min-w-[140px]"
        >
          {loading ? "Salvando..." : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Salvar Tudo
            </>
          )}
        </Button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Gym Profile */}
          <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8">
            <h3 className="text-sm font-bold uppercase tracking-widest mb-8 border-b border-[#2C2C2E] pb-4 flex items-center gap-2">
              <Globe className="h-4 w-4 text-[#CCFF00]" />
              Perfil da Academia
            </h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Nome da Academia</Label>
                <Input defaultValue="Onyx Academy" className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Slogan</Label>
                <Input defaultValue="Forjando Campeões" className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Descrição</Label>
                <Textarea 
                  defaultValue="A Onyx Academy é mais que uma academia, é um centro de alta performance focado em resultados reais e transformação de vida."
                  className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00] min-h-[100px]" 
                />
              </div>
            </div>
          </Card>

          {/* Contact & Location */}
          <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8">
            <h3 className="text-sm font-bold uppercase tracking-widest mb-8 border-b border-[#2C2C2E] pb-4 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#CCFF00]" />
              Contacto e Localização
            </h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Email de Suporte</Label>
                <Input defaultValue="suporte@onyxacademy.ao" className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Telefone</Label>
                <Input defaultValue="+244 923 000 000" className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]" />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Endereço Completo</Label>
                <Input defaultValue="Av. Talatona, Luanda, Angola" className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]" />
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-8">
          {/* Branding */}
          <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8">
            <h3 className="text-sm font-bold uppercase tracking-widest mb-8 border-b border-[#2C2C2E] pb-4 flex items-center gap-2">
              <Palette className="h-4 w-4 text-[#CCFF00]" />
              Identidade Visual
            </h3>
            
            <div className="space-y-6">
              <div className="flex flex-col items-center p-6 border border-dashed border-[#2C2C2E] bg-[#0F0F10]">
                <div className="w-20 h-20 bg-[#1C1C1E] border border-[#2C2C2E] flex items-center justify-center mb-4">
                  <Camera className="h-8 w-8 text-[#8E8E93]" />
                </div>
                <Button variant="outline" size="sm" className="border-[#2C2C2E] rounded-none text-[10px] font-bold uppercase tracking-widest">
                  Alterar Logo
                </Button>
              </div>

              <div className="space-y-3">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Cor Principal</Label>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#CCFF00] border border-[#2C2C2E]" />
                  <Input defaultValue="#CCFF00" className="bg-[#0F0F10] border-[#2C2C2E] rounded-none font-mono text-xs" />
                </div>
              </div>
            </div>
          </Card>

          {/* Security */}
          <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8">
            <h3 className="text-sm font-bold uppercase tracking-widest mb-8 border-b border-[#2C2C2E] pb-4 flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#CCFF00]" />
              Segurança
            </h3>
            <div className="space-y-4">
              <Button variant="outline" className="w-full border-[#2C2C2E] rounded-none font-bold uppercase tracking-widest text-[10px] justify-start">
                Alterar Senha Admin
              </Button>
              <Button variant="outline" className="w-full border-[#2C2C2E] rounded-none font-bold uppercase tracking-widest text-[10px] justify-start">
                Logs de Atividade
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

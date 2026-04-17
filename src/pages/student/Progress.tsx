import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import { Trophy, TrendingUp, Target, Calendar, Weight, Ruler } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const weightData = [
  { date: "01/01", weight: 85 },
  { date: "15/01", weight: 84.2 },
  { date: "01/02", weight: 83.5 },
  { date: "15/02", weight: 82.8 },
  { date: "01/03", weight: 81.5 },
  { date: "15/03", weight: 80.2 },
  { date: "01/04", weight: 79.5 },
];

const stats = [
  { label: "Peso Perdido", value: "5.5 kg", icon: Weight, color: "text-[#CCFF00]" },
  { label: "Treinos Concluídos", value: "24", icon: Calendar, color: "text-[#CCFF00]" },
  { label: "Meta Atingida", value: "65%", icon: Target, color: "text-[#CCFF00]" },
  { label: "Nível Atual", value: "Intermédio", icon: Trophy, color: "text-[#CCFF00]" },
];

export default function Progress() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em] mb-2">Evolução</p>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Meu Progresso</h1>
        </div>
        <Badge className="bg-[#CCFF00] text-black rounded-none font-bold uppercase tracking-widest text-[10px] px-4 py-1">
          Foco: Perda de Peso
        </Badge>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6">
            <stat.icon className={`h-5 w-5 ${stat.color} mb-4`} />
            <p className="text-xs font-bold uppercase tracking-widest text-[#8E8E93] mb-1">{stat.label}</p>
            <p className="text-2xl font-black">{stat.value}</p>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#CCFF00]" />
              Evolução de Peso (kg)
            </h3>
            <div className="flex gap-2">
              <Badge variant="outline" className="border-[#2C2C2E] text-[10px] uppercase font-bold">3 Meses</Badge>
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weightData}>
                <defs>
                  <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#CCFF00" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#CCFF00" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2C2C2E" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#8E8E93" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tick={{ fontWeight: 'bold' }}
                />
                <YAxis 
                  stroke="#8E8E93" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  domain={['dataMin - 2', 'dataMax + 2']}
                  tick={{ fontWeight: 'bold' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1C1C1E', 
                    border: '1px solid #2C2C2E',
                    borderRadius: '0px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    textTransform: 'uppercase'
                  }}
                  itemStyle={{ color: '#CCFF00' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="weight" 
                  stroke="#CCFF00" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorWeight)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-8">
          <h3 className="text-sm font-bold uppercase tracking-widest mb-8 border-b border-[#2C2C2E] pb-4">
            Metas Atuais
          </h3>
          <div className="space-y-8">
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                <span>Peso Alvo (75kg)</span>
                <span className="text-[#CCFF00]">80%</span>
              </div>
              <div className="h-1.5 bg-[#0F0F10] border border-[#2C2C2E]">
                <div className="h-full bg-[#CCFF00]" style={{ width: '80%' }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                <span>Frequência Semanal (4x)</span>
                <span className="text-[#CCFF00]">100%</span>
              </div>
              <div className="h-1.5 bg-[#0F0F10] border border-[#2C2C2E]">
                <div className="h-full bg-[#CCFF00]" style={{ width: '100%' }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                <span>Massa Muscular (+2kg)</span>
                <span className="text-[#CCFF00]">45%</span>
              </div>
              <div className="h-1.5 bg-[#0F0F10] border border-[#2C2C2E]">
                <div className="h-full bg-[#CCFF00]" style={{ width: '45%' }} />
              </div>
            </div>
          </div>

          <div className="mt-12 p-4 bg-[#0F0F10] border border-[#2C2C2E] text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93] mb-2">Próxima Avaliação</p>
            <p className="text-sm font-black uppercase tracking-tight">25 de Abril, 2026</p>
          </div>
        </Card>
      </div>
    </div>
  );
}

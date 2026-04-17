import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CreditCard, TrendingUp, Activity, Loader2 } from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from "recharts";
import { getMockStudents, getMockPayments } from "@/lib/mockData";

const data = [
  { name: "Jan", receita: 450000 },
  { name: "Fev", receita: 520000 },
  { name: "Mar", receita: 480000 },
  { name: "Abr", receita: 610000 },
  { name: "Mai", receita: 590000 },
  { name: "Jun", receita: 720000 },
];

export default function Overview() {
  const [studentCount, setStudentCount] = useState<number | null>(null);
  const [monthlyRevenue, setMonthlyRevenue] = useState<number>(0);
  const [newRegistrations, setNewRegistrations] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const students = getMockStudents();
        setStudentCount(students.length);

        const payments = getMockPayments();
        const total = payments
          .filter(p => p.type === 'income' && p.status === 'Concluído')
          .reduce((acc, p) => acc + (Number(p.amount) || 0), 0);
        
        setMonthlyRevenue(total);
        setNewRegistrations(2);
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const stats = [
    { label: "Total de Alunos", value: studentCount !== null ? studentCount.toString() : "...", icon: Users, trend: "+12%" },
    { label: "Receita Mensal", value: `${monthlyRevenue.toLocaleString('pt-AO')} Kz`, icon: CreditCard, trend: "+8%" },
    { label: "Novas Matrículas", value: newRegistrations.toString(), icon: TrendingUp, trend: "+15%" },
    { label: "Taxa de Retenção", value: "94%", icon: Activity, trend: "+2%" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em] mb-2">Painel de Controle</p>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Visão Geral</h1>
        </div>
        <div className="text-right">
          <p className="text-[#8E8E93] text-xs font-bold uppercase tracking-widest">Última atualização</p>
          <p className="text-sm font-bold">Hoje, {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6">
            <div className="flex justify-between items-start mb-4">
              <stat.icon className="h-5 w-5 text-[#CCFF00]" />
              <span className="text-[10px] font-black text-[#CCFF00] bg-[#CCFF00]/10 px-2 py-1 uppercase">{stat.trend}</span>
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#8E8E93] mb-1">{stat.label}</p>
            <p className="text-2xl font-black">
              {loading && stat.label === "Total de Alunos" ? (
                <Loader2 className="h-6 w-6 animate-spin text-[#CCFF00]" />
              ) : (
                stat.value
              )}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6">
          <CardHeader className="px-0 pt-0">
            <CardTitle className="text-sm font-bold uppercase tracking-widest">Crescimento de Receita (AOA)</CardTitle>
          </CardHeader>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2C2C2E" vertical={false} />
                <XAxis 
                  dataKey="name" 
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
                  tickFormatter={(value) => `${value / 1000}k`}
                  tick={{ fontWeight: 'bold' }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1C1C1E', border: '1px solid #2C2C2E', borderRadius: '0px' }}
                  itemStyle={{ color: '#CCFF00', fontWeight: 'bold', textTransform: 'uppercase', fontSize: '10px' }}
                />
                <Bar dataKey="receita" fill="#CCFF00" radius={[0, 0, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6">
          <CardHeader className="px-0 pt-0">
            <CardTitle className="text-sm font-bold uppercase tracking-widest">Atividade dos Alunos</CardTitle>
          </CardHeader>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2C2C2E" vertical={false} />
                <XAxis 
                  dataKey="name" 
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
                  tick={{ fontWeight: 'bold' }}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1C1C1E', border: '1px solid #2C2C2E', borderRadius: '0px' }}
                  itemStyle={{ color: '#CCFF00', fontWeight: 'bold', textTransform: 'uppercase', fontSize: '10px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="receita" 
                  stroke="#CCFF00" 
                  strokeWidth={3} 
                  dot={{ fill: '#CCFF00', strokeWidth: 2 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}

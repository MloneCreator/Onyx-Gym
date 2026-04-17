import { useState, useEffect } from "react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { 
  Search, 
  UserPlus, 
  MoreHorizontal, 
  Filter,
  Mail,
  Trash2,
  CreditCard,
  Loader2,
  CheckCircle2,
  XCircle,
  Award,
  Clock
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { getMockStudents, addMockStudent, updateMockStudentStatus, updateMockStudentPlan, deleteMockStudent, addMockPayment, getMockPayments } from "@/lib/mockData";
import { toast } from "sonner";

interface Student {
  id: string;
  display_name: string;
  email: string;
  role: string;
  status: string;
  plan?: string;
  created_at: string;
  days_remaining?: number | null;
}

const AVAILABLE_PLANS = ["Standard", "Económico", "VIP"];

export default function Students() {
  const [searchTerm, setSearchTerm] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isSubModalOpen, setIsSubModalOpen] = useState(false);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newPlan, setNewPlan] = useState("");
  const [newStudent, setNewStudent] = useState({ display_name: "", email: "", plan: "Standard" });

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const profilesData = getMockStudents();
      const studentsMap = profilesData.map(p => ({...p, days_remaining: null})) as Student[];
      
      const paymentsData = getMockPayments().filter(p => p.status === 'Concluído').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      // Aggregar dias restantes para cada estudante com base num pagamento de há menos de 30 dias
      const today = new Date().getTime();
      
      for (const student of studentsMap) {
          const studentPayments = paymentsData.filter(p => p.student_id === student.id);
          if (studentPayments.length > 0) {
              const latestPaymentDate = new Date(studentPayments[0].date).getTime();
              const expirationDate = latestPaymentDate + (30 * 24 * 60 * 60 * 1000);
              const daysLeft = Math.ceil((expirationDate - today) / (1000 * 60 * 60 * 24));
              
              student.days_remaining = daysLeft;
              
              // Se tem expiração menor ou igual a 0 mas o estado atual diz "Ativo", devemos sugerir que expirou.
              if (daysLeft <= 0 && student.status === 'Ativo') {
                 // Update fallback if frontend detects expired. 
                 student.status = 'Inativo/Expirado';
              }
          }
      }

      setStudents(studentsMap);
    } catch (error: any) {
      console.error("Error fetching students:", error);
      toast.error(`Erro ao carregar lista de alunos: ${error.message || JSON.stringify(error)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStudent = async () => {
    if (!studentToDelete) return;
    
    try {
      deleteMockStudent(studentToDelete.id);
      toast.success("Inscrição apagada com sucesso");
      setIsDeleteModalOpen(false);
      setStudentToDelete(null);
      fetchStudents();
    } catch (error) {
      toast.error("Erro ao apagar inscrição");
      console.error(error);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      updateMockStudentStatus(id, newStatus);

      // If payment is confirmed, create a transaction record
      if (newStatus === "Ativo" && selectedStudent) {
        const planAmounts: Record<string, number> = {
          "Basic": 15000,
          "Pro": 25000,
          "Elite": 45000
        };
        
        const amount = planAmounts[selectedStudent.plan || "Basic"] || 15000;
        
        addMockPayment({
          id: crypto.randomUUID(),
          student_id: id,
          student_name: selectedStudent.display_name,
          amount: amount,
          method: "Transferência",
          type: "income",
          status: "Concluído",
          date: new Date().toISOString()
        });
        
        toast.success(`Pagamento confirmado e transação registrada!`);
      } else {
        toast.success(`Status atualizado para ${newStatus}`);
      }
      
      setIsSubModalOpen(false);
      fetchStudents();
    } catch (error) {
      toast.error("Erro ao atualizar status");
      console.error(error);
    }
  };

  const handleUpdatePlan = async () => {
    if (!selectedStudent || !newPlan) return;
    try {
      updateMockStudentPlan(selectedStudent.id, newPlan);
      toast.success(`Plano atualizado para ${newPlan}`);
      setIsPlanModalOpen(false);
      setNewPlan("");
      fetchStudents();
    } catch (error) {
      toast.error("Erro ao atualizar plano");
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.display_name || !newStudent.email) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    try {
      addMockStudent({
          id: crypto.randomUUID(), // Placeholder ID
          ...newStudent,
          role: "student",
          status: "Ativo",
          created_at: new Date().toISOString(),
          days_remaining: 30
      });
      
      toast.success("Aluno registrado com sucesso!");
      setIsAddModalOpen(false);
      setNewStudent({ display_name: "", email: "", plan: "Basic" });
      fetchStudents(); // Manually refresh in case Realtime is off
    } catch (error: any) {
      toast.error(`Erro ao registrar: ${error.message || 'Erro desconhecido'}`);
      console.error(error);
    }
  };

  const filteredStudents = students.filter(student => {
    const nameMatch = (student.display_name || "").toLowerCase().includes((searchTerm || "").toLowerCase());
    const emailMatch = (student.email || "").toLowerCase().includes((searchTerm || "").toLowerCase());
    return nameMatch || emailMatch;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em] mb-2">Gestão de Membros</p>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Alunos</h1>
        </div>
        <Button 
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none font-bold uppercase tracking-wider"
        >
          <UserPlus className="mr-2 h-4 w-4" />
          Novo Aluno
        </Button>
      </div>

      <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none overflow-hidden">
        <div className="p-4 border-b border-[#2C2C2E] flex flex-col md:flex-row gap-4 justify-between bg-[#1C1C1E]">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E93]" />
            <Input 
              placeholder="Pesquisar por nome ou email..." 
              className="pl-10 bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="border-[#2C2C2E] rounded-none font-bold uppercase tracking-widest text-xs">
            <Filter className="mr-2 h-4 w-4" />
            Filtros
          </Button>
        </div>

        {loading ? (
          <div className="p-20 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-[#CCFF00]" />
            <p className="text-xs font-bold uppercase tracking-widest text-[#8E8E93]">Carregando alunos...</p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-[#0F0F10]">
              <TableRow className="border-[#2C2C2E] hover:bg-transparent">
                <TableHead className="text-[#8E8E93] font-bold uppercase tracking-widest text-[10px]">Aluno</TableHead>
                <TableHead className="text-[#8E8E93] font-bold uppercase tracking-widest text-[10px]">Plano</TableHead>
                <TableHead className="text-[#8E8E93] font-bold uppercase tracking-widest text-[10px]">Status</TableHead>
                <TableHead className="text-[#8E8E93] font-bold uppercase tracking-widest text-[10px]">Membro Desde</TableHead>
                <TableHead className="text-right text-[#8E8E93] font-bold uppercase tracking-widest text-[10px]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-20 text-[#8E8E93] font-bold uppercase text-xs tracking-widest">
                    Nenhum aluno encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filteredStudents.map((student) => (
                  <TableRow key={student.id} className="border-[#2C2C2E] hover:bg-[#2C2C2E]/30 transition-colors">
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold uppercase tracking-tight">{student.display_name || "Sem Nome"}</span>
                        <span className="text-xs text-[#8E8E93]">{student.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-[#CCFF00] text-[#CCFF00] rounded-none font-bold text-[10px] uppercase">
                        {student.plan || "Nenhum"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 items-start">
                        <span className={cn(
                          "text-[10px] font-black uppercase px-2 py-1",
                          student.status === "Ativo" ? "bg-green-500/10 text-green-500" : 
                          student.status === "Pendente" ? "bg-yellow-500/10 text-yellow-500" : 
                          "bg-red-500/10 text-red-500"
                        )}>
                          {student.status || "Ativo"}
                        </span>
                        {(student.days_remaining !== undefined && student.days_remaining !== null) && (
                          <div className={cn(
                            "flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest",
                            student.days_remaining > 5 ? "text-[#8E8E93]" : student.days_remaining > 0 ? "text-yellow-500" : "text-red-500"
                          )}>
                            <Clock className="w-3 h-3" />
                            {student.days_remaining > 0 ? `${student.days_remaining} dias restantes` : "Expirado"}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {student.created_at ? new Date(student.created_at).toLocaleDateString('pt-AO') : '---'}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-[#CCFF00] hover:text-black">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none text-white">
                          <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-[#8E8E93]">Gerenciar Aluno</DropdownMenuLabel>
                          <DropdownMenuItem 
                            className="hover:bg-[#CCFF00] hover:text-black cursor-pointer font-bold uppercase text-xs"
                            onClick={() => {
                              setSelectedStudent(student);
                              setIsSubModalOpen(true);
                            }}
                          >
                            <CreditCard className="mr-2 h-3 w-3" /> Gerenciar Subscrição
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            className="hover:bg-[#CCFF00] hover:text-black cursor-pointer font-bold uppercase text-xs"
                            onClick={() => {
                              setSelectedStudent(student);
                              setNewPlan(student.plan || "");
                              setIsPlanModalOpen(true);
                            }}
                          >
                            <Award className="mr-2 h-3 w-3" /> Alterar Plano
                          </DropdownMenuItem>
                          <DropdownMenuItem className="hover:bg-[#CCFF00] hover:text-black cursor-pointer font-bold uppercase text-xs">
                            <Mail className="mr-2 h-3 w-3" /> Enviar Mensagem
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-[#2C2C2E]" />
                          <DropdownMenuItem 
                            className="text-red-500 hover:bg-red-500 hover:text-white cursor-pointer font-bold uppercase text-xs"
                            onClick={() => {
                              setStudentToDelete(student);
                              setIsDeleteModalOpen(true);
                            }}
                          >
                            <Trash2 className="mr-2 h-3 w-3" /> Apagar Inscrição
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="bg-[#1C1C1E] border-[#2C2C2E] text-white rounded-none sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase tracking-tighter text-red-500">Confirmar Exclusão</DialogTitle>
            <DialogDescription className="text-[#8E8E93] font-medium text-xs uppercase tracking-widest">
              Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-6">
            <p className="text-sm">Tem certeza que deseja apagar permanentemente a inscrição de <span className="text-[#CCFF00] font-bold">{studentToDelete?.display_name}</span>?</p>
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="ghost" 
              onClick={() => setIsDeleteModalOpen(false)}
              className="text-[#8E8E93] hover:text-white font-bold uppercase text-[10px] tracking-widest"
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleDeleteStudent}
              className="bg-red-600 hover:bg-red-700 text-white rounded-none font-bold uppercase text-[10px] tracking-widest"
            >
              Confirmar Exclusão
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Student Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="bg-[#1C1C1E] border-[#2C2C2E] text-white rounded-none sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase tracking-tighter">Novo Aluno</DialogTitle>
            <DialogDescription className="text-[#8E8E93] font-medium text-xs uppercase tracking-widest">
              Registe um novo membro na Onyx Academy
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleAddStudent} className="py-6 space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Nome Completo</label>
              <Input 
                required
                value={newStudent.display_name}
                onChange={(e) => setNewStudent({...newStudent, display_name: e.target.value})}
                className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]"
                placeholder="Ex: João Silva"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Email</label>
              <Input 
                required
                type="email"
                value={newStudent.email}
                onChange={(e) => setNewStudent({...newStudent, email: e.target.value})}
                className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]"
                placeholder="joao@exemplo.com"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Plano Inicial</label>
              <Select 
                value={newStudent.plan} 
                onValueChange={(value) => setNewStudent({...newStudent, plan: value})}
              >
                <SelectTrigger className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus:ring-[#CCFF00]">
                  <SelectValue placeholder="Selecione um plano" />
                </SelectTrigger>
                <SelectContent className="bg-[#1C1C1E] border-[#2C2C2E] text-white rounded-none">
                  {AVAILABLE_PLANS.map((plan) => (
                    <SelectItem key={plan} value={plan} className="focus:bg-[#CCFF00] focus:text-black uppercase font-bold text-xs">
                      {plan}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-4">
              <Button 
                type="button"
                variant="ghost" 
                onClick={() => setIsAddModalOpen(false)}
                className="text-[#8E8E93] hover:text-white font-bold uppercase text-[10px] tracking-widest"
              >
                Cancelar
              </Button>
              <Button 
                type="submit"
                className="bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none font-bold uppercase text-[10px] tracking-widest"
              >
                Registar Aluno
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Plan Management Modal */}
      <Dialog open={isPlanModalOpen} onOpenChange={setIsPlanModalOpen}>
        <DialogContent className="bg-[#1C1C1E] border-[#2C2C2E] text-white rounded-none sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase tracking-tighter">Alterar Plano</DialogTitle>
            <DialogDescription className="text-[#8E8E93] font-medium text-xs uppercase tracking-widest">
              Selecione o novo plano para {selectedStudent?.display_name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-6 space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Plano Disponível</label>
              <Select value={newPlan} onValueChange={setNewPlan}>
                <SelectTrigger className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus:ring-[#CCFF00]">
                  <SelectValue placeholder="Selecione um plano" />
                </SelectTrigger>
                <SelectContent className="bg-[#1C1C1E] border-[#2C2C2E] text-white rounded-none">
                  {AVAILABLE_PLANS.map((plan) => (
                    <SelectItem key={plan} value={plan} className="focus:bg-[#CCFF00] focus:text-black uppercase font-bold text-xs">
                      {plan}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button 
              variant="ghost" 
              onClick={() => setIsPlanModalOpen(false)}
              className="text-[#8E8E93] hover:text-white font-bold uppercase text-[10px] tracking-widest"
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleUpdatePlan}
              className="bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none font-bold uppercase text-[10px] tracking-widest"
            >
              Atualizar Plano
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Subscription Management Modal */}
      <Dialog open={isSubModalOpen} onOpenChange={setIsSubModalOpen}>
        <DialogContent className="bg-[#1C1C1E] border-[#2C2C2E] text-white rounded-none sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase tracking-tighter">Gerenciar Subscrição</DialogTitle>
            <DialogDescription className="text-[#8E8E93] font-medium text-xs uppercase tracking-widest">
              Controle manual de pagamentos para {selectedStudent?.display_name}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-6 space-y-6">
            <div className="p-4 bg-[#0F0F10] border border-[#2C2C2E]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93] mb-1">Status Atual</p>
              <Badge className={cn(
                "rounded-none font-black uppercase text-[10px]",
                selectedStudent?.status === "Ativo" ? "bg-green-500/20 text-green-500" : "bg-red-500/20 text-red-500"
              )}>
                {selectedStudent?.status || "Ativo"}
              </Badge>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Ações Rápidas</p>
              <div className="grid grid-cols-2 gap-3">
                <Button 
                   onClick={() => selectedStudent && handleUpdateStatus(selectedStudent.id, "Ativo")}
                  className="bg-green-600 hover:bg-green-700 text-white rounded-none font-bold uppercase text-[10px] tracking-widest"
                >
                  <CheckCircle2 className="mr-2 h-3 w-3" /> Confirmar Pagamento
                </Button>
                <Button 
                  onClick={() => selectedStudent && handleUpdateStatus(selectedStudent.id, "Inativo")}
                  variant="outline"
                  className="border-red-500/50 text-red-500 hover:bg-red-500 hover:text-white rounded-none font-bold uppercase text-[10px] tracking-widest"
                >
                  <XCircle className="mr-2 h-3 w-3" /> Suspender Acesso
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="ghost" 
              onClick={() => setIsSubModalOpen(false)}
              className="text-[#8E8E93] hover:text-white font-bold uppercase text-[10px] tracking-widest"
            >
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

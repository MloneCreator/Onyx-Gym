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
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Download, 
  Filter, 
  ArrowUpRight, 
  ArrowDownLeft,
  Search,
  Loader2,
  Plus,
  CheckCircle2
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { getMockPayments, addMockPayment, getMockStudents, updateMockStudentStatus } from "@/lib/mockData";
import { toast } from "sonner";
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

interface Transaction {
  id: string;
  student_name: string;
  student_id?: string;
  amount: number;
  method: string;
  date: string;
  status: string;
  type: "income" | "expense";
  notes?: string;
}

export default function Payments() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [students, setStudents] = useState<{id: string, display_name: string}[]>([]);
  const [newTransaction, setNewTransaction] = useState({
    studentId: "",
    studentName: "",
    amount: "",
    method: "Transferência",
    type: "income" as "income" | "expense",
    status: "Concluído",
    notes: ""
  });

  useEffect(() => {
    // Fetch students for the selection
    const fetchStudentsList = async () => {
      const data = getMockStudents();
      setStudents(data);
    };
    fetchStudentsList();

    const fetchTransactions = async () => {
      const data = getMockPayments();
      // sort by date desc
      const sorted = data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setTransactions(sorted);
      setLoading(false);
    };
    fetchTransactions();
  }, []);

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTransaction.amount || (!newTransaction.studentName && !newTransaction.studentId)) {
      toast.error("Por favor, preencha os campos obrigatórios");
      return;
    }

    try {
      const selectedStudent = students.find(s => s.id === newTransaction.studentId);
      const txData = {
        id: crypto.randomUUID(),
        student_id: newTransaction.studentId || null,
        student_name: selectedStudent ? selectedStudent.display_name : newTransaction.studentName,
        amount: Number(newTransaction.amount),
        method: newTransaction.method,
        type: newTransaction.type,
        status: newTransaction.status,
        notes: newTransaction.notes,
        date: new Date().toISOString()
      };

      addMockPayment(txData);
      
      // Update state locally
      setTransactions([txData, ...transactions]);

      toast.success("Transação registrada com sucesso!");
      setIsAddModalOpen(false);
      setNewTransaction({
        studentId: "",
        studentName: "",
        amount: "",
        method: "Transferência",
        type: "income",
        status: "Concluído",
        notes: ""
      });
    } catch (error) {
      toast.error("Erro ao registrar transação");
      console.error(error);
    }
  };

  const handleApprovePayment = async (tx: Transaction) => {
    try {
      // Marcar pagamento como concluído mock
      const p = getMockPayments().find(x => x.id === tx.id);
      if (p) p.status = 'Concluído';

      // Se estiver associado a um aluno (mensalidade), atualiza o status do aluno para ativo
      if (tx.student_id) {
        updateMockStudentStatus(tx.student_id, 'Ativo');
      }
      
      setTransactions(transactions.map(t => t.id === tx.id ? {...t, status: 'Concluído'} : t));

      toast.success("Pagamento aprovado e mensalidade ativada!");
    } catch (error) {
      toast.error("Erro ao aprovar pagamento.");
      console.error(error);
    }
  };

  const filteredTransactions = transactions.filter(tx => 
    (tx.student_name || "").toLowerCase().includes((searchTerm || "").toLowerCase()) ||
    (tx.notes || "").toLowerCase().includes((searchTerm || "").toLowerCase()) ||
    (tx.id || "").toLowerCase().includes((searchTerm || "").toLowerCase())
  );

  const totalIncome = transactions
    .filter(tx => (tx.type === "income" || tx.type === undefined) && tx.status === "Concluído")
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpenses = transactions
    .filter(tx => tx.type === "expense" && tx.status === "Concluído")
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalBalance = totalIncome - totalExpenses;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em] mb-2">Financeiro</p>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Pagamentos</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-[#2C2C2E] rounded-none font-bold uppercase tracking-wider">
            <Download className="mr-2 h-4 w-4" />
            Exportar CSV
          </Button>
          <Button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none font-bold uppercase tracking-wider"
          >
            <Plus className="mr-2 h-4 w-4" />
            Nova Transação
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#8E8E93] mb-1">Saldo Total</p>
          <p className={cn("text-2xl font-black", totalBalance < 0 ? "text-red-500" : "text-white")}>
            {totalBalance.toLocaleString('pt-AO')} Kz
          </p>
          <div className="mt-4 flex items-center text-[10px] font-bold text-[#8E8E93] uppercase">
            Balanço entre receitas e despesas
          </div>
        </Card>
        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#8E8E93] mb-1">Total Receitas</p>
          <p className="text-2xl font-black text-[#CCFF00]">{totalIncome.toLocaleString('pt-AO')} Kz</p>
          <div className="mt-4 flex items-center text-[10px] font-bold text-green-500 uppercase">
            <ArrowUpRight className="mr-1 h-3 w-3" /> {transactions.filter(t => t.type === "income").length} entradas
          </div>
        </Card>
        <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[#8E8E93] mb-1">Total Despesas</p>
          <p className="text-2xl font-black text-red-500">{totalExpenses.toLocaleString('pt-AO')} Kz</p>
          <div className="mt-4 flex items-center text-[10px] font-bold text-red-500 uppercase">
            <ArrowDownLeft className="mr-1 h-3 w-3" /> {transactions.filter(t => t.type === "expense").length} saídas
          </div>
        </Card>
      </div>

      <Card className="bg-[#1C1C1E] border-[#2C2C2E] rounded-none overflow-hidden">
        <div className="p-4 border-b border-[#2C2C2E] flex flex-col md:flex-row gap-4 justify-between bg-[#1C1C1E]">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E8E93]" />
            <Input 
              placeholder="Pesquisar transações..." 
              className="pl-10 bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="outline" className="border-[#2C2C2E] rounded-none font-bold uppercase tracking-widest text-xs">
            <Filter className="mr-2 h-4 w-4" />
            Filtrar por Data
          </Button>
        </div>

        {loading ? (
          <div className="p-20 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-[#CCFF00]" />
            <p className="text-xs font-bold uppercase tracking-widest text-[#8E8E93]">Carregando transações...</p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-[#0F0F10]">
              <TableRow className="border-[#2C2C2E] hover:bg-transparent">
                <TableHead className="text-[#8E8E93] font-bold uppercase tracking-widest text-[10px]">ID</TableHead>
                <TableHead className="text-[#8E8E93] font-bold uppercase tracking-widest text-[10px]">Descrição</TableHead>
                <TableHead className="text-[#8E8E93] font-bold uppercase tracking-widest text-[10px]">Método</TableHead>
                <TableHead className="text-[#8E8E93] font-bold uppercase tracking-widest text-[10px]">Data</TableHead>
                <TableHead className="text-[#8E8E93] font-bold uppercase tracking-widest text-[10px]">Valor</TableHead>
                <TableHead className="text-right text-[#8E8E93] font-bold uppercase tracking-widest text-[10px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-20 text-[#8E8E93] font-bold uppercase text-xs tracking-widest">
                    Nenhuma transação encontrada
                  </TableCell>
                </TableRow>
              ) : (
                filteredTransactions.map((tx) => (
                  <TableRow key={tx.id} className="border-[#2C2C2E] hover:bg-[#2C2C2E]/30 transition-colors">
                    <TableCell className="font-mono text-[10px] text-[#8E8E93]">{tx.id.substring(0, 8)}</TableCell>
                    <TableCell className="font-bold uppercase tracking-tight">{tx.student_name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-[#2C2C2E] text-[#8E8E93] rounded-none font-bold text-[10px] uppercase">
                        {tx.method}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {new Date(tx.date).toLocaleDateString('pt-AO')}
                    </TableCell>
                    <TableCell>
                      <span className={cn(
                        "font-black",
                        (tx.type === "income" || !tx.type) ? "text-[#CCFF00]" : "text-red-500"
                      )}>
                        {(tx.type === "income" || !tx.type) ? "+" : "-"} {tx.amount.toLocaleString('pt-AO')} Kz
                      </span>
                      {tx.notes && <p className="text-[9px] text-[#8E8E93] mt-1">{tx.notes}</p>}
                    </TableCell>
                    <TableCell className="text-right flex justify-end gap-2 items-center">
                      <span className={cn(
                        "text-[10px] font-black uppercase px-2 py-1 flex items-center",
                        tx.status === "Concluído" ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500"
                      )}>
                        {tx.status}
                      </span>
                      {tx.status === "pending" && (
                        <Button
                          size="sm"
                          onClick={() => handleApprovePayment(tx)}
                          className="h-6 w-6 p-0 bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none ml-2"
                          title="Aprovar Pagamento e Ativar Mensalidade"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Add Transaction Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="bg-[#1C1C1E] border-[#2C2C2E] text-white rounded-none sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-black uppercase tracking-tighter">Nova Transação</DialogTitle>
            <DialogDescription className="text-[#8E8E93] font-medium text-xs uppercase tracking-widest">
              Registe uma nova entrada ou saída financeira
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleAddTransaction} className="py-6 space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Tipo</label>
              <Select 
                value={newTransaction.type} 
                onValueChange={(value: "income" | "expense") => setNewTransaction({...newTransaction, type: value})}
              >
                <SelectTrigger className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus:ring-[#CCFF00]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#1C1C1E] border-[#2C2C2E] text-white rounded-none">
                  <SelectItem value="income" className="focus:bg-[#CCFF00] focus:text-black uppercase font-bold text-xs">Receita (+)</SelectItem>
                  <SelectItem value="expense" className="focus:bg-[#CCFF00] focus:text-black uppercase font-bold text-xs">Despesa (-)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Aluno / Descrição</label>
              <Select 
                value={newTransaction.studentId} 
                onValueChange={(value) => setNewTransaction({...newTransaction, studentId: value})}
              >
                <SelectTrigger className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus:ring-[#CCFF00]">
                  <SelectValue placeholder="Selecione um aluno" />
                </SelectTrigger>
                <SelectContent className="bg-[#1C1C1E] border-[#2C2C2E] text-white rounded-none">
                  {students.map((student) => (
                    <SelectItem key={student.id} value={student.id} className="focus:bg-[#CCFF00] focus:text-black uppercase font-bold text-xs">
                      {student.display_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {newTransaction.studentId === "" && (
                <Input 
                  placeholder="Ou digite uma descrição..."
                  value={newTransaction.studentName}
                  onChange={(e) => setNewTransaction({...newTransaction, studentName: e.target.value})}
                  className="mt-2 bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]"
                />
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Valor (Kz)</label>
                <Input 
                  required
                  type="number"
                  value={newTransaction.amount}
                  onChange={(e) => setNewTransaction({...newTransaction, amount: e.target.value})}
                  className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]"
                  placeholder="0"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-[#8E8E93]">Método</label>
                <Select 
                  value={newTransaction.method} 
                  onValueChange={(value) => setNewTransaction({...newTransaction, method: value})}
                >
                  <SelectTrigger className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus:ring-[#CCFF00]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#1C1C1E] border-[#2C2C2E] text-white rounded-none">
                    <SelectItem value="Transferência" className="focus:bg-[#CCFF00] focus:text-black uppercase font-bold text-xs">Transferência</SelectItem>
                    <SelectItem value="Dinheiro" className="focus:bg-[#CCFF00] focus:text-black uppercase font-bold text-xs">Dinheiro</SelectItem>
                    <SelectItem value="Multicaixa" className="focus:bg-[#CCFF00] focus:text-black uppercase font-bold text-xs">Multicaixa</SelectItem>
                  </SelectContent>
                </Select>
              </div>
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
                Registar Transação
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

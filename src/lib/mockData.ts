export const MOCK_STUDENTS = [
  { id: "1", display_name: "João Silva", email: "joao@example.com", role: "student", status: "Ativo", plan: "Pro", created_at: "2026-01-10T10:00:00Z", days_remaining: 15 },
  { id: "2", display_name: "Maria Costa", email: "maria@example.com", role: "student", status: "Pendente", plan: "Basic", created_at: "2026-04-15T12:00:00Z", days_remaining: 0 },
];

export const MOCK_PAYMENTS = [
  { id: "p1", student_id: "1", student_name: "João Silva", amount: 25000, method: "Transferência", type: "income", status: "Concluído", date: "2026-04-01T10:00:00Z" },
  { id: "p2", student_name: "Material de Limpeza", amount: 5000, method: "Dinheiro", type: "expense", status: "Concluído", date: "2026-04-10T10:00:00Z" },
];

export const MOCK_MESSAGES = [
  { id: "m1", chat_id: "1", sender_id: "1", sender_name: "João Silva", text: "Olá, tenho uma dúvida sobre o plano de treino.", created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: "m2", chat_id: "1", sender_id: "admin-1", sender_name: "Paulino Santos", text: "Olá João! Diz-me, qual é a dúvida?", created_at: new Date(Date.now() - 3500000).toISOString() },
];

let globalStudents = [...MOCK_STUDENTS];
let globalPayments = [...MOCK_PAYMENTS];
let globalMessages = [...MOCK_MESSAGES];

export const getMockStudents = () => [...globalStudents];
export const addMockStudent = (s: any) => globalStudents.push(s);
export const updateMockStudentStatus = (id: string, st: string) => {
  const s = globalStudents.find(x => x.id === id);
  if (s) s.status = st;
};
export const deleteMockStudent = (id: string) => {
  globalStudents = globalStudents.filter(x => x.id !== id);
};
export const updateMockStudentPlan = (id: string, pl: string) => {
  const s = globalStudents.find(x => x.id === id);
  if (s) s.plan = pl;
};

export const getMockPayments = () => [...globalPayments];
export const addMockPayment = (p: any) => globalPayments.push(p);

export const getMockMessages = () => [...globalMessages];
export const addMockMessage = (m: any) => globalMessages.push(m);

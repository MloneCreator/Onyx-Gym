import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Search, Loader2, MessageSquare, Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  text: string;
  sender_id: string;
  sender_name: string;
  created_at: string;
  chat_id: string;
}

interface ChatSession {
  studentId: string;
  studentName: string;
  lastMessage?: string;
  lastTimestamp?: string;
}

export default function Messages() {
  const { user, profile } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchSessions = async () => {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error(error);
      setLoadingSessions(false);
      return;
    }

    const studentMap = new Map<string, ChatSession>();
    
    data?.forEach(msg => {
      if (!studentMap.has(msg.chat_id)) {
        studentMap.set(msg.chat_id, {
          studentId: msg.chat_id,
          studentName: msg.sender_id === msg.chat_id ? msg.sender_name : "Aluno",
          lastMessage: msg.text,
          lastTimestamp: msg.created_at
        });
      }
    });
    
    setSessions(Array.from(studentMap.values()));
    setLoadingSessions(false);
  };

  // Fetch all unique chat sessions (students who messaged)
  useEffect(() => {
    fetchSessions();

    const subscription = supabase
      .channel('messages-sessions')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => {
        fetchSessions();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const fetchMessagesLocal = async (studentId: string) => {
    setLoadingMessages(true);
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', studentId)
      .order('created_at', { ascending: true });
    
    if (data) {
      setMessages(data);
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
    setLoadingMessages(false);
  };

  // Fetch messages for selected student
  useEffect(() => {
    if (!selectedStudentId) {
      setMessages([]);
      return;
    }

    fetchMessagesLocal(selectedStudentId);

    const subscription = supabase
      .channel(`chat-${selectedStudentId}`)
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'messages',
        filter: `chat_id=eq.${selectedStudentId}`
      }, () => {
        fetchMessagesLocal(selectedStudentId);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [selectedStudentId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedStudentId || !newMessage.trim()) return;

    const text = newMessage;
    setNewMessage("");
    
    const tempId = crypto.randomUUID();
    
    // Optimistic UI updates
    setMessages(prev => [...prev, {
      id: tempId,
      text,
      sender_id: user.id,
      sender_name: "Instrutor Onyx",
      chat_id: selectedStudentId,
      created_at: new Date().toISOString()
    }]);
    
    setSessions(prev => prev.map(s => s.studentId === selectedStudentId ? {
      ...s,
      lastMessage: text,
      lastTimestamp: new Date().toISOString()
    } : s));

    setTimeout(() => {
      scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);

    try {
      const { error } = await supabase
        .from('messages')
        .insert([{
          chat_id: selectedStudentId,
          text,
          sender_id: user.id,
          sender_name: "Instrutor Onyx",
          created_at: new Date().toISOString(),
        }]);
      
      if (error) {
        setMessages(prev => prev.filter(m => m.id !== tempId));
        fetchSessions(); // revert session
        throw error;
      }
      
      fetchMessagesLocal(selectedStudentId);
    } catch (error) {
      console.error(error);
      toast.error("Erro ao enviar mensagem");
    }
  };

  const selectedSession = sessions.find(s => s.studentId === selectedStudentId);

  return (
    <div className="h-[calc(100vh-160px)] flex flex-col space-y-8">
      <div>
        <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em] mb-2">Comunicação</p>
        <h1 className="text-3xl font-black uppercase tracking-tighter">Mensagens dos Alunos</h1>
      </div>

      <div className="flex-1 flex gap-8 overflow-hidden">
        {/* Sessions List */}
        <Card className="w-80 bg-[#1C1C1E] border-[#2C2C2E] rounded-none flex flex-col overflow-hidden">
          <div className="p-4 border-b border-[#2C2C2E] bg-[#1C1C1E]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3 w-3 text-[#8E8E93]" />
              <Input 
                placeholder="Procurar aluno..." 
                className="pl-8 h-8 text-xs bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {loadingSessions ? (
              <div className="p-8 flex justify-center">
                <Loader2 className="h-4 w-4 animate-spin text-[#CCFF00]" />
              </div>
            ) : sessions.length === 0 ? (
              <div className="p-8 text-center opacity-30">
                <p className="text-[10px] font-bold uppercase tracking-widest">Nenhuma conversa</p>
              </div>
            ) : (
              sessions.map((session) => (
                <button
                  key={session.studentId}
                  onClick={() => setSelectedStudentId(session.studentId)}
                  className={cn(
                    "w-full p-4 flex items-start gap-3 border-b border-[#2C2C2E] transition-colors text-left",
                    selectedStudentId === session.studentId ? "bg-[#2C2C2E]" : "hover:bg-[#2C2C2E]/50"
                  )}
                >
                  <Avatar className="h-10 w-10 border border-[#CCFF00]">
                    <AvatarFallback className="bg-[#0F0F10] text-[#CCFF00] font-bold uppercase text-xs">
                      {session.studentName.substring(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold uppercase tracking-tight truncate">{session.studentName}</p>
                    <p className="text-[10px] text-[#8E8E93] truncate mt-1">{session.lastMessage}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </Card>

        {/* Chat Area */}
        <Card className="flex-1 bg-[#1C1C1E] border-[#2C2C2E] rounded-none flex flex-col overflow-hidden">
          {!selectedStudentId ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30 space-y-4">
              <MessageSquare className="h-12 w-12" />
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest">Selecione um Aluno</h3>
                <p className="text-[10px] uppercase tracking-tighter mt-1">Para ver o histórico de mensagens</p>
              </div>
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-[#2C2C2E] bg-[#1C1C1E] flex items-center gap-3">
                <Avatar className="h-8 w-8 border border-[#CCFF00]">
                  <AvatarFallback className="bg-[#0F0F10] text-[#CCFF00] text-[10px] font-bold">
                    {selectedSession?.studentName.substring(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest">{selectedSession?.studentName}</p>
                  <p className="text-[10px] text-[#8E8E93] font-bold uppercase">Histórico de Conversa</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                {loadingMessages ? (
                  <div className="h-full flex items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-[#CCFF00]" />
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.sender_id === user?.id;
                    return (
                      <div 
                        key={msg.id} 
                        className={cn(
                          "flex flex-col max-w-[80%]",
                          isMe ? "ml-auto items-end" : "mr-auto items-start"
                        )}
                      >
                        <div className={cn(
                          "px-4 py-2 text-sm font-medium",
                          isMe 
                            ? "bg-[#CCFF00] text-black rounded-l-xl rounded-tr-xl" 
                            : "bg-[#2C2C2E] text-white rounded-r-xl rounded-tl-xl"
                        )}>
                          {msg.text}
                        </div>
                        <span className="text-[9px] text-[#8E8E93] mt-1 uppercase font-bold">
                          {msg.created_at ? new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Enviando...'}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={scrollRef} />
              </div>

              <form onSubmit={handleSendMessage} className="p-4 border-t border-[#2C2C2E] bg-[#1C1C1E] flex gap-2">
                <Input 
                  placeholder="Digite sua resposta..." 
                  className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <Button type="submit" className="bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none">
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

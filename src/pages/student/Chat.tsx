import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/components/AuthProvider";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Loader2, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  text: string;
  sender_id: string;
  sender_name: string;
  created_at: string;
}

export default function Chat() {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  const fetchMessagesList = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('chat_id', user.id)
      .order('created_at', { ascending: true });
    
    if (data) {
      setMessages(data);
    }
    setLoading(false);
    
    // Scroll to bottom
    setTimeout(() => {
      scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  useEffect(() => {
    fetchMessagesList();

    if (!user) return;
    const subscription = supabase
      .channel(`chat-${user.id}`)
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'messages',
        filter: `chat_id=eq.${user.id}`
      }, () => {
        fetchMessagesList();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [user]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newMessage.trim()) return;

    const text = newMessage;
    setNewMessage("");

    // Optimistic append
    const tempId = crypto.randomUUID();
    setMessages(prev => [...prev, {
      id: tempId,
      text,
      sender_id: user.id,
      sender_name: profile?.display_name || "Aluno",
      created_at: new Date().toISOString()
    }]);

    setTimeout(() => {
      scrollRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);

    try {
      const { error } = await supabase
        .from('messages')
        .insert([{
          chat_id: user.id,
          text,
          sender_id: user.id,
          sender_name: profile?.display_name || "Aluno",
          created_at: new Date().toISOString(),
        }]);
      
      if (error) {
        // revert optimistic on error
        setMessages(prev => prev.filter(m => m.id !== tempId));
        throw error;
      }
      
      // Fetch exact row from DB to align ID and timestamps
      fetchMessagesList();
    } catch (error) {
      console.error(error);
      toast.error("Erro ao enviar mensagem");
    }
  };

  return (
    <div className="h-[calc(100vh-200px)] flex flex-col space-y-4">
      <div>
        <p className="text-[#CCFF00] text-xs font-bold uppercase tracking-[0.2em] mb-2">Suporte Direto</p>
        <h1 className="text-3xl font-black uppercase tracking-tighter">Falar com Instrutor</h1>
      </div>

      <Card className="flex-1 bg-[#1C1C1E] border-[#2C2C2E] rounded-none flex flex-col overflow-hidden">
        <div className="p-4 border-b border-[#2C2C2E] bg-[#1C1C1E] flex items-center gap-3">
          <Avatar className="h-8 w-8 border border-[#CCFF00]">
            <AvatarImage src="" />
            <AvatarFallback className="bg-[#0F0F10] text-[#CCFF00] text-[10px] font-bold">IA</AvatarFallback>
          </Avatar>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest">Instrutor Onyx</p>
            <p className="text-[10px] text-green-500 font-bold uppercase">Online</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-[#CCFF00]" />
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-30 space-y-2">
              <User className="h-12 w-12" />
              <p className="text-xs font-bold uppercase tracking-widest">Inicie uma conversa com seu instrutor</p>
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
            placeholder="Digite sua mensagem..." 
            className="bg-[#0F0F10] border-[#2C2C2E] rounded-none focus-visible:ring-[#CCFF00]"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <Button type="submit" className="bg-[#CCFF00] text-black hover:bg-[#CCFF00]/90 rounded-none">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}

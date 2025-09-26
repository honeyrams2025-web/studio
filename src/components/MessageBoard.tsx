"use client";

import { useState, useEffect, useRef } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { useForm } from "react-hook-form";
import type { UserRole, Message } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Send, Sparkles, MessageSquare, BookOpen } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { generateMenopauseContextSnippet } from "@/ai/flows/generate-menopause-context-snippets";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

interface MessageBoardProps {
  userRole: UserRole;
}

export default function MessageBoard({ userRole }: MessageBoardProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const { register, handleSubmit, setValue, watch, reset } = useForm<{
    text: string;
  }>({ defaultValues: { text: "" } });
  const messageText = watch("text");
  const { toast } = useToast();
  const [loadingMessages, setLoadingMessages] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const q = query(collection(db, "messages"), orderBy("createdAt", "asc"));
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const messagesData: Message[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.createdAt) {
            messagesData.push({
              id: doc.id,
              text: data.text,
              role: data.role,
              createdAt: data.createdAt,
            });
          }
        });
        setMessages(messagesData);
        setLoadingMessages(false);
      },
      (error) => {
        console.error("Error fetching messages:", error);
        toast({
          variant: "destructive",
          title: "Connection Error",
          description:
            "Could not load messages. Please check your connection or Firebase setup.",
        });
        setLoadingMessages(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);

  const onFormSubmit = async (data: { text: string }) => {
    if (!data.text.trim()) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "messages"), {
        role: userRole,
        text: data.text,
        createdAt: serverTimestamp(),
      });
      reset();
    } catch (error) {
      console.error("Error adding message: ", error);
      toast({
        variant: "destructive",
        title: "Send Error",
        description: "Could not send your message.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateSnippet = async () => {
    if (!messageText.trim()) {
      toast({
        title: "Input needed",
        description: "Please describe an experience to get a suggestion.",
      });
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateMenopauseContextSnippet({
        experience: messageText,
      });
      if (result.snippet) {
        setValue("text", result.snippet);
      }
    } catch (error) {
      console.error("Error generating snippet: ", error);
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not generate a suggestion at this time.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const renderMessage = (msg: Message) => {
    const isMother = msg.role === "mother";
    const cardClass = isMother
      ? "bg-primary/20 border-primary/30 text-primary-foreground"
      : "bg-accent/40 border-accent/50 text-accent-foreground";
    const alignment = isMother ? "ml-auto" : "mr-auto";
    const icon = isMother ? (
      <BookOpen className="w-5 h-5 text-primary" />
    ) : (
      <MessageSquare className="w-5 h-5 text-accent-foreground" />
    );
    const author = isMother ? "Mom" : "Daughter";

    return (
      <div
        key={msg.id}
        className={`flex flex-col w-full max-w-[85%] md:max-w-[75%] ${alignment}`}
      >
        <div className={`p-4 rounded-xl ${cardClass}`}>
          <div className="flex items-start gap-3">
            <div className="mt-1">{icon}</div>
            <p className="flex-1 whitespace-pre-wrap">{msg.text}</p>
          </div>
        </div>
        <p
          className={`text-xs text-muted-foreground mt-1 px-2 ${
            isMother ? "text-right" : "text-left"
          }`}
        >
          {author},{" "}
          {msg.createdAt
            ? formatDistanceToNow(msg.createdAt.toDate(), { addSuffix: true })
            : "sending..."}
        </p>
      </div>
    );
  };

  return (
    <Card className="shadow-lg h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <MessageSquare className="w-6 h-6 text-primary" />
          Safe Question Box
        </CardTitle>
        <CardDescription>
          {userRole === "daughter"
            ? "A place to ask questions about what your mom is going through."
            : "A place to share context about your experiences with your daughter."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col h-[65vh] pt-0">
        <div className="flex-1 space-y-6 overflow-y-auto p-4 -mx-6 mb-4 rounded-lg bg-muted/20">
          {loadingMessages ? (
            <div className="space-y-6 p-4">
              <div className="flex gap-2">
                <Skeleton className="h-16 w-3/4 rounded-xl" />
              </div>
              <div className="flex justify-end gap-2">
                <Skeleton className="h-24 w-4/5 rounded-xl" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-12 w-2/3 rounded-xl" />
              </div>
            </div>
          ) : messages.length > 0 ? (
            messages.map(renderMessage)
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
              <MessageSquare className="w-16 h-16 mb-4 opacity-30" />
              <p className="font-semibold">The conversation starts here.</p>
              <p className="text-sm">Post the first message below.</p>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <form
          onSubmit={handleSubmit(onFormSubmit)}
          className="mt-auto pt-4 border-t"
        >
          <Textarea
            {...register("text", { required: true })}
            placeholder={
              userRole === "daughter"
                ? "Type your question here..."
                : "Describe your experience or write a note..."
            }
            className="min-h-[100px] text-base"
            aria-label="New message"
          />
          <div className="flex justify-between items-center mt-2">
            {userRole === "mother" ? (
              <Button
                type="button"
                variant="ghost"
                onClick={handleGenerateSnippet}
                disabled={isGenerating}
              >
                <Sparkles
                  className={`w-4 h-4 mr-2 ${
                    isGenerating ? "animate-spin" : ""
                  }`}
                />
                {isGenerating ? "Generating..." : "AI Suggestion"}
              </Button>
            ) : (
              <div></div>
            )}
            <Button type="submit" disabled={isSubmitting || !messageText.trim()}>
              <Send className="w-4 h-4 mr-2" />
              Send
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

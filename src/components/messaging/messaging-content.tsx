"use client";

import { useState, useEffect, useRef } from "react";
import { Send, Search, MoreVertical, Paperclip, X, MessageSquare, Image as ImageIcon, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/components/ui/use-toast";
import { useDealerContext } from "@/lib/auth/dealer-context";
import {
  getDealerConversations,
  getConversationMessages,
  ConversationWithDetails,
} from "@/lib/messaging/query-conversations";
import { sendMessage, MessageAttachment } from "@/lib/messaging/send-message";
import { createClient } from "@/lib/supabase/client";

export function MessagingContent() {
  const { activeDealershipId } = useDealerContext();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [messageText, setMessageText] = useState("");
  const [conversations, setConversations] = useState<ConversationWithDetails[]>(
    []
  );
  const [selectedConversation, setSelectedConversation] =
    useState<ConversationWithDetails | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [attachments, setAttachments] = useState<MessageAttachment[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  useEffect(() => {
    loadCurrentUser();
  }, []);

  useEffect(() => {
    if (activeDealershipId) {
      loadConversations();
    }
  }, [activeDealershipId]);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation.id);
      const unsubscribe = setupRealtimeSubscription(selectedConversation.id);
      return unsubscribe;
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadCurrentUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    setCurrentUserId(user?.id || null);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const loadConversations = async () => {
    if (!activeDealershipId) return;

    try {
      const data = await getDealerConversations(activeDealershipId);
      setConversations(data);

      if (data.length > 0 && !selectedConversation) {
        setSelectedConversation(data[0]);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load conversations",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (conversation_id: string) => {
    try {
      const data = await getConversationMessages(conversation_id);
      setMessages(data);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load messages",
        variant: "destructive",
      });
    }
  };

  const setupRealtimeSubscription = (conversation_id: string) => {
    const channel = supabase
      .channel(`conversation:${conversation_id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversation_id}`,
        },
        (payload) => {
          loadMessages(conversation_id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newAttachments: MessageAttachment[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (attachments.length + newAttachments.length >= 5) {
        toast({
          title: "Attachment Limit",
          description: "Maximum 5 attachments per message",
          variant: "destructive",
        });
        break;
      }

      const file_type = file.type.startsWith("image/") ? "image" : "document";

      newAttachments.push({ file, file_type });
    }

    setAttachments([...attachments, ...newAttachments]);
    e.target.value = "";
  };

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  const handleSendMessage = async () => {
    if (!selectedConversation) return;
    if (!messageText.trim() && attachments.length === 0) return;

    setSending(true);

    try {
      const result = await sendMessage(
        selectedConversation.id,
        messageText.trim() || null,
        attachments
      );

      if (result.success) {
        setMessageText("");
        setAttachments([]);
        await loadMessages(selectedConversation.id);
        await loadConversations();
      } else {
        toast({
          title: "Send Failed",
          description: result.error,
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter((conv) => {
    const listing = conv.listing;
    const searchTerm = searchQuery.toLowerCase();
    return (
      listing.make.toLowerCase().includes(searchTerm) ||
      listing.model.toLowerCase().includes(searchTerm) ||
      listing.year.toString().includes(searchTerm)
    );
  });

  return (
    <main className="flex h-[calc(100vh-4rem)] overflow-hidden bg-background">
      {/* Conversations List */}
      <div className="w-80 border-r border-border">
        <div className="border-b border-border p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search conversations..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <ScrollArea className="h-[calc(100vh-9rem)]">
          <div className="space-y-1 p-2">
            {loading ? (
              <div className="flex items-center justify-center p-8">
                <p className="text-sm text-muted-foreground">Loading conversations...</p>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <MessageSquare className="h-12 w-12 mb-4 opacity-50 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No conversations yet</p>
                <p className="text-xs text-muted-foreground mt-2">
                  {searchQuery ? "Try a different search" : "Conversations will appear here when customers message you"}
                </p>
              </div>
            ) : (
              filteredConversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => setSelectedConversation(conversation)}
                className={`w-full rounded-lg p-4 text-left transition-colors hover:bg-muted ${
                  selectedConversation?.id === conversation.id
                    ? "bg-muted"
                    : ""
                }`}
              >
                <div className="flex items-start gap-3">
                  <Avatar>
                    <AvatarFallback className="bg-primary/10 text-primary">
                      {conversation.listing.make.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold leading-none">
                        {conversation.listing.year} {conversation.listing.make} {conversation.listing.model}
                      </p>
                      {conversation.unread_count > 0 && (
                        <Badge className="h-5 w-5 rounded-full p-0 text-[10px] flex items-center justify-center">
                          {conversation.unread_count}
                        </Badge>
                      )}
                    </div>
                    {conversation.last_message && (
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {conversation.last_message.body}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {new Date(conversation.last_message_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </button>
            )))}
          </div>
        </ScrollArea>
      </div>

      {/* Message Thread */}
      <div className="flex flex-1 flex-col">
        {selectedConversation ? (
          <>
            {/* Thread Header */}
            <div className="flex items-center justify-between border-b border-border p-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback className="bg-primary/10 text-primary">
                    {selectedConversation.listing.make.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">
                    {selectedConversation.listing.year} {selectedConversation.listing.make} {selectedConversation.listing.model}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedConversation.listing.trim}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p className="text-sm">No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((message) => {
                  const isOwnMessage = message.sender_user_id === currentUserId;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-lg p-3 ${
                          isOwnMessage
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        }`}
                      >
                        {message.body && <p className="text-sm">{message.body}</p>}

                        {message.message_attachments &&
                          message.message_attachments.length > 0 && (
                            <div className="mt-2 space-y-2">
                              {message.message_attachments.map((attachment: any) =>
                                attachment.file_type === "image" ? (
                                  <img
                                    key={attachment.id}
                                    src={attachment.file_url}
                                    alt={attachment.file_name}
                                    className="max-w-full rounded"
                                  />
                                ) : (
                                  <a
                                    key={attachment.id}
                                    href={attachment.file_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 text-sm underline"
                                  >
                                    <FileText className="h-4 w-4" />
                                    {attachment.file_name}
                                  </a>
                                )
                              )}
                            </div>
                          )}

                        <p
                          className={`text-xs mt-1 ${
                            isOwnMessage
                              ? "text-primary-foreground/70"
                              : "text-muted-foreground"
                          }`}
                        >
                          {new Date(message.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  );
                }))}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="border-t border-border p-4">
              {attachments.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-2">
                  {attachments.map((attachment, index) => (
                    <div
                      key={index}
                      className="relative inline-flex items-center gap-2 bg-muted px-3 py-2 rounded-lg"
                    >
                      {attachment.file_type === "image" ? (
                        <ImageIcon className="h-4 w-4" />
                      ) : (
                        <FileText className="h-4 w-4" />
                      )}
                      <span className="text-sm">{attachment.file.name}</span>
                      <button onClick={() => removeAttachment(index)} className="ml-2">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf,.doc,.docx"
                  multiple
                  className="hidden"
                  onChange={handleFileSelect}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={sending}
                >
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Input
                  placeholder="Type a message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  disabled={sending}
                />
                <Button
                  size="icon"
                  onClick={handleSendMessage}
                  disabled={sending || (!messageText.trim() && attachments.length === 0)}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Select a conversation to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

"use client"

import React, { useState, useEffect, useRef } from "react"
import { Mic, MicOff, Send, Volume2, VolumeX, Bot, Phone, Mail,BriefcaseBusiness,CalendarClock, HandCoins } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

const SpeechRecognitionAPI =
  typeof window !== "undefined"
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    : undefined

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export default function Page() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Bonjour ! Je suis l'assistante virtuelle de FMK Group. Comment puis-je vous aider aujourd'hui ? Vous pouvez me poser des questions sur nos services de communication, nos expertises ou prendre rendez-vous.",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState(true)

  const recognitionRef = useRef<any>(null)
  const synthesisRef = useRef<SpeechSynthesis | null>(null)
  const scrollAreaRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (SpeechRecognitionAPI) {
      recognitionRef.current = new SpeechRecognitionAPI()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = "fr-FR"

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        setInput(transcript)
        setIsListening(false)
      }

      recognitionRef.current.onerror = () => setIsListening(false)
      recognitionRef.current.onend = () => setIsListening(false)
    }

    if ("speechSynthesis" in window) {
      synthesisRef.current = window.speechSynthesis
    }

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop()
      if (synthesisRef.current) synthesisRef.current.cancel()
    }
  }, [])

  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [messages])

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      setIsListening(true)
      recognitionRef.current.start()
    }
  }

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    }
  }

  const speak = (text: string) => {
    if (synthesisRef.current && voiceEnabled) {
      synthesisRef.current.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = "fr-FR"
      utterance.rate = 0.9
      utterance.pitch = 1
      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)
      synthesisRef.current.speak(utterance)
    }
  }

  const stopSpeaking = () => {
    if (synthesisRef.current) {
      synthesisRef.current.cancel()
      setIsSpeaking(false)
    }
  }

  const sendMessage = async (messageContent: string) => {
    if (!messageContent.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageContent,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: messageContent, history: messages }),
      })

      if (!response.ok) throw new Error("Erreur de communication avec le serveur")

      const data = await response.json()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, assistantMessage])
      if (voiceEnabled) speak(data.response)
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Désolé, je rencontre des difficultés techniques. Veuillez réessayer ou nous contacter directement à contact@fmkgroup.com",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendMessage(input)
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-700 via-blue-700 to-blue-800 text-white shadow-2xl px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <Avatar className="h-14 w-14 border-3 border-white/30 shadow-lg">
              
              <AvatarFallback className="bg-blue-300 text-black font-bold text-lg"> FMK</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold">Assistante Virtuelle FMK</h1>
              <div className="flex items-center space-x-2 mt-1">
                <Badge className="bg-green-500 text-white text-xs  hover:text-white hover:bg-green-400 !important">● En ligne</Badge>
                <span className="hidden sm:inline  text-sm">Communication en Afrique</span>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className="text-white hover:bg- blue-600/50 p-4 rounded-full"
            title={voiceEnabled ? "Désactiver la voix" : "Activer la voix"}
          >
            {voiceEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Main Chat */}
      <div className="flex-1 flex flex-col w-full h-full">
        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full" ref={scrollAreaRef}>
            <div className="px-4 py-6 space-y-4 sm:px-6 sm:space-y-6">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start space-x-3 ${
                    msg.role === "user" ? "flex-row-reverse space-x-reverse" : ""
                  }`}
                >
                   <Avatar className="h-8 w-8 flex-shrink-0">
                      {msg.role === "user" ? (
                        <>
                          
                          <AvatarFallback className="bg-blue-500 text-white">
                            
                          </AvatarFallback>
                        </>
                      ) : (
                        <>
                          
                          <AvatarFallback className="bg-blue-200 text-white">
                            
                          </AvatarFallback>
                        </>
                      )}
                    </Avatar>
                  <div className={`flex-1 ${msg.role === "user" ? "text-right" : "text-left"}`}>
                    <div
                      className={`inline-block max-w-[85%] px-4 py-3 rounded-2xl shadow-sm ${
                        msg.role === "user"
                          ? "bg-blue-500 text-white rounded-br-md"
                          : "bg-gray-50 text-gray-800 rounded-bl-md border"
                      }`}
                    >
                      <p className="text-sm leading-relaxed break-words">{msg.content}</p>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{formatTime(msg.timestamp)}</p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex space-x-2 items-center text-sm text-gray-400">
                  <Bot className="h-4 w-4" /> réponse en cours...
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Input */}
        <div className="border-t bg-white px-5 py-4">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tapez votre message..."
              className="flex-1 rounded-full"
              disabled={isLoading}
            />
            <Button
              type="button"
              onClick={isListening ? stopListening : startListening}
              className={`rounded-full ${isListening ? "bg-blue-100 text-blue-500" : ""}`}
              size="icon"
            >
              {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full" size="icon">
              <Send className="h-5 w-5" />
            </Button>
          </form>
          <div className="mt-3 text-xs text-center text-gray-400">
            Posez-moi des questions sur nos services • FMK Group
          </div>
        </div>

        {/* Actions rapides */}
        <div className="bg-white px-6 py-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Button variant="outline" onClick={() => sendMessage("Quels sont vos services de communication ?")}>
            < BriefcaseBusiness className="mr-4 h-6 w-6" />
            Nos Services
          </Button>
          <Button variant="outline" onClick={() => sendMessage("Comment prendre rendez-vous ?")}>
            <CalendarClock className="mr-4 h-6 w-6" />
            Rendez-vous
          </Button>
          <Button variant="outline" onClick={() => sendMessage("Quels sont vos tarifs ?")}>
            < HandCoins className="mr-4 h-6 w-6" />
            Tarifs
          </Button>
        </div>

        {/* Footer */}
        <footer className="bg-slate-100 text-center text-sm text-gray-500 py-6">
          <div className="flex justify-center items-center gap-6">
            <span>
              <Mail className="inline-block h-6 w-6 mr-1" />
              contact@fmkgroup.com
            </span>
            <span>
              <Phone className="inline-block h-4 w-4 mr-1" />
              +225 07 07 90 47 68
            </span>
          </div>
        </footer>
      </div>
    </div>
  )
}

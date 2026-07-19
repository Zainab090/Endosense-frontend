import { useRef, useState } from "react";
import { MessageCircle, Mic, MicOff } from "lucide-react";
import { sendChatMessage } from "../api.js";
import EmergencyAlert from "./EmergencyAlert.jsx";
import { useSpeechToText } from "../hooks/useSpeechToText.js";

export default function Chat({ onEmergencyChange }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hi — I'm here to help you make sense of your symptoms. What's been going on?",
      citations: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [conversationId, setConversationId] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [emergency, setEmergency] = useState(false);
  const bottomRef = useRef(null);

  const { supported: micSupported, listening, toggle: toggleMic } = useSpeechToText((transcript) => {
    setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
  });

  async function handleSend() {
    const text = input.trim();
    if (!text || sending) return;

    setMessages((prev) => [...prev, { role: "user", content: text, citations: [] }]);
    setInput("");
    setSending(true);
    setError("");

    try {
      const res = await sendChatMessage({ conversation_id: conversationId, message: text });
      if (res.emergency_flag) {
        // Emergency responses short-circuit straight to the takeover screen —
        // they never render as a normal chat bubble.
        setEmergency(true);
        onEmergencyChange?.(true);
        return;
      }
      setConversationId(res.conversation_id);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.reply, citations: res.citations },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }

  if (emergency) {
    return (
      <EmergencyAlert
        onDismiss={() => {
          setEmergency(false);
          onEmergencyChange?.(false);
        }}
      />
    );
  }

  return (
    <div className="screen" style={{ display: "flex", flexDirection: "column" }}>
      <div className="section-header">
        <span className="icon-badge" style={{ background: "var(--primary-tint)" }}>
          <MessageCircle size={19} color="var(--primary)" />
        </span>
        <div>
          <h1 className="display" style={{ fontSize: 22, marginBottom: 0 }}>Symptom chat</h1>
          <p className="subtitle" style={{ margin: 0 }}>Educational — not a diagnosis</p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16, flex: 1 }}>
        {messages.map((m, i) => (
          <div key={i}>
            <div className={m.role === "user" ? "chat-bubble-user" : "chat-bubble-ai"}>
              {m.content}
            </div>
            {m.citations && m.citations.length > 0 && (
              <div style={{ fontSize: 11, color: "var(--ink-faint)", marginTop: 4 }}>
                Source: {m.citations.join(", ")}
              </div>
            )}
          </div>
        ))}
        {error && <div className="error-text">{error}</div>}
        <div ref={bottomRef} />
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 16, alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1 }}>
          <input
            placeholder={listening ? "Listening…" : "Type how you're feeling…"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            style={{ paddingRight: micSupported ? 38 : undefined }}
          />
          {micSupported && (
            <button
              type="button"
              onClick={toggleMic}
              aria-label={listening ? "Stop voice input" : "Start voice input"}
              className={listening ? "mic-btn mic-btn--active" : "mic-btn"}
              style={{ top: "50%", transform: "translateY(-50%)" }}
            >
              {listening ? <MicOff size={15} /> : <Mic size={15} />}
            </button>
          )}
        </div>
        <button className="btn-primary" style={{ width: "auto", padding: "10px 16px" }} onClick={handleSend} disabled={sending}>
          Send
        </button>
      </div>
    </div>
  );
}

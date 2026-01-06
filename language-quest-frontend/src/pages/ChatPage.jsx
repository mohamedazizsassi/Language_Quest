import React, { useState } from 'react'
import { llamaApi } from '../services/llamaApi'

function ChatPage({ userProfile }) {
  const [messages, setMessages] = useState([
    {
      id: '1',
      sender: 'ai',
      content: `¡Hola! How can I help you practice ${userProfile?.targetLanguage || 'Spanish'} today?`,
      timestamp: new Date()
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState(null)

  const buildContext = (allMessages) => {
    const system = {
      role: 'system',
      content: `You are a friendly language tutor. The user is learning ${userProfile?.targetLanguage || 'Spanish'} at level ${userProfile?.level || 'A1'}. Reply in a helpful, encouraging way.`
    }
    const recent = allMessages
      .slice(-10)
      .map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.content
      }))
    return [system, ...recent]
  }

  const handleSendMessage = async () => {
    if (inputMessage.trim() === '' || isSending) return

    const newMessage = {
      id: Date.now().toString(),
      sender: 'user',
      content: inputMessage,
      timestamp: new Date()
    }

    const nextMessages = [...messages, newMessage]
    setMessages(nextMessages)
    setInputMessage('')

    setIsSending(true)
    setError(null)

    try {
      const context = buildContext(nextMessages)
      const result = await llamaApi.chat(newMessage.content, context)
      const aiText = result?.response || 'Sorry, I had trouble responding.'
      const aiResponse = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        content: aiText,
        timestamp: new Date()
      }
      setMessages((prev) => [...prev, aiResponse])
    } catch (e) {
      setError(e?.message || 'Failed to send message')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="chat-page">
      <div className="chat-header">
        <h1>💬 Practice Chat</h1>
        <p>Practice {userProfile?.targetLanguage || 'Spanish'} conversation with AI</p>
      </div>

      <div className="chat-container">
        <div className="messages">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`message ${message.sender === 'user' ? 'user-message' : 'ai-message'}`}
            >
              <div className="message-content">
                <p>{message.content}</p>
                <span className="message-time">
                  {message.timestamp.toLocaleTimeString()}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="chat-input">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Type your message in Spanish..."
            disabled={isSending}
          />
          <button className="btn-primary" onClick={handleSendMessage} disabled={isSending}>
            {isSending ? 'Sending...' : 'Send'}
          </button>
        </div>

        {error && (
          <div className="feedback incorrect" style={{ marginTop: '1rem' }}>
            <p>{error}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatPage

import { useEffect, useRef } from 'react';
import { Card } from 'antd';

interface Message {
    type: string;
    content: string;
    timestamp: Date;
}

interface Props {
    messages: Message[];
}

export default function ChatSimulator({ messages }: Props) {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', padding: '16px' }}>
            <h2 style={{ margin: '0 0 16px 0' }}>📱 模擬 Telegram 對話</h2>
            <Card
                style={{
                    flex: 1,
                    overflow: 'auto',
                    background: '#f5f5f5'
                }}
                bodyStyle={{ padding: '12px' }}
            >
                {messages.length === 0 ? (
                    <div style={{ textAlign: 'center', color: '#999', padding: '40px' }}>
                        等待訊息...
                    </div>
                ) : (
                    <div>
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                style={{
                                    background: 'white',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    marginBottom: '8px',
                                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
                                }}
                            >
                                <div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>
                                    {msg.timestamp.toLocaleTimeString('zh-TW')}
                                </div>
                                <div style={{ whiteSpace: 'pre-wrap' }}>
                                    {msg.content}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </Card>
        </div>
    );
}

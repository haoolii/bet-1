import { useState, useEffect } from 'react';
import { Layout } from 'antd';
import ChatSimulator from './components/ChatSimulator';
import ControlPanel from './components/ControlPanel';
import { sandboxApi } from './services/api';
import './App.css';

const { Header, Content } = Layout;

function App() {
    const [messages, setMessages] = useState<any[]>([]);
    const [stats, setStats] = useState({
        userCount: 0,
        totalBalance: 0,
        gameStatus: 'IDLE',
        poolBalance: 0,
    });

    // Poll for messages
    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const response = await sandboxApi.getMessages();
                const fetchedMessages = response.data.map((msg: any) => ({
                    type: 'bot',
                    content: msg.text,
                    timestamp: new Date(msg.timestamp),
                }));
                setMessages(fetchedMessages);
            } catch (error) {
                console.error('Failed to fetch messages:', error);
            }
        };

        fetchMessages();
        const interval = setInterval(fetchMessages, 1000); // Poll every second

        return () => clearInterval(interval);
    }, []);

    const addMessage = (message: any) => {
        setMessages(prev => [...prev, { ...message, timestamp: new Date() }]);
    };

    return (
        <Layout style={{ height: '100vh' }}>
            <Header style={{
                background: '#001529',
                color: 'white',
                fontSize: '20px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <span>🧪 Sandbox - 壓力測試系統</span>
                <span style={{ fontSize: '14px', fontWeight: 'normal', color: '#52c41a' }}>
                    SANDBOX MODE
                </span>
            </Header>
            <Content style={{ display: 'flex', height: 'calc(100vh - 64px)' }}>
                <div style={{ flex: 1, borderRight: '1px solid #f0f0f0' }}>
                    <ChatSimulator messages={messages} />
                </div>
                <div style={{ width: '500px' }}>
                    <ControlPanel
                        onMessage={addMessage}
                        stats={stats}
                        onStatsUpdate={setStats}
                    />
                </div>
            </Content>
        </Layout>
    );
}

export default App;

import { useState, useEffect } from 'react';
import { Card, Table, Tag, Statistic, Row, Col, message } from 'antd';
import { getCurrentGame, getGameHistory, getPool } from '../api/client';

export default function GamesPage() {
    const [loading, setLoading] = useState(false);
    const [currentGame, setCurrentGame] = useState<any>(null);
    const [history, setHistory] = useState([]);
    const [pool, setPool] = useState(0);

    const loadData = async () => {
        setLoading(true);
        try {
            const [gameRes, historyRes, poolRes] = await Promise.all([
                getCurrentGame(),
                getGameHistory(20),
                getPool(),
            ]);
            setCurrentGame(gameRes.data);
            setHistory(historyRes.data);
            setPool(poolRes.data.balance);
        } catch (error) {
            message.error('載入資料失敗');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 5000); // 每 5 秒更新
        return () => clearInterval(interval);
    }, []);

    const statusColor: Record<string, string> = {
        BETTING_OPEN: 'green',
        BETTING_CLOSING: 'orange',
        BETTING_CLOSED: 'red',
        ROLLING: 'blue',
        SETTLING: 'purple',
        REST: 'default',
    };

    const statusText: Record<string, string> = {
        BETTING_OPEN: '開放下注',
        BETTING_CLOSING: '即將封盤',
        BETTING_CLOSED: '已封盤',
        ROLLING: '擲骰中',
        SETTLING: '結算中',
        REST: '休息中',
    };

    const historyColumns = [
        {
            title: '遊戲 ID',
            dataIndex: 'id',
            key: 'id',
            render: (text: string) => text.slice(0, 8),
        },
        {
            title: '骰子結果',
            key: 'dice',
            render: (_: any, record: any) =>
                record.dice1 ? `${record.dice1} + ${record.dice2} + ${record.dice3} = ${record.sum}` : '-',
        },
        {
            title: '下注數',
            dataIndex: 'bets',
            key: 'bets',
            render: (bets: any[]) => bets.length,
        },
        {
            title: '結束時間',
            dataIndex: 'endedAt',
            key: 'endedAt',
            render: (date: string) => new Date(date).toLocaleString('zh-TW'),
        },
    ];

    return (
        <div>
            <h1>遊戲監控</h1>

            <Row gutter={16} style={{ marginBottom: 24 }}>
                <Col span={8}>
                    <Card>
                        <Statistic title="彩池餘額" value={pool} suffix="元" />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="當前狀態"
                            value={currentGame ? statusText[currentGame.status] : '無遊戲'}
                            valueStyle={{ color: currentGame ? statusColor[currentGame.status] : 'gray' }}
                        />
                    </Card>
                </Col>
                <Col span={8}>
                    <Card>
                        <Statistic
                            title="當前下注數"
                            value={currentGame?.bets?.length || 0}
                            suffix="筆"
                        />
                    </Card>
                </Col>
            </Row>

            {currentGame && (
                <Card title="當前遊戲" style={{ marginBottom: 24 }}>
                    <p>
                        <strong>遊戲 ID:</strong> {currentGame.id}
                    </p>
                    <p>
                        <strong>狀態:</strong>{' '}
                        <Tag color={statusColor[currentGame.status]}>
                            {statusText[currentGame.status]}
                        </Tag>
                    </p>
                    {currentGame.bets && currentGame.bets.length > 0 && (
                        <div>
                            <strong>下注清單:</strong>
                            <ul>
                                {currentGame.bets.map((bet: any) => (
                                    <li key={bet.id}>
                                        {bet.member.username || '匿名'} - {bet.betType} {bet.amount} 元
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </Card>
            )}

            <Card title="遊戲歷史">
                <Table
                    loading={loading}
                    dataSource={history}
                    columns={historyColumns}
                    rowKey="id"
                />
            </Card>
        </div>
    );
}

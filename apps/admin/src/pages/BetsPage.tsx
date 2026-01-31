import { useState, useEffect } from 'react';
import { Table, Card, Tag, Space, Input } from 'antd';
import { getBets } from '../api/client';
import dayjs from 'dayjs';

const { Search } = Input;

export default function BetsPage() {
    const [loading, setLoading] = useState(false);
    const [data, setData] = useState([]);

    const loadData = async (tid = '') => {
        setLoading(true);
        try {
            const res = await getBets(tid);
            setData(res.data);
        } catch (error) {
            console.error('載入投注記錄失敗');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const columns = [
        {
            title: '時間',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
        },
        {
            title: '用戶 (ID)',
            key: 'member',
            render: (_: any, record: any) => (
                <span>
                    {record.member?.username || '匿名'} ({record.telegramId})
                </span>
            ),
        },
        {
            title: '類型',
            dataIndex: 'betType',
            key: 'betType',
            render: (type: string) => (
                <Tag color="blue">{type}</Tag>
            ),
        },
        {
            title: '金額',
            dataIndex: 'amount',
            key: 'amount',
            render: (amount: number) => `￥${amount.toFixed(2)}`,
        },
        {
            title: '結果',
            dataIndex: 'result',
            key: 'result',
            render: (result: string, record: any) => {
                if (!result) return <Tag>進行中</Tag>;
                return result === 'WIN' ?
                    <Tag color="success">贏 (+{record.winAmount?.toFixed(2)})</Tag> :
                    <Tag color="error">輸</Tag>;
            }
        },
        {
            title: '骰子',
            key: 'dice',
            render: (_: any, record: any) => record.game?.sum ? (
                <span>{record.game.dice1}, {record.game.dice2}, {record.game.dice3} (和:{record.game.sum})</span>
            ) : '-',
        }
    ];

    return (
        <div>
            <h1>投注記錄</h1>

            <Card style={{ marginBottom: 16 }}>
                <Space>
                    <Search
                        placeholder="搜尋 Telegram ID"
                        onSearch={(v) => {
                            loadData(v);
                        }}
                        style={{ width: 300 }}
                        allowClear
                    />
                </Space>
            </Card>

            <Card>
                <Table
                    columns={columns}
                    dataSource={data}
                    rowKey="id"
                    loading={loading}
                    pagination={{ pageSize: 20 }}
                />
            </Card>
        </div>
    );
}

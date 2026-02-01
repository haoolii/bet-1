import { useState } from 'react';
import { Card, Select, InputNumber, Slider, Button, message, Space, Progress } from 'antd';
import { ThunderboltOutlined } from '@ant-design/icons';
import { sandboxApi } from '../services/api';

interface Props {
    onMessage: (message: any) => void;
}

const BET_TYPES = [
    { value: '大', label: '大' },
    { value: '小', label: '小' },
    { value: '豹子', label: '豹子' },
    { value: '和值3', label: '和值 3' },
    { value: '和值10', label: '和值 10' },
    { value: '和值18', label: '和值 18' },
];

export default function BulkBetting({ onMessage }: Props) {
    const [betType, setBetType] = useState('大');
    const [minAmount, setMinAmount] = useState(10);
    const [maxAmount, setMaxAmount] = useState(100);
    const [participation, setParticipation] = useState(50);
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState({ success: 0, failed: 0, total: 0 });

    const handleBulkBet = async () => {
        setLoading(true);
        setProgress({ success: 0, failed: 0, total: 0 });

        try {
            const res = await sandboxApi.bulkBet({
                betType,
                minAmount,
                maxAmount,
                participationRate: participation / 100,
            });

            setProgress(res.data);
            message.success(`批量下注完成！成功 ${res.data.success} 筆，失敗 ${res.data.failed} 筆`);

            onMessage({
                type: 'bulk_bet',
                content: `批量下注：${betType}\n成功：${res.data.success} 筆\n失敗：${res.data.failed} 筆`,
            });
        } catch (error: any) {
            message.error(error.response?.data?.error || '批量下注失敗');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Card title="下注設定" size="small">
                <Space direction="vertical" style={{ width: '100%' }}>
                    <div>
                        <label>下注類型：</label>
                        <Select
                            value={betType}
                            onChange={setBetType}
                            options={BET_TYPES}
                            style={{ width: '100%', marginTop: 8 }}
                        />
                    </div>

                    <div>
                        <label>金額範圍：</label>
                        <Space style={{ width: '100%', marginTop: 8 }}>
                            <InputNumber
                                min={1}
                                max={10000}
                                value={minAmount}
                                onChange={(val) => setMinAmount(val || 10)}
                                placeholder="最小"
                            />
                            <span>~</span>
                            <InputNumber
                                min={1}
                                max={10000}
                                value={maxAmount}
                                onChange={(val) => setMaxAmount(val || 100)}
                                placeholder="最大"
                            />
                        </Space>
                    </div>

                    <div>
                        <label>參與比例：{participation}%</label>
                        <Slider
                            min={0}
                            max={100}
                            value={participation}
                            onChange={setParticipation}
                            marks={{ 0: '0%', 50: '50%', 100: '100%' }}
                            style={{ marginTop: 8 }}
                        />
                    </div>

                    <Button
                        type="primary"
                        danger
                        icon={<ThunderboltOutlined />}
                        onClick={handleBulkBet}
                        loading={loading}
                        block
                        size="large"
                    >
                        批量下注
                    </Button>
                </Space>
            </Card>

            {progress.total > 0 && (
                <Card title="執行結果" size="small">
                    <Space direction="vertical" style={{ width: '100%' }}>
                        <div>
                            <div style={{ marginBottom: 8 }}>
                                成功：{progress.success} / {progress.total}
                            </div>
                            <Progress
                                percent={Math.round((progress.success / progress.total) * 100)}
                                status={progress.failed > 0 ? 'exception' : 'success'}
                            />
                        </div>
                        {progress.failed > 0 && (
                            <div style={{ color: '#ff4d4f' }}>
                                失敗：{progress.failed} 筆
                            </div>
                        )}
                    </Space>
                </Card>
            )}
        </Space>
    );
}

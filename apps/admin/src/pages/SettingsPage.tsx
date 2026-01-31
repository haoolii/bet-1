import { useState, useEffect } from 'react';
import { Card, Form, Input, InputNumber, Button, message, Divider } from 'antd';
import { getConfig, updateConfig, getPool, adjustPool, initializePool } from '../api/client';

export default function SettingsPage() {
    const [configForm] = Form.useForm();
    const [poolForm] = Form.useForm();
    const [poolData, setPoolData] = useState<any>({ balance: 0, totalCommission: 0 });

    const loadData = async () => {
        try {
            const [configRes, poolRes] = await Promise.all([getConfig(), getPool()]);
            configForm.setFieldsValue(configRes.data);
            const rates = configRes.data.payout_rates ? JSON.parse(configRes.data.payout_rates) : {};
            setPoolData(poolRes.data);
            return rates;
        } catch (error) {
            message.error('載入設定失敗');
            return {};
        }
    };

    const [payoutRates, setPayoutRates] = useState<any>({});

    useEffect(() => {
        loadData().then(rates => setPayoutRates(rates));
    }, []);

    const handleConfigSubmit = async (values: any) => {
        try {
            // 如果有 payoutRates，要轉成 JSON 字串
            const updates = { ...values };
            if (payoutRates && Object.keys(payoutRates).length > 0) {
                updates.payout_rates = JSON.stringify(payoutRates);
            }
            await updateConfig(updates);
            message.success('設定已更新');
        } catch (error) {
            message.error('更新失敗');
        }
    };

    const defaultRates = {
        '大': 1, '小': 1, '豹子': 10,
        '和值3': 50, '和值4': 30, '和值5': 18, '和值6': 14,
        '和值7': 12, '和值8': 8, '和值9': 6, '和值10': 6,
        '和值11': 6, '和值12': 6, '和值13': 8, '和值14': 12,
        '和值15': 14, '和值16': 18, '和值17': 30, '和值18': 50
    };

    const mergedRates = { ...defaultRates, ...payoutRates };

    const handlePoolAdjust = async (values: any) => {
        try {
            await adjustPool(values.amount);
            message.success('彩池已調整');
            loadData();
            poolForm.resetFields();
        } catch (error) {
            message.error('調整失敗');
        }
    };

    const handlePoolInit = async (values: any) => {
        try {
            await initializePool(values.initialAmount);
            message.success('彩池已初始化');
            loadData();
        } catch (error: any) {
            message.error(error.response?.data?.error || '初始化失敗');
        }
    };

    return (
        <div>
            <h1>系統設定</h1>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                <Card title="彩池管理">
                    {poolData.balance === 0 ? (
                        <div>
                            <p style={{ color: '#ff4d4f' }}>⚠️ 彩池尚未初始化，請先設定初始金額。</p>
                            <Form onFinish={handlePoolInit} layout="inline">
                                <Form.Item
                                    name="initialAmount"
                                    label="初始金額"
                                    rules={[{ required: true, message: '請輸入初始金額' }]}
                                >
                                    <InputNumber min={1} style={{ width: 140 }} />
                                </Form.Item>
                                <Form.Item>
                                    <Button type="primary" htmlType="submit">
                                        初始化
                                    </Button>
                                </Form.Item>
                            </Form>
                        </div>
                    ) : (
                        <>
                            <p>
                                <strong>當前彩池餘額:</strong> <span style={{ fontSize: '18px', color: '#1890ff' }}>{poolData.balance.toFixed(2)}</span> 元
                            </p>
                            <Form form={poolForm} onFinish={handlePoolAdjust} layout="inline">
                                <Form.Item
                                    name="amount"
                                    label="調整金額"
                                    rules={[{ required: true, message: '請輸入金額' }]}
                                >
                                    <InputNumber placeholder="正數增加，負數扣除" style={{ width: 180 }} />
                                </Form.Item>
                                <Form.Item>
                                    <Button type="primary" htmlType="submit">
                                        調整
                                    </Button>
                                </Form.Item>
                            </Form>
                        </>
                    )}
                </Card>

                <Card title="收益統計">
                    <p>
                        <strong>累積水錢收入 (Commission):</strong>
                    </p>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#52c41a', margin: '16px 0' }}>
                        {poolData.totalCommission?.toFixed(2) || '0.00'} 元
                    </div>
                    <p style={{ color: '#8c8c8c', fontSize: '12px' }}>
                        * 水錢是在用戶中獎時，從獎金中抽取的固定比例手續費。
                    </p>
                </Card>
            </div>

            <Card title="系統參數與賠率">
                <Form
                    form={configForm}
                    onFinish={handleConfigSubmit}
                    layout="vertical"
                >
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                        <Form.Item label="Telegram Bot Token" name="botToken">
                            <Input.Password />
                        </Form.Item>
                        <Form.Item label="遊戲群組 ID" name="gameGroupId">
                            <Input />
                        </Form.Item>
                        <Form.Item label="水錢比例 (%)" name="commission_rate">
                            <InputNumber min={0} max={100} precision={2} style={{ width: '100%' }} placeholder="例如：5 代表 5%" />
                        </Form.Item>
                        <Form.Item label="下注時間（秒）" name="bettingDuration">
                            <InputNumber min={10} max={300} style={{ width: '100%' }} />
                        </Form.Item>
                        <Form.Item label="休息時間（秒）" name="restDuration">
                            <InputNumber min={5} max={60} style={{ width: '100%' }} />
                        </Form.Item>
                    </div>

                    <Divider orientation="left">賠率設定 (1 代表 1 賠 1，不含本金)</Divider>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
                        {Object.entries(mergedRates).map(([type, rate]: [string, any]) => (
                            <div key={type} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={{ marginRight: '8px', minWidth: '40px' }}>{type}:</span>
                                <InputNumber
                                    min={0.1}
                                    step={0.1}
                                    value={rate}
                                    onChange={(val) => {
                                        setPayoutRates({ ...mergedRates, [type]: val });
                                    }}
                                />
                            </div>
                        ))}
                    </div>

                    <Form.Item>
                        <Button type="primary" htmlType="submit" size="large" block>
                            儲存所有設定
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
}

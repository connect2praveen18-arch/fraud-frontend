

import React, { useEffect, useState, useRef } from 'react';
import { getAccount, getTransactions, createTransaction } from './api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import axios from 'axios';

function Dashboard() {
    const [account, setAccount] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [message, setMessage] = useState('');
    const [alerts, setAlerts] = useState([]);
    const [question, setQuestion] = useState('');
    const [aiReply, setAiReply] = useState('');
    const [aiLoading, setAiLoading] = useState(false);
    const stompClient = useRef(null);
    const name = localStorage.getItem('name');
    const userId = 2;

    useEffect(() => {
        loadData();
        connectWebSocket();
        return () => {
            if (stompClient.current) stompClient.current.deactivate();
        };
    }, []);

    const connectWebSocket = () => {
        const client = new Client({
            webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
            onConnect: () => {
                client.subscribe('/topic/fraud-alerts', (msg) => {
                    const alert = JSON.parse(msg.body);
                    setAlerts(prev => [alert, ...prev]);
                });
            }
        });
        client.activate();
        stompClient.current = client;
    };

    const loadData = async () => {
        try {
            const accRes = await getAccount(userId);
            setAccount(accRes.data);
            const txnRes = await getTransactions(accRes.data.id);
            setTransactions(txnRes.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleTransaction = async (txnType) => {
        try {
            await createTransaction({
                accountId: String(account.id),
                txnType, amount, description
            });
            setMessage(`${txnType} of ₹${amount} done!`);
            setAmount('');
            setDescription('');
            loadData();
        } catch (err) {
            setMessage('Transaction failed');
        }
    };

    const handleAskAI = async () => {
        if (!question.trim()) return;
        setAiLoading(true);
        try {
            const res = await axios.post('http://localhost:8080/api/ai/advice', {
                accountId: account.id,
                question
            });
            setAiReply(res.data.reply);
        } catch (err) {
            setAiReply('Could not get advice. Try again.');
        }
        setAiLoading(false);
    };

    const chartData = transactions.slice(-5).map((t, i) => ({
        name: `Txn ${i + 1}`,
        amount: Number(t.amount)
    }));

    return (
        <div style={styles.container}>
            {/* Header */}
            <div style={styles.header}>
                <h2 style={styles.logo}>FraudShield</h2>
                <span style={styles.welcome}>Welcome, {name}</span>
                <button style={styles.logout} onClick={() => {
                    localStorage.clear(); window.location.reload();
                }}>Logout</button>
            </div>

            <div style={styles.body}>
                {/* Account Card */}
                <div style={styles.card}>
                    <p style={styles.label}>Account Number</p>
                    <p style={styles.value}>{account?.accountNumber}</p>
                    <p style={styles.label}>Balance</p>
                    <p style={styles.bigValue}>₹{account?.balance || 0}</p>
                </div>

                {/* Transaction Form */}
                <div style={styles.card}>
                    <p style={styles.label}>New Transaction</p>
                    <input style={styles.input} placeholder="Amount"
                        value={amount} onChange={e => setAmount(e.target.value)}/>
                    <input style={styles.input} placeholder="Description"
                        value={description} onChange={e => setDescription(e.target.value)}/>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button style={styles.creditBtn}
                            onClick={() => handleTransaction('CREDIT')}>Credit</button>
                        <button style={styles.debitBtn}
                            onClick={() => handleTransaction('DEBIT')}>Debit</button>
                    </div>
                    {message && <p style={styles.message}>{message}</p>}
                </div>

                {/* Live Fraud Alerts */}
                <div style={styles.card}>
                    <p style={styles.label}>
                        Live Fraud Alerts
                        <span style={styles.liveDot}>● LIVE</span>
                    </p>
                    {alerts.length === 0
                        ? <p style={styles.noAlert}>No alerts yet</p>
                        : alerts.map((a, i) => (
                            <div key={i} style={styles.alertBox}>
                                <p style={styles.alertTitle}>
                                    FRAUD DETECTED — Score: {a.riskScore}
                                </p>
                                <p style={styles.alertSub}>
                                    ₹{a.amount} — {a.reason}
                                </p>
                            </div>
                        ))
                    }
                </div>

                {/* AI Advisor */}
                <div style={styles.card}>
                    <p style={styles.label}>AI Financial Advisor</p>
                    <input style={styles.input}
                        placeholder="Ask about your finances..."
                        value={question}
                        onChange={e => setQuestion(e.target.value)}/>
                    <button style={styles.aiBtn} onClick={handleAskAI}>
                        {aiLoading ? 'Thinking...' : 'Ask AI'}
                    </button>
                    {aiReply && (
                        <div style={styles.aiReply}>
                            <p style={styles.aiText}>{aiReply}</p>
                        </div>
                    )}
                </div>

                {/* Chart */}
                <div style={styles.card}>
                    <p style={styles.label}>Last 5 Transactions</p>
                    <ResponsiveContainer width="100%" height={150}>
                        <BarChart data={chartData}>
                            <XAxis dataKey="name" stroke="#6b7280"/>
                            <YAxis stroke="#6b7280"/>
                            <Tooltip/>
                            <Bar dataKey="amount" fill="#7c3aed"/>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Transaction List */}
                <div style={styles.card}>
                    <p style={styles.label}>Recent Transactions</p>
                    {transactions.slice().reverse().map((t, i) => (
                        <div key={i} style={styles.txnRow}>
                            <span style={styles.txnDesc}>{t.description}</span>
                            <span style={{
                                color: t.txnType === 'CREDIT' ? '#34d399' : '#f87171',
                                fontWeight: 500
                            }}>
                                {t.txnType === 'CREDIT' ? '+' : '-'}₹{t.amount}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: { backgroundColor: '#0f1420', minHeight: '100vh', color: '#e5e7eb' },
    header: {
        backgroundColor: '#1a1f2e', padding: '16px 24px',
        display: 'flex', alignItems: 'center', gap: '16px'
    },
    logo: { color: '#a78bfa', margin: 0 },
    welcome: { color: '#9ca3af', fontSize: '14px', marginLeft: 'auto' },
    logout: {
        backgroundColor: '#374151', color: '#e5e7eb',
        border: 'none', borderRadius: '6px',
        padding: '6px 12px', cursor: 'pointer'
    },
    body: {
        padding: '24px',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '16px'
    },
    card: { backgroundColor: '#1a1f2e', borderRadius: '12px', padding: '20px' },
    label: { color: '#6b7280', fontSize: '12px', margin: '0 0 8px 0' },
    value: { color: '#e5e7eb', fontSize: '14px', margin: '0 0 12px 0' },
    bigValue: { color: '#34d399', fontSize: '24px', fontWeight: 'bold', margin: 0 },
    input: {
        width: '100%', padding: '8px', marginBottom: '8px',
        borderRadius: '6px', border: '1px solid #374151',
        backgroundColor: '#0f1420', color: '#e5e7eb',
        fontSize: '13px', boxSizing: 'border-box'
    },
    creditBtn: {
        flex: 1, padding: '8px', borderRadius: '6px',
        backgroundColor: '#065f46', color: '#34d399',
        border: 'none', cursor: 'pointer'
    },
    debitBtn: {
        flex: 1, padding: '8px', borderRadius: '6px',
        backgroundColor: '#450a0a', color: '#f87171',
        border: 'none', cursor: 'pointer'
    },
    message: { color: '#fbbf24', fontSize: '13px', marginTop: '8px' },
    liveDot: { color: '#34d399', fontSize: '11px', marginLeft: '8px' },
    noAlert: { color: '#4b5563', fontSize: '13px' },
    alertBox: {
        backgroundColor: '#450a0a', border: '1px solid #7f1d1d',
        borderRadius: '8px', padding: '10px', marginBottom: '8px'
    },
    alertTitle: { color: '#f87171', fontSize: '12px', fontWeight: 500, margin: '0 0 4px 0' },
    alertSub: { color: '#fca5a5', fontSize: '11px', margin: 0 },
    aiBtn: {
        width: '100%', padding: '8px', borderRadius: '6px',
        backgroundColor: '#4c1d95', color: '#c4b5fd',
        border: 'none', cursor: 'pointer', marginBottom: '8px'
    },
    aiReply: {
        backgroundColor: '#1e1b4b', borderRadius: '8px',
        padding: '12px', marginTop: '8px'
    },
    aiText: { color: '#c4b5fd', fontSize: '13px', margin: 0, lineHeight: '1.6' },
    txnRow: {
        display: 'flex', justifyContent: 'space-between',
        padding: '8px 0', borderBottom: '1px solid #1f2937', fontSize: '13px'
    },
    txnDesc: { color: '#9ca3af' }
};

export default Dashboard;
 import React, { useState } from 'react';
import { login } from './api';

function Login({ onLogin }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = async () => {
        try {
            const res = await login({ email, password });
            // save token and user info in browser storage
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('name', res.data.name);
            localStorage.setItem('email', res.data.email);
            onLogin(); // tell App.js login was successful
        } catch (err) {
            setError('Invalid email or password');
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>FraudShield</h2>
                <p style={styles.subtitle}>AI-Powered Banking Security</p>

                {error && <p style={styles.error}>{error}</p>}

                <input
                    style={styles.input}
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <input
                    style={styles.input}
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <button style={styles.button} onClick={handleLogin}>
                    Login
                </button>
            </div>
        </div>
    );
}

const styles = {
    container: {
        display: 'flex', justifyContent: 'center',
        alignItems: 'center', height: '100vh',
        backgroundColor: '#0f1420'
    },
    card: {
        backgroundColor: '#1a1f2e', padding: '40px',
        borderRadius: '12px', width: '320px',
        display: 'flex', flexDirection: 'column', gap: '12px'
    },
    title: { color: '#a78bfa', textAlign: 'center', margin: 0 },
    subtitle: { color: '#6b7280', textAlign: 'center', margin: 0, fontSize: '13px' },
    input: {
        padding: '10px', borderRadius: '6px',
        border: '1px solid #374151', backgroundColor: '#0f1420',
        color: '#e5e7eb', fontSize: '14px'
    },
    button: {
        padding: '10px', borderRadius: '6px',
        backgroundColor: '#7c3aed', color: 'white',
        border: 'none', cursor: 'pointer', fontSize: '14px'
    },
    error: { color: '#f87171', fontSize: '13px', textAlign: 'center' }
};

export default Login;
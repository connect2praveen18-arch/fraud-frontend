 import React, { useState } from 'react';
import Login from './Login';
import Dashboard from './Dashboard';

function App() {
    const [loggedIn, setLoggedIn] = useState(
        !!localStorage.getItem('token')
    );

    return loggedIn
        ? <Dashboard />
        : <Login onLogin={() => setLoggedIn(true)} />;
}

export default App;
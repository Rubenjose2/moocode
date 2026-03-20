import React, { useState } from 'react';
import LoginScreen from './LoginScreen';
import RegisterScreen from './RegisterScreen';

export default function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  if (mode === 'register') {
    return <RegisterScreen onSwitchToLogin={() => setMode('login')} />;
  }
  return <LoginScreen onSwitchToRegister={() => setMode('register')} />;
}

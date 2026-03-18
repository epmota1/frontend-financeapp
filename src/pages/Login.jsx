import { useNavigate } from 'react-router-dom';
import React, { useState } from 'react';
import api from '../services/api';

function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    try {
      const response = await api.post('/login', { email, senha });
      
      localStorage.setItem('token', response.data.token);
      console.log('TOKEN:', response.data.token);
      
      alert('Sucesso! Token gerado.');
      navigate('/dashboard');
      
    } catch (error) {
      console.error(error);
      alert('Erro ao logar. Verifique o terminal do Backend.');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
      <div style={{ background: 'white', padding: '30px', borderRadius: '10px', color: 'black' }}>
        <h2>MyFinance - Login</h2>
        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input type="email" placeholder="E-mail" onChange={e => setEmail(e.target.value)} />
          <input type="password" placeholder="Senha" onChange={e => setSenha(e.target.value)} />
          <button type="submit" style={{ cursor: 'pointer' }}>Entrar</button>
        </form>
      </div>
    </div>
  );
}

export default Login;
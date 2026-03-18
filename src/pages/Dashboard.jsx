import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function Dashboard() {
  const navigate = useNavigate();
  
  // Estados de Dados
  const [transactions, setTransactions] = useState([]);
  const [resumo, setResumo] = useState({ saldo: 0, receitas: 0, despesas: 0 });
  const [chartData, setChartData] = useState([]);

  // Estados do Formulário de Transação (Usados para Novo e Editar)
  const [editandoId, setEditandoId] = useState(null); 
  const [titulo, setTitulo] = useState('');
  const [valor, setValor] = useState('');
  const [tipo, setTipo] = useState('entrada');

  // Estados do Perfil
  const [perfil, setPerfil] = useState({ nome: '', telefone: '' });
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const loadData = async () => {
    try {
      const response = await api.get('/transactions');
      const lista = response.data;
      setTransactions(lista);

      let ent = 0;
      let sai = 0;
      lista.forEach(t => {
        if (t.tipo === 'entrada') ent += Number(t.valor);
        else sai += Number(t.valor);
      });

      setResumo({ receitas: ent, despesas: sai, saldo: ent - sai });
      setChartData([
        { name: 'Receitas', value: ent, color: '#27ae60' },
        { name: 'Despesas', value: sai, color: '#c0392b' }
      ]);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        navigate('/login');
      }
    }
  };

  useEffect(() => { loadData(); }, []);

  // --- FUNÇÃO PARA PREPARAR A EDIÇÃO ---
  function prepararEdicao(t) {
    setEditandoId(t.id);
    setTitulo(t.titulo);
    setValor(t.valor);
    setTipo(t.tipo);
    // Rola para o formulário de transação
    document.getElementById('form-transacao').scrollIntoView({ behavior: 'smooth' });
  }

  // --- FUNÇÃO PARA SALVAR (CRIA OU EDITA) ---
  async function handleSaveTransaction(e) {
    e.preventDefault();
    try {
      if (editandoId) {
        // Se estiver editando, chama o PUT
        await api.put(`/transactions/${editandoId}`, { titulo, valor: Number(valor), tipo });
        setEditandoId(null);
      } else {
        // Se for nova, chama o POST
        await api.post('/transactions', { titulo, valor: Number(valor), tipo });
      }
      
      setTitulo(''); 
      setValor('');
      loadData();
    } catch (err) { 
      alert(err.response?.data?.error || "Erro ao salvar"); 
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Deseja mesmo apagar essa transação?")) return;
    try { 
      await api.delete(`/transactions/${id}`); 
      loadData(); 
    } catch (err) { alert("Erro ao apagar"); }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  async function handleUpdateProfile(e) {
    e.preventDefault();
    try {
      await api.put('/user/profile', { 
        nome: perfil.nome, 
        telefone: perfil.telefone,
        senha: novaSenha,
        confirmarSenha: confirmarSenha
      });
      alert("Perfil atualizado!");
      setNovaSenha('');
      setConfirmarSenha('');
    } catch (err) {
      alert("Erro ao atualizar perfil");
    }
  }

  return (
    <div style={{ padding: '30px', color: 'white', backgroundColor: '#121212', minHeight: '100vh', fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h2 style={{ margin: 0 }}>MyFinance 💰</h2>
        <button onClick={handleLogout} style={{ background: '#e74c3c', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer' }}>Sair</button>
      </header>
      
      {/* CARDS */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
        <div style={{ flex: 1, background: '#27ae60', padding: '20px', borderRadius: '10px' }}>
          <small>Receitas</small>
          <h2 style={{ margin: 0 }}>R$ {resumo.receitas.toFixed(2)}</h2>
        </div>
        <div style={{ flex: 1, background: '#c0392b', padding: '20px', borderRadius: '10px' }}>
          <small>Despesas</small>
          <h2 style={{ margin: 0 }}>R$ {resumo.despesas.toFixed(2)}</h2>
        </div>
        <div style={{ flex: 1, background: '#2980b9', padding: '20px', borderRadius: '10px' }}>
          <small>Saldo Total</small>
          <h2 style={{ margin: 0 }}>R$ {resumo.saldo.toFixed(2)}</h2>
        </div>
      </div>

      {/* GRÁFICO */}
      <section style={{ background: '#1e1e1e', padding: '20px', borderRadius: '10px', marginBottom: '30px' }}>
        <h3 style={{ marginTop: 0 }}>Fluxo de Caixa</h3>
        <div style={{ height: '300px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }} contentStyle={{ backgroundColor: '#1e1e1e', border: '1px solid #333', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} labelStyle={{ color: '#aaa' }} />
              <Bar dataKey="value">
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* MEU PERFIL */}
      <section style={{ background: '#1e1e1e', padding: '20px', borderRadius: '10px', marginBottom: '30px' }}>
        <h3 style={{ marginTop: 0 }}>Meu Perfil</h3>
        <form onSubmit={handleUpdateProfile} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <input placeholder="Novo Nome" value={perfil.nome} onChange={e => setPerfil({...perfil, nome: e.target.value})} style={{ padding: '10px', background: '#222', color: '#fff', border: '1px solid #333', borderRadius: '5px' }} />
          <input placeholder="Novo Telefone" value={perfil.telefone} onChange={e => setPerfil({...perfil, telefone: e.target.value})} style={{ padding: '10px', background: '#222', color: '#fff', border: '1px solid #333', borderRadius: '5px' }} />
          <input type="password" placeholder="Nova Senha" value={novaSenha} onChange={e => setNovaSenha(e.target.value)} style={{ padding: '10px', background: '#222', color: '#fff', border: '1px solid #333', borderRadius: '5px' }} />
          <input type="password" placeholder="Confirmar Senha" value={confirmarSenha} onChange={e => setConfirmarSenha(e.target.value)} style={{ padding: '10px', background: '#222', color: '#fff', border: '1px solid #333', borderRadius: '5px' }} />
          <button type="submit" style={{ gridColumn: 'span 2', background: '#27ae60', color: 'white', border: 'none', padding: '10px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>Salvar Alterações</button>
        </form>
      </section>

      {/* FORMULÁRIO DE TRANSAÇÃO (NOVO OU EDITAR) */}
      <section id="form-transacao" style={{ background: '#1e1e1e', padding: '20px', borderRadius: '10px', marginBottom: '30px', border: editandoId ? '2px solid #f39c12' : 'none' }}>
        <h3 style={{ marginTop: 0 }}>{editandoId ? "✏️ Editando Transação" : "➕ Nova Transação"}</h3>
        <form onSubmit={handleSaveTransaction} style={{ display: 'flex', gap: '10px' }}>
            <input value={titulo} placeholder="Título" onChange={e => setTitulo(e.target.value)} required style={{ padding: '10px', flex: 2, borderRadius: '5px', border: '1px solid #333', background: '#222', color: 'white' }} />
            <input value={valor} type="number" placeholder="Valor" onChange={e => setValor(e.target.value)} required style={{ padding: '10px', flex: 1, borderRadius: '5px', border: '1px solid #333', background: '#222', color: 'white' }} />
            <select value={tipo} onChange={e => setTipo(e.target.value)} style={{ padding: '10px', borderRadius: '5px', background: '#222', color: 'white', border: '1px solid #333' }}>
              <option value="entrada">Entrada (+)</option>
              <option value="saida">Saída (-)</option>
            </select>
            <button type="submit" style={{ background: editandoId ? '#f39c12' : '#3498db', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>
              {editandoId ? "Salvar Alteração" : "Adicionar"}
            </button>
            {editandoId && (
              <button type="button" onClick={() => {setEditandoId(null); setTitulo(''); setValor('');}} style={{ background: '#555', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '5px', cursor: 'pointer' }}>Cancelar</button>
            )}
        </form>
      </section>

      {/* TABELA */}
      <table style={{ width: '100%', background: '#1e1e1e', borderRadius: '10px', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #333' }}>
            <th style={{ padding: '15px', textAlign: 'left' }}>Título</th>
            <th style={{ padding: '15px', textAlign: 'left' }}>Valor</th>
            <th style={{ padding: '15px', textAlign: 'left' }}>Tipo</th>
            <th style={{ padding: '15px', textAlign: 'center' }}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map(t => (
            <tr key={t.id} style={{ borderBottom: '1px solid #333' }}>
              <td style={{ padding: '15px' }}>{t.titulo}</td>
              <td style={{ padding: '15px' }}>R$ {Number(t.valor).toFixed(2)}</td>
              <td style={{ padding: '15px', color: t.tipo === 'entrada' ? '#2ecc71' : '#e74c3c', fontWeight: 'bold' }}>{t.tipo.toUpperCase()}</td>
              <td style={{ padding: '15px', textAlign: 'center' }}>
                <button onClick={() => prepararEdicao(t)} title="Editar" style={{ cursor: 'pointer', background: 'none', border: 'none', fontSize: '18px', marginRight: '10px' }}>✏️</button>
                <button onClick={() => handleDelete(t.id)} title="Excluir" style={{ cursor: 'pointer', background: 'none', border: 'none', fontSize: '18px' }}>🗑️</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Dashboard;
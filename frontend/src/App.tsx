import React, { useState } from 'react';

const API_URL = 'http://localhost:3000';

export default function App() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('Esperando registro...');
  const [statusColor, setStatusColor] = useState('#f59e0b');

  const registrar = async () => {
    if (!nombre || !email || !password) {
      setStatus('Completa todos los campos');
      setStatusColor('#ef4444');
      return;
    }
    try {
      setStatus('Procesando...');
      setStatusColor('#f59e0b');

      const response = await fetch(`${API_URL}/api/transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target: email, amount: 1 })
      });

      if (!response.ok) throw new Error(`Error HTTP ${response.status}`);

      const data = await response.json();

      const poll = window.setInterval(async () => {
        try {
          const resStatus = await fetch(`${API_URL}/api/status/${data.id}`);
          const statusData = await resStatus.json();
          if (statusData.status === 'APROBADO') {
            setStatus('Usuario Creado Exitosamente');
            setStatusColor('#10b981');
            clearInterval(poll);
          } else if (statusData.status === 'ERROR_TIMEOUT') {
            setStatus('Error al crear usuario');
            setStatusColor('#ef4444');
            clearInterval(poll);
          }
        } catch {
          setStatus('Error consultando estado');
          setStatusColor('#ef4444');
          clearInterval(poll);
        }
      }, 1000);

    } catch {
      setStatus('Error enviando registro');
      setStatusColor('#ef4444');
    }
  };

  return (
    <div style={{ background: '#0f172a', minHeight: '100vh', fontFamily: 'sans-serif', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
      
      <div style={{ marginBottom: 32, textAlign: 'center' }}>
        <div style={{ fontSize: 28, fontWeight: 800, color: '#ffd100', letterSpacing: 1 }}>🏦 Lite Bank</div>
        <div style={{ fontSize: 14, color: '#94a3b8', marginTop: 4 }}>Portal de Registro de Usuarios</div>
      </div>

      <div style={{ background: '#1e293b', padding: 40, borderRadius: 16, border: '1px solid #334155', width: '100%', maxWidth: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
        <h1 style={{ margin: '0 0 28px', fontSize: 22, color: '#f1f5f9', textAlign: 'center', fontWeight: 700 }}>Crear Cuenta</h1>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>NOMBRE COMPLETO</label>
          <input id="nombre" type="text" placeholder="Tu nombre completo" value={nombre}
            onChange={e => setNombre(e.target.value)}
            style={{ width: '100%', padding: '12px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 15, color: '#f1f5f9', boxSizing: 'border-box', outline: 'none' }} />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>EMAIL</label>
          <input id="email" type="email" placeholder="tu@email.com" value={email}
            onChange={e => setEmail(e.target.value)}
            style={{ width: '100%', padding: '12px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 15, color: '#f1f5f9', boxSizing: 'border-box', outline: 'none' }} />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#94a3b8', marginBottom: 6 }}>CONTRASEÑA</label>
          <input id="password" type="password" placeholder="********" value={password}
            onChange={e => setPassword(e.target.value)}
            style={{ width: '100%', padding: '12px 14px', background: '#0f172a', border: '1px solid #334155', borderRadius: 8, fontSize: 15, color: '#f1f5f9', boxSizing: 'border-box', outline: 'none' }} />
        </div>

        <button id="btn-registrar" onClick={registrar}
          style={{ width: '100%', padding: '14px', background: '#ffd100', color: '#0f172a', border: 'none', borderRadius: 8, fontSize: 16, fontWeight: 800, cursor: 'pointer', letterSpacing: 0.5 }}>
          Registrar
        </button>

        <div id="status-box" style={{ marginTop: 20, padding: '14px', borderRadius: 8, fontWeight: 700, textAlign: 'center', background: '#0f172a', border: '1px solid #334155', color: statusColor, fontSize: 15 }}>
          Estado: {status}
        </div>
      </div>
    </div>
  );
}
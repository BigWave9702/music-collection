import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  const [message, setMessage] = React.useState('Chưa kiểm tra');
  async function checkApi() {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api'}/health`,
      );
      if (!response.ok) throw new Error('API không phản hồi thành công');
      const data: { status: string } = await response.json();
      setMessage(`API: ${data.status}`);
    } catch {
      setMessage('Không kết nối được API');
    }
  }
  return (
    <main>
      <p className="eyebrow">MUSIC COLLECTION</p>
      <h1>Trang quản trị</h1>
      <p>Khung ứng dụng đã sẵn sàng để phát triển quản lý album, nghệ sĩ và cửa hàng.</p>
      <button onClick={checkApi}>Kiểm tra kết nối API</button>
      <p aria-live="polite">{message}</p>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

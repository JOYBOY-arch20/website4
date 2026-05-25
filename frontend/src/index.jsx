import React from 'react';
import ReactDOM from 'react-dom/client';
import FreshLogic from './App';
import './styles/App.css';

function App() {
  return (
    <React.StrictMode>
      <FreshLogic />
    </React.StrictMode>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
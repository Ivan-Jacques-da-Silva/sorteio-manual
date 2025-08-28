import React, { useState } from 'react'
import { api } from '../servicos/api.js'

export default function FormPessoa({ onCriouPessoa }) {
  const [nome, setNome] = useState('')
  const [qtd, setQtd] = useState(1)
  const [carregando, setCarregando] = useState(false)

  const enviar = async (e) => {
    e.preventDefault()
    if (!nome.trim()) return
    setCarregando(true)
    try {
      await api.post('/pessoas', { nome, quantidadeNumeros: Number(qtd) || 0 })
      setNome('')
      setQtd(1)
      onCriouPessoa && onCriouPessoa()
    } finally {
      setCarregando(false)
    }
  }

  return (
    <form onSubmit={enviar} className="flex items-end gap-3">
      <div className="flex-1">
        <label className="block text-sm font-medium">Nome</label>
        <input className="mt-1 w-full border rounded px-3 py-2"
          value={nome} onChange={e=>setNome(e.target.value)} placeholder="Fulano(a)" />
      </div>
      <div className="w-40">
        <label className="block text-sm font-medium">Qtd. Números</label>
        <input type="number" min="0" className="mt-1 w-full border rounded px-3 py-2"
          value={qtd} onChange={e=>setQtd(e.target.value)} />
      </div>
      <button disabled={carregando} className="h-10 px-4 bg-blue-600 text-white rounded">
        {carregando ? 'Salvando...' : 'Cadastrar'}
      </button>
    </form>
  )
}

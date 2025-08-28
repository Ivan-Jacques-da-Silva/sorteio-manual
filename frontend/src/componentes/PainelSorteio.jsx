import React, { useState } from 'react'

export default function PainelSorteio({ onSortear }) {
  const [quantidadeVencedores, setQuantidadeVencedores] = useState(1)
  const [repetivel, setRepetivel] = useState(false)
  const [carregando, setCarregando] = useState(false)

  const sortear = async () => {
    setCarregando(true)
    try {
      await onSortear?.({ 
        quantidadeVencedores: Number(quantidadeVencedores)||1, 
        repetivel,
        comAnimacao: true 
      })
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="flex items-end gap-3">
      <div className="w-48">
        <label className="block text-sm font-medium">Qtd. vencedores</label>
        <input type="number" min="1" className="mt-1 w-full border rounded px-3 py-2"
          value={quantidadeVencedores} onChange={e=>setQuantidadeVencedores(e.target.value)} />
      </div>
      <label className="flex items-center gap-2 mb-1">
        <input type="checkbox" checked={repetivel} onChange={e=>setRepetivel(e.target.checked)} />
        Sorteio repetível (não consome número)
      </label>
      <button onClick={sortear} disabled={carregando} className="h-10 px-4 bg-purple-600 text-white rounded">
        {carregando ? 'Sorteando...' : 'Sortear'}
      </button>
    </div>
  )
}

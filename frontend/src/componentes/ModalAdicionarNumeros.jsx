
import React, { useState } from 'react'
import { api } from '../servicos/api.js'

export default function ModalAdicionarNumeros({ pessoa, isOpen, onClose, onAtualizar }) {
  const [quantidade, setQuantidade] = useState(1)
  const [carregando, setCarregando] = useState(false)

  if (!isOpen || !pessoa) return null

  const adicionar = async () => {
    if (quantidade <= 0) return
    setCarregando(true)
    try {
      await api.post(`/pessoas/${pessoa.id}/numeros`, { quantidade: Number(quantidade) })
      onAtualizar && onAtualizar()
      onClose()
      setQuantidade(1)
    } catch (error) {
      console.error('Erro ao adicionar números:', error)
    } finally {
      setCarregando(false)
    }
  }

  const fechar = () => {
    if (!carregando) {
      onClose()
      setQuantidade(1)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Adicionar Números</h3>
            <button 
              onClick={fechar}
              disabled={carregando}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
          
          <div className="mb-4">
            <p className="text-gray-600 mb-2">
              Pessoa: <span className="font-medium">{pessoa.nome}</span>
            </p>
            <p className="text-gray-600 text-sm">
              Atualmente possui {pessoa.totalNumeros} números ({pessoa.disponiveis} disponíveis)
            </p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">
              Quantidade de números a adicionar
            </label>
            <input
              type="number"
              min="1"
              value={quantidade}
              onChange={(e) => setQuantidade(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              disabled={carregando}
            />
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={fechar}
              disabled={carregando}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              onClick={adicionar}
              disabled={carregando}
              className="px-4 py-2 bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50"
            >
              {carregando ? 'Adicionando...' : `Adicionar ${quantidade} número${quantidade > 1 ? 's' : ''}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

import React from 'react'
import { api } from '../servicos/api.js'

export default function ListaPessoas({ pessoas = [], onAtualizar }) {
  const adicionar = async (id) => {
    const qtd = Number(prompt('Quantos números adicionar?') || '0')
    if (qtd > 0) {
      await api.post(`/pessoas/${id}/numeros`, { quantidade: qtd })
      onAtualizar && onAtualizar()
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="text-left border-b">
            <th className="py-2">Nome</th>
            <th className="py-2">Total</th>
            <th className="py-2">Disponíveis</th>
            <th className="py-2"></th>
          </tr>
        </thead>
        <tbody>
          {pessoas.map(p => (
            <tr key={p.id} className="border-b">
              <td className="py-2">{p.nome}</td>
              <td className="py-2">{p.totalNumeros}</td>
              <td className="py-2">{p.disponiveis}</td>
              <td className="py-2">
                <button onClick={()=>adicionar(p.id)} className="px-3 py-1 bg-emerald-600 text-white rounded">
                  Adicionar números
                </button>
              </td>
            </tr>
          ))}
          {pessoas.length === 0 && (
            <tr><td colSpan="4" className="py-4 text-gray-500">Nenhuma pessoa ainda.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

import React, { useState } from 'react'
import ModalAdicionarNumeros from './ModalAdicionarNumeros.jsx'

export default function ListaPessoas({ pessoas = [], onAtualizar }) {
  const [pessoaSelecionada, setPessoaSelecionada] = useState(null)
  const [modalAberto, setModalAberto] = useState(false)

  const abrirModal = (pessoa) => {
    setPessoaSelecionada(pessoa)
    setModalAberto(true)
  }

  const fecharModal = () => {
    setModalAberto(false)
    setPessoaSelecionada(null)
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
                <button onClick={()=>abrirModal(p)} className="px-3 py-1 bg-emerald-600 text-white rounded hover:bg-emerald-700">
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
      <ModalAdicionarNumeros 
        pessoa={pessoaSelecionada}
        isOpen={modalAberto}
        onClose={fecharModal}
        onAtualizar={onAtualizar}
      />
    </div>
  )
}


import React, { useState } from 'react'
import ModalAdicionarNumeros from './ModalAdicionarNumeros.jsx'

export default function ListaPessoas({ pessoas = [], onAtualizar }) {
  const [pessoaSelecionada, setPessoaSelecionada] = useState(null)
  const [modalAberto, setModalAberto] = useState(false)
  const [paginaAtual, setPaginaAtual] = useState(1)
  const itensPorPagina = 10

  const abrirModal = (pessoa) => {
    setPessoaSelecionada(pessoa)
    setModalAberto(true)
  }

  const fecharModal = () => {
    setModalAberto(false)
    setPessoaSelecionada(null)
  }

  // Calcular paginação
  const totalPaginas = Math.ceil(pessoas.length / itensPorPagina)
  const indiceInicio = (paginaAtual - 1) * itensPorPagina
  const indiceFim = indiceInicio + itensPorPagina
  const pessoasPaginadas = pessoas.slice(indiceInicio, indiceFim)

  const irParaPagina = (pagina) => {
    setPaginaAtual(pagina)
  }

  return (
    <>
      <div className="space-y-2">
        {pessoas.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Nenhuma pessoa cadastrada</p>
        ) : (
          pessoasPaginadas.map((pessoa) => (
            <div key={pessoa.id} className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
              <div>
                <span className="font-medium">{pessoa.nome}</span>
                <span className="text-sm text-gray-500 ml-2">
                  {pessoa.totalNumeros || 0} número{(pessoa.totalNumeros || 0) !== 1 ? 's' : ''}
                  {pessoa.disponiveis !== undefined && (
                    <span className="text-green-600 ml-1">
                      ({pessoa.disponiveis} disponível{pessoa.disponiveis !== 1 ? 'is' : ''})
                    </span>
                  )}
                </span>
              </div>
              <button
                onClick={() => abrirModal(pessoa)}
                className="px-3 py-1 bg-emerald-600 text-white rounded text-sm hover:bg-emerald-700"
              >
                + Números
              </button>
            </div>
          ))
        )}
      </div>

      {totalPaginas > 1 && (
        <div className="flex items-center justify-between mt-4 pt-4 border-t">
          <div className="text-sm text-gray-500">
            Total: {pessoas.length} pessoa{pessoas.length !== 1 ? 's' : ''}
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => irParaPagina(paginaAtual - 1)}
              disabled={paginaAtual <= 1}
              className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            
            <span className="text-sm text-gray-600">
              Página {paginaAtual} de {totalPaginas}
            </span>
            
            <button
              onClick={() => irParaPagina(paginaAtual + 1)}
              disabled={paginaAtual >= totalPaginas}
              className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Próxima
            </button>
          </div>
        </div>
      )}

      <ModalAdicionarNumeros
        pessoa={pessoaSelecionada}
        isOpen={modalAberto}
        onClose={fecharModal}
        onAtualizar={onAtualizar}
      />
    </>
  )
}

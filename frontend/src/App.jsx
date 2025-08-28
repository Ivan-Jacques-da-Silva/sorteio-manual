import React, { useEffect, useState } from 'react'
import FormPessoa from './componentes/FormPessoa.jsx'
import ListaPessoas from './componentes/ListaPessoas.jsx'
import PainelSorteio from './componentes/PainelSorteio.jsx'
import ResultadoSorteio from './componentes/ResultadoSorteio.jsx'
import { api } from './servicos/api.js'

export default function App() {
  const [pessoas, setPessoas] = useState([])
  const [resultados, setResultados] = useState([])
  const [sorteioAtual, setSorteioAtual] = useState(null)

  const carregarPessoas = async () => {
    const r = await api.get('/pessoas?limite=10')
    setPessoas(r.data || [])
  }

  const onCriouPessoa = async () => {
    await carregarPessoas()
  }

  const onSortear = async ({ quantidadeVencedores, repetivel }) => {
    const r = await api.post('/sorteios', { quantidadeVencedores, repetivel })
    setSorteioAtual(r.data?.sorteio || null)
    setResultados(r.data?.resultados || [])
    await carregarPessoas()
  }

  useEffect(() => { carregarPessoas() }, [])

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold">🎟️ Sorteio Manual</h1>

      <div className="bg-white shadow rounded p-4">
        <h2 className="text-lg font-semibold mb-3">Cadastrar Pessoa</h2>
        <FormPessoa onCriouPessoa={onCriouPessoa} />
      </div>

      <div className="bg-white shadow rounded p-4">
        <h2 className="text-lg font-semibold mb-3">Últimas Pessoas (10)</h2>
        <ListaPessoas pessoas={pessoas} onAtualizar={carregarPessoas} />
      </div>

      <div className="bg-white shadow rounded p-4">
        <h2 className="text-lg font-semibold mb-3">Sortear</h2>
        <PainelSorteio onSortear={onSortear} />
        <ResultadoSorteio sorteio={sorteioAtual} resultados={resultados} />
      </div>
    </div>
  )
}

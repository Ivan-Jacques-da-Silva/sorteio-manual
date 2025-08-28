import React, { useEffect, useState } from 'react'
import FormPessoa from './componentes/FormPessoa.jsx'
import ListaPessoas from './componentes/ListaPessoas.jsx'
import PainelSorteio from './componentes/PainelSorteio.jsx'
import ResultadoSorteio from './componentes/ResultadoSorteio.jsx'
import BarraProgresso from './componentes/BarraProgresso.jsx'
import AnimacaoSorteio from './componentes/AnimacaoSorteio.jsx'
import { api } from './servicos/api.js'

export default function App() {
  const [pessoas, setPessoas] = useState([])
  const [resultados, setResultados] = useState([])
  const [sorteioAtual, setSorteioAtual] = useState(null)
  const [animacaoAtiva, setAnimacaoAtiva] = useState(false)

  const carregarPessoas = async () => {
    const r = await api.get('/pessoas?limite=10')
    setPessoas(r.data || [])
  }

  const onCriouPessoa = async () => {
    await carregarPessoas()
  }

  const onSortear = async ({ quantidadeVencedores, repetivel, comAnimacao }) => {
    if (comAnimacao) {
      setAnimacaoAtiva(true)
    }
    
    const r = await api.post('/sorteios', { quantidadeVencedores, repetivel })
    const novosResultados = r.data?.resultados || []
    
    if (comAnimacao) {
      // Aguarda a animação completar antes de atualizar os dados
      setTimeout(() => {
        setSorteioAtual(r.data?.sorteio || null)
        setResultados(novosResultados)
      }, 100)
    } else {
      setSorteioAtual(r.data?.sorteio || null)
      setResultados(novosResultados)
    }
    
    await carregarPessoas()
  }

  const onAnimacaoCompleta = () => {
    setAnimacaoAtiva(false)
  }

  useEffect(() => { carregarPessoas() }, [])

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <h1 className="text-2xl font-bold">🎟️ Sorteio Manual</h1>

      <BarraProgresso />

      <div className="bg-white shadow rounded p-4">
        <h2 className="text-lg font-semibold mb-3">Cadastrar Pessoa</h2>
        <FormPessoa onCriouPessoa={onCriouPessoa} />
      </div>

      <div className="bg-white shadow rounded p-4">
        <h2 className="text-lg font-semibold mb-3">Lista de Pessoas</h2>
        <ListaPessoas pessoas={pessoas} onAtualizar={carregarPessoas} />
      </div>

      <div className="bg-white shadow rounded p-4">
        <h2 className="text-lg font-semibold mb-3">Realizar Sorteio</h2>
        <PainelSorteio onSortear={onSortear} />
        <ResultadoSorteio sorteio={sorteioAtual} resultados={resultados} />
      </div>

      <AnimacaoSorteio 
        isActive={animacaoAtiva}
        resultados={resultados}
        onComplete={onAnimacaoCompleta}
      />
    </div>/div>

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

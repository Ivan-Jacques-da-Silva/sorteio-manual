
import React, { useState, useEffect } from 'react'
import { api } from '../servicos/api.js'

export default function BarraProgresso() {
  const [totalNumeros, setTotalNumeros] = useState(10000)
  const [numerosVendidos, setNumerosVendidos] = useState(0)
  
  const carregarProgresso = async () => {
    try {
      const response = await api.get('/numeros/progresso')
      if (response.data) {
        setNumerosVendidos(response.data.vendidos || 0)
        setTotalNumeros(response.data.total || 10000)
      }
    } catch (error) {
      // Fallback: contar pessoas * números médios
      try {
        const pessoas = await api.get('/pessoas')
        const total = pessoas.data?.reduce((acc, pessoa) => acc + (pessoa.totalNumeros || 0), 0) || 0
        setNumerosVendidos(total)
      } catch (err) {
        console.log('Erro ao carregar progresso:', err)
      }
    }
  }

  useEffect(() => {
    carregarProgresso()
    // Atualizar a cada 5 segundos
    const interval = setInterval(carregarProgresso, 5000)
    return () => clearInterval(interval)
  }, [])

  const porcentagem = Math.min(100, (numerosVendidos / totalNumeros) * 100)

  return (
    <div className="bg-white shadow rounded p-4">
      <h2 className="text-lg font-semibold mb-3">Progresso de Vendas</h2>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Números vendidos</span>
          <span className="font-medium">{numerosVendidos} de {totalNumeros.toLocaleString()}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-6">
          <div 
            className="bg-gradient-to-r from-green-400 to-blue-500 h-6 rounded-full transition-all duration-500 ease-out flex items-center justify-center text-white text-sm font-medium"
            style={{ width: `${porcentagem}%` }}
          >
            {porcentagem.toFixed(1)}%
          </div>
        </div>
        <div className="text-center text-xs text-gray-500">
          Restam {(totalNumeros - numerosVendidos).toLocaleString()} números
        </div>
      </div>
    </div>
  )
}

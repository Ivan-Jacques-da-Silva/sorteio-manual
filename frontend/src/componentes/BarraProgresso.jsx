
import React, { useEffect, useState } from 'react'
import { api } from '../servicos/api.js'

export default function BarraProgresso() {
  const [totalNumeros, setTotalNumeros] = useState(0)
  const [numerosCadastrados, setNumerosCadastrados] = useState(0)
  const META_TOTAL = 10000

  const carregarEstatisticas = async () => {
    try {
      const response = await api.get('/numeros?limite=10000')
      setNumerosCadastrados(response.data.length)
      setTotalNumeros(response.data.length)
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error)
    }
  }

  useEffect(() => {
    carregarEstatisticas()
    const interval = setInterval(carregarEstatisticas, 5000)
    return () => clearInterval(interval)
  }, [])

  const porcentagem = Math.min(100, (numerosCadastrados / META_TOTAL) * 100)

  return (
    <div className="bg-white shadow rounded p-4">
      <h2 className="text-lg font-semibold mb-3">📊 Progresso dos Números</h2>
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span>Números cadastrados: {numerosCadastrados.toLocaleString()}</span>
          <span>Meta: {META_TOTAL.toLocaleString()}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-4 rounded-full transition-all duration-500 ease-out flex items-center justify-end pr-2"
            style={{ width: `${porcentagem}%` }}
          >
            {porcentagem > 15 && (
              <span className="text-white text-xs font-bold">
                {porcentagem.toFixed(1)}%
              </span>
            )}
          </div>
        </div>
        <div className="text-center text-sm text-gray-600">
          {porcentagem < 100 
            ? `Faltam ${(META_TOTAL - numerosCadastrados).toLocaleString()} números`
            : '🎉 Meta atingida!'
          }
        </div>
      </div>
    </div>
  )
}


import React, { useState, useEffect } from 'react'

export default function AnimacaoSorteio({ isActive, resultados = [], onComplete }) {
  const [fase, setFase] = useState('idle') // idle, loading, revealing, complete
  const [numeroAtual, setNumeroAtual] = useState('')
  const [resultadoAtual, setResultadoAtual] = useState(0)

  useEffect(() => {
    if (!isActive) {
      setFase('idle')
      setNumeroAtual('')
      setResultadoAtual(0)
      return
    }

    // Iniciar animação
    setFase('loading')
    
    // Fase 1: Números aleatórios girando (3 segundos)
    const interval = setInterval(() => {
      setNumeroAtual(Math.floor(Math.random() * 9999) + 1)
    }, 100)

    const timer1 = setTimeout(() => {
      clearInterval(interval)
      setFase('revealing')
      revelarResultados()
    }, 3000)

    return () => {
      clearInterval(interval)
      clearTimeout(timer1)
    }
  }, [isActive, resultados])

  const revelarResultados = async () => {
    for (let i = 0; i < resultados.length; i++) {
      setResultadoAtual(i)
      setNumeroAtual(resultados[i]?.numero?.valor || '?')
      
      // Pausa dramática para cada resultado
      await new Promise(resolve => setTimeout(resolve, 1500))
    }
    
    setTimeout(() => {
      setFase('complete')
      onComplete && onComplete()
    }, 1000)
  }

  if (fase === 'idle') return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <div className="text-center">
        {fase === 'loading' && (
          <div className="space-y-8">
            <div className="animate-spin text-8xl">🎲</div>
            <div className="text-white">
              <h2 className="text-4xl font-bold mb-4 animate-pulse">SORTEANDO...</h2>
              <div className="text-6xl font-mono font-bold text-yellow-400 animate-bounce">
                {numeroAtual}
              </div>
            </div>
            <div className="flex justify-center space-x-2">
              <div className="w-3 h-3 bg-white rounded-full animate-bounce"></div>
              <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
              <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            </div>
          </div>
        )}

        {fase === 'revealing' && (
          <div className="space-y-8">
            <div className="text-white">
              <h2 className="text-3xl font-bold mb-6">
                🎉 RESULTADO {resultadoAtual + 1}/{resultados.length} 🎉
              </h2>
              <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-black px-8 py-6 rounded-lg shadow-2xl transform scale-110">
                <div className="text-2xl font-bold mb-2">
                  {resultados[resultadoAtual]?.pessoa?.nome}
                </div>
                <div className="text-4xl font-mono font-bold">
                  Número: {numeroAtual}
                </div>
              </div>
            </div>
            <div className="text-6xl animate-bounce">🏆</div>
          </div>
        )}

        {fase === 'complete' && (
          <div className="space-y-6">
            <div className="text-6xl animate-pulse">🎊</div>
            <h2 className="text-4xl font-bold text-white mb-4">SORTEIO CONCLUÍDO!</h2>
            <div className="space-y-3">
              {resultados.map((resultado, index) => (
                <div key={resultado.id} className="bg-white text-black px-6 py-3 rounded-lg shadow-lg">
                  <span className="font-bold">{resultado.pessoa?.nome}</span> - 
                  Número <span className="font-mono font-bold text-lg">{resultado.numero?.valor}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => onComplete && onComplete()}
              className="mt-6 px-8 py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transform hover:scale-105 transition-all"
            >
              Continuar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

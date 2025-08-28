import React, { useState, useEffect } from 'react'

export default function AnimacaoSorteio({ isActive, resultados, onComplete }) {
  const [fase, setFase] = useState('loading')
  const [numeroAtual, setNumeroAtual] = useState(0)

  useEffect(() => {
    if (!isActive) return

    setFase('loading')
    setNumeroAtual(0)

    let contador = 0
    const maxContador = 100 + Math.floor(Math.random() * 50) // 10-15 segundos

    const interval = setInterval(() => {
      setNumeroAtual(Math.floor(Math.random() * 10000) + 1)
      contador++

      if (contador >= maxContador) {
        clearInterval(interval)
        setFase('resultado')

        setTimeout(() => {
          onComplete?.()
        }, 4000) // Mais tempo na tela de resultado
      }
    }, 100)

    return () => clearInterval(interval)
  }, [isActive, onComplete])

  if (!isActive) return null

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

        {fase === 'resultado' && (
          <div className="space-y-8 animate-pulse">
            <div className="text-8xl">🎉</div>
            <div className="text-white">
              <h2 className="text-4xl font-bold mb-4">PARABÉNS!</h2>
              {resultados.map((resultado, index) => (
                <div key={index} className="mb-4">
                  <div className="text-3xl font-bold text-yellow-400 mb-2">
                    {resultado.pessoa?.nome}
                  </div>
                  <div className="text-xl text-gray-300">
                    Número: {resultado.numero?.valor}
                  </div>
                </div>
              ))}
            </div>
            <div className="text-6xl animate-bounce">🎊</div>
          </div>
        )}
      </div>
    </div>
  )
}
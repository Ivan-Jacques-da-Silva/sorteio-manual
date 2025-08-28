import React from 'react'

export default function ResultadoSorteio({ sorteio, resultados = [] }) {
  if (!sorteio) return null
  return (
    <div className="mt-4">
      <h3 className="font-semibold mb-2">Resultado: {sorteio.titulo || 'Sorteio'}</h3>
      <ul className="list-disc pl-6">
        {resultados.map(r => (
          <li key={r.id}>
            <span className="font-medium">{r.pessoa?.nome}</span> — Número <span className="font-bold">{r.numero?.valor}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

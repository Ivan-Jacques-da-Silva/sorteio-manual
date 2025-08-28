import { Router } from 'express'
import { criarSorteio, listarSorteios, listarResultados, exportarResultadosJSON, exportarResultadosCSV } from '../controles/sorteios.controle.js'
const rotas = Router()
rotas.post('/', criarSorteio)
rotas.get('/', listarSorteios)
rotas.get('/:id/resultados', listarResultados)
rotas.get('/:id/exportar.json', exportarResultadosJSON)
rotas.get('/:id/exportar.csv', exportarResultadosCSV)
export default rotas

import { Router } from 'express'
import { criarPessoa, listarPessoas, adicionarNumerosPessoa } from '../controles/pessoas.controle.js'
const rotas = Router()
rotas.post('/', criarPessoa)
rotas.get('/', listarPessoas)
rotas.post('/:id/numeros', adicionarNumerosPessoa)
export default rotas

import { Router } from 'express'
import { listarNumeros } from '../controles/numeros.controle.js'
const rotas = Router()
rotas.get('/', listarNumeros)
export default rotas

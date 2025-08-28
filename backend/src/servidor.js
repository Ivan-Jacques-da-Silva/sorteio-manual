import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()

import pessoasRotas from './rotas/pessoas.rotas.js'
import numerosRotas from './rotas/numeros.rotas.js'
import sorteiosRotas from './rotas/sorteios.rotas.js'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/', (req, res) => res.json({ ok: true }))

app.use('/pessoas', pessoasRotas)
app.use('/numeros', numerosRotas)
app.use('/sorteios', sorteiosRotas)

const PORT = process.env.PORT || 4000
app.listen(PORT, () => console.log('API na porta ' + PORT))

import prisma from '../servicos/prisma.js'

function sortearSemReposicao(array, k) {
  const copia = [...array]
  const escolhidos = []
  for (let i = 0; i < k && copia.length > 0; i++) {
    const idx = Math.floor(Math.random() * copia.length)
    escolhidos.push(copia[idx])
    copia.splice(idx, 1)
  }
  return escolhidos
}

export async function criarSorteio(req, res) {
  try {
    const { titulo = 'Sorteio', quantidadeVencedores = 1, repetivel = false } = req.body || {}
    const k = Math.max(1, Number(quantidadeVencedores) || 1)
    const numeros = await prisma.numero.findMany({
      where: { status: 'disponivel' },
      include: { pessoa: true }
    })
    if (numeros.length === 0) return res.status(400).json({ erro: 'Sem números disponíveis' })

    const selecionados = sortearSemReposicao(numeros, Math.min(k, numeros.length))
    const sorteio = await prisma.sorteio.create({ data: { titulo } })

    const registros = selecionados.map(n => ({
      sorteioId: sorteio.id,
      numeroId: n.id,
      pessoaId: n.pessoaId
    }))
    await prisma.resultado.createMany({ data: registros })

    if (!repetivel) {
      await prisma.numero.updateMany({
        where: { id: { in: selecionados.map(n => n.id) } },
        data: { status: 'usado' }
      })
    }

    const resultados = await prisma.resultado.findMany({
      where: { sorteioId: sorteio.id },
      include: { numero: true, pessoa: true }
    })
    res.json({ sorteio, resultados, repetivel: !!repetivel })
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Falha ao realizar sorteio' })
  }
}

export async function listarSorteios(req, res) {
  try {
    const lista = await prisma.sorteio.findMany({ orderBy: { criadoEm: 'desc' } })
    res.json(lista)
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Falha ao listar sorteios' })
  }
}

export async function listarResultados(req, res) {
  try {
    const id = Number(req.params.id)
    const resul = await prisma.resultado.findMany({
      where: { sorteioId: id },
      include: { numero: true, pessoa: true }
    })
    res.json(resul)
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Falha ao listar resultados' })
  }
}

export async function exportarResultadosJSON(req, res) {
  try {
    const id = Number(req.params.id)
    const dados = await prisma.resultado.findMany({
      where: { sorteioId: id },
      include: { numero: true, pessoa: true, sorteio: true }
    })
    res.setHeader('Content-Type', 'application/json')
    res.send(JSON.stringify(dados, null, 2))
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Falha na exportação' })
  }
}

export async function exportarResultadosCSV(req, res) {
  try {
    const id = Number(req.params.id)
    const dados = await prisma.resultado.findMany({
      where: { sorteioId: id },
      include: { numero: true, pessoa: true, sorteio: true }
    })
    const linhas = ['sorteio_id;sorteio_titulo;resultado_id;pessoa_id;pessoa_nome;numero_id;numero_valor;data']
    for (const r of dados) {
      const dataISO = new Date(r.criadoEm).toISOString()
      linhas.push(`${r.sorteioId};${r.sorteio.titulo};${r.id};${r.pessoaId};${r.pessoa.nome};${r.numeroId};${r.numero.valor};${dataISO}`)
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.send(linhas.join('\n'))
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Falha na exportação' })
  }
}

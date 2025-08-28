import prisma from '../servicos/prisma.js'

async function pegarProximosValores(quantidade) {
  const ultimo = await prisma.numero.findFirst({
    select: { valor: true },
    orderBy: { valor: 'desc' }
  })
  const inicio = (ultimo?.valor || 0) + 1
  const valores = []
  for (let i = 0; i < quantidade; i++) valores.push(inicio + i)
  return valores
}

export async function criarPessoa(req, res) {
  try {
    const { nome, documento, quantidadeNumeros = 0 } = req.body || {}
    if (!nome || String(nome).trim() === '') {
      return res.status(400).json({ erro: 'Nome é obrigatório' })
    }
    const pessoa = await prisma.pessoa.create({
      data: { nome: String(nome).trim(), documento: documento ? String(documento).trim() : null }
    })

    const qtd = Number(quantidadeNumeros) || 0
    let criados = []
    if (qtd > 0) {
      const valores = await pegarProximosValores(qtd)
      criados = await prisma.$transaction(
        valores.map(v => prisma.numero.create({ data: { valor: v, pessoaId: pessoa.id } }))
      )
    }
    const contagem = await prisma.numero.count({ where: { pessoaId: pessoa.id } })
    res.json({ pessoa, numerosCriados: criados.length, totalNumeros: contagem })
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Falha ao criar pessoa' })
  }
}

export async function listarPessoas(req, res) {
  try {
    const limite = Number(req.query.limite) || 10
    const pagina = Number(req.query.pagina) || 1
    const skip = (pagina - 1) * limite

    const [pessoas, total] = await Promise.all([
      prisma.pessoa.findMany({
        orderBy: { criadoEm: 'desc' },
        take: limite,
        skip,
        include: {
          _count: { select: { numeros: true } },
          numeros: { select: { id: true, status: true } }
        }
      }),
      prisma.pessoa.count()
    ])

    const resposta = pessoas.map(p => {
      const disponiveis = p.numeros.filter(n => n.status === 'disponivel').length
      return {
        id: p.id,
        nome: p.nome,
        documento: p.documento,
        criadoEm: p.criadoEm,
        totalNumeros: p._count.numeros,
        disponiveis
      }
    })

    const totalPaginas = Math.ceil(total / limite)
    
    res.json({
      dados: resposta,
      paginacao: {
        paginaAtual: pagina,
        totalPaginas,
        total,
        limite
      }
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Falha ao listar pessoas' })
  }
}

export async function adicionarNumerosPessoa(req, res) {
  try {
    const id = Number(req.params.id)
    const { quantidade = 1 } = req.body || {}
    if (!id) return res.status(400).json({ erro: 'Pessoa inválida' })
    const qtd = Math.max(1, Number(quantidade) || 1)
    const valores = await pegarProximosValores(qtd)
    const criados = await prisma.$transaction(
      valores.map(v => prisma.numero.create({ data: { valor: v, pessoaId: id } }))
    )
    res.json({ adicionados: criados.length })
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Falha ao adicionar números' })
  }
}

export default null

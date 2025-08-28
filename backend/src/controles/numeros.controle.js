import prisma from '../servicos/prisma.js'

export async function listarNumeros(req, res) {
  try {
    const { status, pessoaId, limite } = req.query
    const where = {}
    if (status) where.status = status === 'usado' ? 'usado' : 'disponivel'
    if (pessoaId) where.pessoaId = Number(pessoaId)
    const take = limite ? Number(limite) : 100
    const numeros = await prisma.numero.findMany({
      where,
      orderBy: { valor: 'asc' },
      take,
      include: { pessoa: { select: { id: true, nome: true } } }
    })
    res.json(numeros)
  } catch (e) {
    console.error(e)
    res.status(500).json({ erro: 'Falha ao listar números' })
  }
}

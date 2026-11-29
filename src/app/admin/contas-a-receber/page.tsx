import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { fromCents, toCents } from '@/lib/money';
import { getSaleReceivedAmount } from '@/lib/sale-payment';
import PrintButton from './PrintButton';
import styles from './relatorio.module.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Perfumio | Contas a receber' };

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const saleDate = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo' });
const forecastDate = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });
const issuedAt = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Sao_Paulo' });
const amount = (cents: number) => money.format(fromCents(cents));

export default async function ReceivablesReportPage() {
  const session = await getAdminSession();
  if (!session || session.mustChangePassword) redirect('/admin');

  const sales = await prisma.venda.findMany({
    where: { status: { not: 'CANCELADO' } },
    select: {
      id: true, numero: true, data: true, status: true, valorTotal: true,
      valorRecebido: true, previsaoPagamento: true, nomeClienteAvulso: true,
      contatoClienteAvulso: true, cliente: { select: { nome: true, whatsapp: true } },
    },
  });
  const entries = sales.map(sale => {
    const total = toCents(Number(sale.valorTotal));
    const received = toCents(getSaleReceivedAmount({ ...sale, valorTotal: Number(sale.valorTotal) }));
    return { sale, total, received, balance: total - received };
  }).filter(entry => entry.balance > 0).sort((a, b) =>
    (a.sale.previsaoPagamento?.getTime() ?? Infinity) - (b.sale.previsaoPagamento?.getTime() ?? Infinity)
    || a.sale.data.getTime() - b.sale.data.getTime());
  const totals = entries.reduce((sum, entry) => ({
    total: sum.total + entry.total, received: sum.received + entry.received, balance: sum.balance + entry.balance,
  }), { total: 0, received: 0, balance: 0 });

  return <main className={styles.report}>
    <div className={styles.toolbar}>
      <Link href="/admin">Voltar ao painel</Link>
      <a href="/admin/contas-a-receber">Atualizar relatório</a>
      <PrintButton />
      <p>Para gerar o PDF, escolha “Salvar como PDF” na janela de impressão.</p>
    </div>
    <header className={styles.header}>
      <p>Perfumio</p>
      <h1>Contas a receber</h1>
      <p>Emitido em {issuedAt.format(new Date())} · Horário de Brasília</p>
      <p>Saldo atual das vendas em aberto de todos os meses. Vendas canceladas e quitadas não incluídas.</p>
    </header>
    <dl className={styles.summary}>
      <div><dt>Vendas em aberto</dt><dd>{entries.length}</dd></div>
      <div><dt>Valor dessas vendas</dt><dd>{amount(totals.total)}</dd></div>
      <div><dt>Já recebido</dt><dd>{amount(totals.received)}</dd></div>
      <div><dt>Falta receber</dt><dd>{amount(totals.balance)}</dd></div>
    </dl>
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead><tr><th>Cliente / contato</th><th>Venda / data</th><th>Previsão de pagamento</th><th className={styles.number}>Valor da venda</th><th className={styles.number}>Recebido</th><th className={styles.number}>Falta receber</th></tr></thead>
        <tbody>
          {entries.length === 0 && <tr><td colSpan={6}>Nenhuma conta a receber.</td></tr>}
          {entries.map(({ sale, total, received, balance }) => <tr key={sale.id}>
            <td><strong>{sale.cliente?.nome || sale.nomeClienteAvulso || 'Cliente balcão'}</strong><small>{sale.cliente?.whatsapp || sale.contatoClienteAvulso || 'Sem contato informado'}</small></td>
            <td>{sale.numero}<small>{saleDate.format(sale.data)}</small></td>
            <td>{sale.previsaoPagamento ? forecastDate.format(sale.previsaoPagamento) : 'Sem previsão'}</td>
            <td className={styles.number}>{amount(total)}</td>
            <td className={styles.number}>{amount(received)}</td>
            <td className={styles.number}><strong>{amount(balance)}</strong></td>
          </tr>)}
        </tbody>
        <tfoot><tr><th colSpan={3}>Total · {entries.length} venda(s)</th><td className={styles.number}>{amount(totals.total)}</td><td className={styles.number}>{amount(totals.received)}</td><td className={styles.number}>{amount(totals.balance)}</td></tr></tfoot>
      </table>
    </div>
  </main>;
}

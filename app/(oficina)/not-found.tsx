import Link from 'next/link';
import { Empty } from '@/components/ui';

export default function NotFound() {
  return <section className="panel form-panel"><Empty title="Página indisponível" subtitle="Confira o endereço ou volte para a visão geral." /><div className="empty-actions"><Link href="/painel" className="button primary">Voltar para a visão geral</Link></div></section>;
}

"use client";

import { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import type { AdminEncomenda, ERPData } from './types';
import DashboardView from './views/DashboardView';

import {
  LayoutDashboard,
  Package,
  Boxes,
  Tags,
  Image as ImageIcon,
  ShoppingBag,
  Clock,
  Users,
  Truck,
  Building2,
  DollarSign,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Ellipsis,
  X,
  ExternalLink,
  Plus,
  Bell,
  LogOut,
  ShieldCheck,
  Search
} from 'lucide-react';
import Link from 'next/link';
import { logoutAdminAction } from '../actions';

function LoadingAdminView() {
  return <p role="status" className="rounded-xl border border-brand-line bg-brand-card p-5 text-brand-muted">Carregando seção…</p>;
}

const ProdutosView = dynamic(() => import('./views/ProdutosView'), { loading: LoadingAdminView });
const EstoqueView = dynamic(() => import('./views/EstoqueView'), { loading: LoadingAdminView });
const VendasView = dynamic(() => import('./views/VendasView'), { loading: LoadingAdminView });
const EncomendasView = dynamic(() => import('./views/EncomendasView'), { loading: LoadingAdminView });
const ComprasView = dynamic(() => import('./views/ComprasView'), { loading: LoadingAdminView });
const ClientesView = dynamic(() => import('./views/ClientesView'), { loading: LoadingAdminView });
const FornecedoresView = dynamic(() => import('./views/FornecedoresView'), { loading: LoadingAdminView });
const FinanceiroView = dynamic(() => import('./views/FinanceiroView'), { loading: LoadingAdminView });
const RelatoriosView = dynamic(() => import('./views/RelatoriosView'), { loading: LoadingAdminView });
const CategoriasView = dynamic(() => import('./views/CategoriasView').then(module => module.CategoriasView), { loading: LoadingAdminView });
const BannersView = dynamic(() => import('./views/BannersView').then(module => module.BannersView), { loading: LoadingAdminView });
const ConfiguracoesView = dynamic(() => import('./views/ConfiguracoesView').then(module => module.ConfiguracoesView), { loading: LoadingAdminView });

interface AdminClientProps {
  data: ERPData;
}

export type AdminTab = 
  | 'dashboard'
  | 'produtos'
  | 'estoque'
  | 'categorias'
  | 'banners'
  | 'vendas'
  | 'encomendas'
  | 'clientes'
  | 'compras'
  | 'fornecedores'
  | 'financeiro'
  | 'relatorios'
  | 'configuracoes';

export default function AdminClient({ data }: AdminClientProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [financeSourceCode, setFinanceSourceCode] = useState('');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [moreMenuPreference, setMoreMenuPreference] = useState<boolean | null>(null);
  const [quickSaleRequest, setQuickSaleRequest] = useState(0);
  const [orderForSale, setOrderForSale] = useState<AdminEncomenda | null>(null);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isMobileMenuOpen]);

  // Carrega / Salva preferência de aba no localStorage
  useEffect(() => {
    const saved = localStorage.getItem('elegance_admin_tab') as AdminTab;
    if (saved && [
      'dashboard', 'produtos', 'estoque', 'categorias', 'banners', 
      'vendas', 'encomendas', 'clientes', 'compras', 'fornecedores', 
      'financeiro', 'relatorios', 'configuracoes'
    ].includes(saved)) {
      setActiveTab(saved);
    }
  }, []);

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setFinanceSourceCode('');
    setOrderForSale(null);
    if (tab !== 'vendas' || orderForSale) setQuickSaleRequest(0);
    setMoreMenuPreference(null);
    localStorage.setItem('elegance_admin_tab', tab);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickSale = () => {
    handleSelectTab('vendas');
    setQuickSaleRequest(request => request + 1);
  };

  const handleConvertOrder = (order: AdminEncomenda) => {
    handleQuickSale();
    setOrderForSale(order);
  };

  // Contadores para Badges no Menu
  const lowStockCount = useMemo(() => {
    return data.produtos.filter(p => (p.quantidade || 0) <= (p.estoqueMinimo ?? 2)).length;
  }, [data.produtos]);

  const pendingOrdersCount = useMemo(() => {
    return data.encomendas.filter(e => 
      e.status === 'SOLICITACAO_RECEBIDA' || 
      e.status === 'AGUARDANDO_PAGAMENTO' || 
      e.status === 'RECEBIDO'
    ).length;
  }, [data.encomendas]);

  const pendingVendasCount = useMemo(() => {
    return data.vendas.filter(v => v.status === 'AGUARDANDO_PAGAMENTO' || v.status === 'PREPARANDO').length;
  }, [data.vendas]);

  const handleLogout = async () => {
    if (confirm('Deseja realmente sair do painel administrativo?')) {
      await logoutAdminAction();
      window.location.reload();
    }
  };

  const navGroups = [
    {
      id: 'principal',
      items: [
        { id: 'dashboard' as AdminTab, label: 'Dashboard', icon: LayoutDashboard, badge: null },
        { id: 'vendas' as AdminTab, label: 'Vendas', icon: ShoppingBag, badge: pendingVendasCount > 0 ? pendingVendasCount : null, badgeColor: 'bg-brand-chocolate' },
        { id: 'estoque' as AdminTab, label: 'Estoque', icon: Boxes, badge: lowStockCount > 0 ? lowStockCount : null, badgeColor: 'bg-brand-chocolate text-brand-cream' },
        { id: 'encomendas' as AdminTab, label: 'Encomendas', icon: Clock, badge: pendingOrdersCount > 0 ? pendingOrdersCount : null, badgeColor: 'bg-brand-chocolate' },
        { id: 'clientes' as AdminTab, label: 'Clientes', icon: Users, badge: null },
        { id: 'financeiro' as AdminTab, label: 'Finanças', icon: DollarSign, badge: null }
      ]
    },
    {
      id: 'mais',
      items: [
        { id: 'produtos' as AdminTab, label: 'Produtos', icon: Package, badge: data.produtos.length, badgeColor: 'bg-brand-chocolate text-brand-cream' },
        { id: 'categorias' as AdminTab, label: 'Categorias', icon: Tags, badge: null },
        { id: 'banners' as AdminTab, label: 'Banners da vitrine', icon: ImageIcon, badge: null },
        { id: 'compras' as AdminTab, label: 'Compras & Importação', icon: Truck, badge: null },
        { id: 'fornecedores' as AdminTab, label: 'Fornecedores', icon: Building2, badge: null },
        { id: 'relatorios' as AdminTab, label: 'Relatórios', icon: BarChart3, badge: null },
        { id: 'configuracoes' as AdminTab, label: 'Configurações', icon: Settings, badge: null }
      ]
    }
  ];
  const isMoreMenuOpen = moreMenuPreference ?? navGroups.some(group =>
    group.id === 'mais' && group.items.some(item => item.id === activeTab));

  return (
    <div className="admin-app min-h-screen bg-brand-cream text-brand-chocolate flex flex-col antialiased selection:bg-brand-chocolate/20 selection:text-brand-muted">
      
      {/* WRAPPER PRINCIPAL: SIDEBAR + MAIN CONTENT */}
      <div className="flex flex-1 relative">

        {/* BACKDROP MOBILE */}
        {isMobileMenuOpen && (
          <div 
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-brand-deep/50 z-40 lg:hidden backdrop-blur-xs transition-opacity"
          />
        )}

        {/* NAVEGAÇÃO ADMINISTRATIVA */}
        <aside 
          id="admin-navigation"
          data-open={isMobileMenuOpen}
          className={`
            admin-sidebar fixed lg:sticky top-0 h-dvh z-50 bg-brand-deep text-brand-cream border-r border-brand-rose-beige/25
            flex flex-col justify-between transition-all duration-300 ease-in-out shrink-0
            ${isSidebarCollapsed ? 'w-20' : 'w-64'}
            ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}
        >
          {/* TOPO DA SIDEBAR: LOGO & BRAND */}
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="admin-brand p-4 border-b border-brand-muted flex shrink-0 items-center justify-between">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="admin-brand-mark" aria-hidden="true">P</div>

                {!isSidebarCollapsed && (
                  <div className="min-w-0 transition-opacity duration-200">
                    <h1 className="font-serif font-bold text-sm tracking-wide text-brand-cream uppercase leading-none">
                      Perfumio
                    </h1>
                    <span className="admin-brand-caption text-[10px] text-brand-rose-beige uppercase tracking-wider block mt-1 font-mono">
                      Boutique ERP
                    </span>
                  </div>
                )}
              </div>

              {/* Botão de colapsar (desktop apenas) */}
              <button
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="hidden lg:flex p-1.5 rounded-lg text-brand-rose-beige hover:text-brand-cream hover:bg-brand-chocolate transition-colors"
                title={isSidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
              >
                {isSidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              </button>
              <button type="button" className="lg:hidden p-1.5 text-brand-rose-beige" aria-label="Fechar menu" onClick={() => setIsMobileMenuOpen(false)}><X size={18} /></button>
            </div>

            {/* ITENS DE NAVEGAÇÃO */}
            <nav aria-label="Menu administrativo" className="min-h-0 flex-1 p-3 overflow-y-auto scrollbar-thin scrollbar-thumb-brand-chocolate">
              {navGroups.map(group => (
                <div key={group.id} className="space-y-1">
                  {group.id === 'mais' && (
                    <button type="button" className={`admin-nav-item flex w-full items-center ${isSidebarCollapsed ? 'justify-center' : ''}`}
                      aria-expanded={isMoreMenuOpen} aria-controls="admin-more-navigation"
                      aria-label="Mais" title={isSidebarCollapsed ? 'Mais' : undefined}
                      onClick={() => setMoreMenuPreference(!isMoreMenuOpen)}>
                      <Ellipsis size={18} aria-hidden="true" />
                      {!isSidebarCollapsed && <><span className="flex-1 text-left">Mais</span><ChevronDown size={15} className={isMoreMenuOpen ? 'rotate-180' : undefined} aria-hidden="true" /></>}
                    </button>
                  )}
                  <div id={group.id === 'mais' ? 'admin-more-navigation' : undefined} hidden={group.id === 'mais' && !isMoreMenuOpen} className="space-y-1">
                  {group.items.map(item => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectTab(item.id)}
                        aria-current={isActive ? "page" : undefined}
                        aria-label={isSidebarCollapsed ? item.label : undefined}
                        title={isSidebarCollapsed ? item.label : undefined}
                        className={`
                          admin-nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all relative group
                          ${isActive 
                            ? 'bg-brand-chocolate text-brand-cream font-semibold shadow-xs border border-brand-rose-beige/30'
                            : 'text-brand-rose-beige hover:text-brand-cream hover:bg-brand-chocolate'}
                          ${isSidebarCollapsed ? 'justify-center px-0' : ''}
                        `}
                      >
                        <Icon 
                          size={18} 
                          className={`shrink-0 transition-colors ${
                            isActive ? 'text-brand-rose-beige' : 'text-brand-rose-beige group-hover:text-brand-cream'
                          }`} 
                        />

                        {!isSidebarCollapsed && (
                          <span className="min-w-0 flex-1 whitespace-normal break-words text-left leading-snug">{item.label}</span>
                        )}

                        {/* Badges */}
                        {item.badge !== null && !isSidebarCollapsed && (
                          <span className={`admin-nav-badge shrink-0 text-[10px] font-bold px-1.5 py-0.2 rounded-full ${item.badgeColor || 'bg-brand-chocolate text-brand-rose-beige'}`}>
                            {item.badge}
                          </span>
                        )}

                        {/* Dot badge quando recolhido */}
                        {item.badge !== null && isSidebarCollapsed && (
                          <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-caramel" />
                        )}
                      </button>
                    );
                  })}
                  {group.id === 'mais' && (
                    <Link href="/admin/usuarios" prefetch={false}
                      className={`admin-nav-item flex w-full items-center ${isSidebarCollapsed ? 'justify-center' : ''}`}
                      aria-label={isSidebarCollapsed ? 'Usuários' : undefined}
                      title={isSidebarCollapsed ? 'Usuários' : undefined}>
                      <Users size={18} className="shrink-0" aria-hidden="true" />
                      {!isSidebarCollapsed && <span>Usuários</span>}
                    </Link>
                  )}
                  </div>
                </div>
              ))}
            </nav>
          </div>

          {/* RODAPÉ DA SIDEBAR: USUÁRIO E LOGOUT */}
          <div className="admin-profile shrink-0 p-3 border-t border-brand-rose-beige/25 bg-brand-chocolate/80">
            <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'justify-between'} gap-2`}>
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-8 h-8 rounded-lg bg-brand-deep border border-brand-rose-beige/30 text-brand-cream flex items-center justify-center font-bold text-xs shrink-0">
                  {data.user.name.charAt(0).toUpperCase()}
                </div>
                {!isSidebarCollapsed && (
                  <div className="min-w-0">
                    <span className="block text-xs font-semibold text-brand-cream truncate leading-tight">
                      {data.user.name}
                    </span>
                    <span className="block text-[10px] text-brand-rose-beige truncate font-mono">
                      @{data.user.username}
                    </span>
                  </div>
                )}
              </div>

              {!isSidebarCollapsed && (
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-brand-rose-beige hover:text-brand-cream hover:bg-brand-chocolate/30 rounded-lg transition-colors"
                  title="Encerrar Sessão"
                >
                  <LogOut size={16} />
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* ÁREA PRINCIPAL */}
        <div className="flex-1 flex flex-col min-w-0">
          
          {/* CABEÇALHO ADMINISTRATIVO */}
          <header className="admin-topbar sticky top-0 z-30 bg-brand-card/95 backdrop-blur-md border-b border-brand-line px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {/* Botão de abrir menu no mobile */}
              <button
                onClick={() => { setIsSidebarCollapsed(false); setIsMobileMenuOpen(true); }}
                aria-label="Abrir menu"
                aria-expanded={isMobileMenuOpen}
                aria-controls="admin-navigation"
                className="lg:hidden shrink-0 p-2 rounded-xl text-brand-chocolate hover:bg-brand-nude transition-colors"
              >
                <div className="w-5 h-4 flex flex-col justify-between">
                  <span className="w-full h-0.5 bg-current rounded" />
                  <span className="w-full h-0.5 bg-current rounded" />
                  <span className="w-full h-0.5 bg-current rounded" />
                </div>
              </button>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-brand-muted">
                  <span>Painel Administrativo</span>
                  <span>/</span>
                  <span className="font-semibold text-brand-muted capitalize">
                    {activeTab}
                  </span>
                </div>
                <h2 className="font-serif text-lg font-bold text-brand-chocolate leading-tight">
                  {activeTab === 'dashboard' && 'Dashboard Executivo'}
                  {activeTab === 'vendas' && 'Vendas & Ponto de Venda (PDV)'}
                  {activeTab === 'encomendas' && 'Gestão de Pedidos Sob Encomenda'}
                  {activeTab === 'clientes' && 'Gestão de Relacionamento (CRM)'}
                  {activeTab === 'produtos' && 'Catálogo de Produtos & Precificação'}
                  {activeTab === 'estoque' && 'Gestão & Auditoria de Estoque Físico'}
                  {activeTab === 'categorias' && 'Departamentos do Catálogo'}
                  {activeTab === 'banners' && 'Vitrine & Banners Promocionais'}
                  {activeTab === 'compras' && 'Compras & Importação de Mercadorias'}
                  {activeTab === 'fornecedores' && 'Cadastro de Fornecedores'}
                  {activeTab === 'financeiro' && 'Financeiro'}
                  {activeTab === 'relatorios' && 'Relatórios Gerenciais & Exportação'}
                  {activeTab === 'configuracoes' && 'Configurações do Sistema & Acesso'}
                </h2>
              </div>
            </div>

            {/* BOTÕES DE AÇÃO RÁPIDA NO TOPO */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={handleQuickSale}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-chocolate hover:bg-brand-deep text-brand-cream text-xs font-semibold shadow-xs transition-all active:scale-95"
              >
                <Plus size={14} />
                <span>Nova Venda</span>
              </button>

              <button
                onClick={() => handleSelectTab('produtos')}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-card hover:bg-brand-nude text-brand-muted border border-brand-line text-xs font-semibold shadow-xs transition-all active:scale-95"
              >
                <Plus size={14} />
                <span>Novo Produto</span>
              </button>

              <Link
                href="/"
                target="_blank"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-card hover:bg-brand-nude border border-brand-line text-brand-chocolate text-xs font-semibold transition-colors"
                title="Abrir a loja para clientes em nova aba"
              >
                <ExternalLink size={14} className="text-brand-muted" />
                <span className="hidden md:inline">Ver Loja</span>
              </Link>
            </div>
          </header>

          {/* ÁREA DE CONTEÚDO ATIVO */}
          <main className="flex-1 p-4 sm:p-8 w-full max-w-[1720px] mx-auto animate-fadeIn">
            {activeTab === 'dashboard' && (
              <DashboardView 
                data={data} 
                onNavigate={tab => tab === 'vendas' ? handleQuickSale() : handleSelectTab(tab as AdminTab)}
              />
            )}

            {activeTab === 'vendas' && (
              <VendasView key={quickSaleRequest} data={data} initialSearch={financeSourceCode} openQuickSale={quickSaleRequest > 0}
                orderForSale={orderForSale} onReturnToOrders={() => handleSelectTab('encomendas')} />
            )}

            {activeTab === 'encomendas' && (
              <EncomendasView data={data} onConvertOrder={handleConvertOrder} />
            )}

            {activeTab === 'clientes' && (
              <ClientesView data={data} />
            )}

            {activeTab === 'produtos' && (
              <ProdutosView data={data} />
            )}

            {activeTab === 'estoque' && (
              <EstoqueView data={data} />
            )}

            {activeTab === 'categorias' && (
              <CategoriasView 
                categorias={data.categorias} 
                produtos={data.produtos} 
              />
            )}

            {activeTab === 'banners' && (
              <BannersView banners={data.banners} />
            )}

            {activeTab === 'compras' && (
              <ComprasView data={data} initialSearch={financeSourceCode} />
            )}

            {activeTab === 'fornecedores' && (
              <FornecedoresView data={data} />
            )}

            {activeTab === 'financeiro' && (
              <FinanceiroView data={data} onOpenSource={(tab, code) => {
                handleSelectTab(tab);
                setFinanceSourceCode(code);
              }} />
            )}

            {activeTab === 'relatorios' && (
              <RelatoriosView data={data} />
            )}

            {activeTab === 'configuracoes' && (
              <ConfiguracoesView user={data.user} />
            )}
          </main>

        </div>
      </div>
    </div>
  );
}

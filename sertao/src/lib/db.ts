import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth";
import type { StoreSettings } from "./types";

const globalForDb = globalThis as unknown as {
  __sertaoDb?: DatabaseSync;
};

function getDbPath(): string {
  if (process.env.SERTAO_DB_PATH) {
    return process.env.SERTAO_DB_PATH;
  }
  return path.join(process.cwd(), "data", "sertao.db");
}

function initializeSchema(db: DatabaseSync): void {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      sku TEXT NOT NULL UNIQUE,
      brand TEXT NOT NULL,
      short_description TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL,
      compare_at_price REAL,
      installments_max INTEGER NOT NULL DEFAULT 10,
      stock INTEGER NOT NULL DEFAULT 0,
      image_url TEXT NOT NULL,
      gallery_json TEXT NOT NULL DEFAULT '[]',
      specs_json TEXT NOT NULL DEFAULT '{}',
      is_offer INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 0,
      sales_count INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      document TEXT NOT NULL DEFAULT '',
      address_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_document TEXT NOT NULL,
      delivery_method TEXT NOT NULL,
      address_json TEXT NOT NULL DEFAULT '{}',
      items_json TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping_cost REAL NOT NULL DEFAULT 0,
      total REAL NOT NULL,
      payment_provider TEXT NOT NULL DEFAULT 'none',
      payment_status TEXT NOT NULL DEFAULT 'awaiting_configuration',
      order_status TEXT NOT NULL DEFAULT 'pending',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_offer ON products(is_offer);
    CREATE INDEX IF NOT EXISTS idx_products_featured ON products(is_featured);
    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at DESC);
  `);
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  store_name: "SERTÃO",
  tagline: "Tudo para construir, reformar e transformar.",
  whatsapp_number: "5585999990000",
  phone: "(85) 3400-8200",
  email: "atendimento@sertaomateriais.com.br",
  address: "Av. Engenheiro Santana Júnior, 2450 — Cocó",
  city_state: "Fortaleza, CE — CEP 60192-200",
  opening_hours: "Seg a Sex: 07h30 às 19h · Sáb: 08h às 16h",
  history_title: "Uma loja, milhares de possibilidades.",
  history_text:
    "Nascemos com o propósito de unir a solidez da construção civil ao cuidado estético da arquitetura contemporânea. Da fundação estrutural ao último detalhe de iluminação e acabamento, a SERTÃO acompanha famílias, arquitetos e construtores com estoque completo, curadoria técnica e atendimento próximo em cada etapa da obra.",
  instagram_url: "https://instagram.com/sertaomateriais",
  facebook_url: "https://facebook.com/sertaomateriais",
  youtube_url: "https://youtube.com/@sertaomateriais",
  free_shipping_threshold: 499,
  shipping_flat_rate: 29.9,
};

function seedDatabase(db: DatabaseSync): void {
  const catCount = db.prepare("SELECT COUNT(*) as count FROM categories").get() as {
    count: number;
  };
  if (catCount.count === 0) {
    const categories = [
      {
        name: "Materiais de construção",
        slug: "materiais-de-construcao",
        description: "Cimentos, argamassas, porcelanatos, blocos e insumos estruturais de alta performance.",
        image_url: "/images/products/cat-construcao.jpg",
        sort_order: 1,
      },
      {
        name: "Hidráulica",
        slug: "hidraulica",
        description: "Metais sanitários, misturadores monocomando, duchas e registros com design contemporâneo.",
        image_url: "/images/products/cat-hidraulica.jpg",
        sort_order: 2,
      },
      {
        name: "Elétrica",
        slug: "eletrica",
        description: "Quadros de distribuição, disjuntores DIN, interruptores modulares e proteção elétrica.",
        image_url: "/images/products/cat-eletrica.jpg",
        sort_order: 3,
      },
      {
        name: "Iluminação",
        slug: "iluminacao",
        description: "Pendentes arquitetônicos, spots LED de embutir, trilhos e luminárias de alto IRC.",
        image_url: "/images/products/cat-iluminacao.jpg",
        sort_order: 4,
      },
      {
        name: "Ferramentas",
        slug: "ferramentas",
        description: "Parafusadeiras brushless, serras de precisão e kits profissionais para obra e marcenaria.",
        image_url: "/images/products/cat-ferramentas.jpg",
        sort_order: 5,
      },
      {
        name: "Cabos e fios",
        slug: "cabos-e-fios",
        description: "Cabos flexíveis em cobre eletrolítico puro com isolação antiflama certificada.",
        image_url: "/images/products/cat-cabos.jpg",
        sort_order: 6,
      },
      {
        name: "Tubos e conexões",
        slug: "tubos-e-conexoes",
        description: "Sistemas prediais em PVC, PPR termo-fusão, registros de esfera e conexões de latão.",
        image_url: "/images/products/cat-tubos.jpg",
        sort_order: 7,
      },
      {
        name: "Produtos para casa",
        slug: "produtos-para-casa",
        description: "Peças de organização, cestos em fibra natural, cerâmicas e detalhes de décor funcional.",
        image_url: "/images/products/cat-casa.jpg",
        sort_order: 8,
      },
      {
        name: "Utilidades domésticas",
        slug: "utilidades-domesticas",
        description: "Escadas compactas, potes herméticos e soluções práticas para rotina residencial.",
        image_url: "/images/products/cat-utilidades.jpg",
        sort_order: 9,
      },
      {
        name: "Acabamentos e acessórios",
        slug: "acabamentos-e-acessorios",
        description: "Fechaduras digitais, puxadores arquitetônicos, perfis metálicos e vedantes.",
        image_url: "/images/products/cat-acabamentos.jpg",
        sort_order: 10,
      },
    ];

    const insertCat = db.prepare(`
      INSERT INTO categories (name, slug, description, image_url, sort_order)
      VALUES (?, ?, ?, ?, ?)
    `);

    for (const c of categories) {
      insertCat.run(c.name, c.slug, c.description, c.image_url, c.sort_order);
    }
  }

  const prodCount = db.prepare("SELECT COUNT(*) as count FROM products").get() as {
    count: number;
  };
  if (prodCount.count === 0) {
    const catRows = db.prepare("SELECT id, slug FROM categories").all() as {
      id: number;
      slug: string;
    }[];
    const catMap = new Map(catRows.map((r) => [r.slug, r.id]));

    const products = [
      {
        category_slug: "materiais-de-construcao",
        name: "Porcelanato Retificado Travertino Areia 90x90cm (Cx 2,43m²)",
        slug: "porcelanato-travertino-areia-90x90",
        sku: "SRT-CON-001",
        brand: "Portinari",
        short_description: "Acabamento acetinado de borda retificada com textura mineral natural.",
        description: "Porcelanato técnico de grande formato ideal para salas integradas, varandas cobertas e fachadas internas. Baixa absorção de água (<0,5%) e junta mínima de 1,5mm para estética contínua.",
        price: 269.9,
        compare_at_price: 329.0,
        installments_max: 10,
        stock: 64,
        image_url: "/images/products/cat-construcao.jpg",
        specs: { Dimensões: "90 x 90 cm", Acabamento: "Acetinado Retificado", Rendimento: "2,43 m² por caixa", Indicação: "Piso e Parede" },
        is_offer: 1,
        is_featured: 1,
        sales_count: 148,
      },
      {
        category_slug: "materiais-de-construcao",
        name: "Argamassa Colante AC-III Flexível Cinza 20kg",
        slug: "argamassa-ac3-flexivel-20kg",
        sku: "SRT-CON-002",
        brand: "Votorantim",
        short_description: "Alta aderência para porcelanatos de grandes formatos, piscinas e fachadas.",
        description: "Formulada com polímeros especiais de alta flexibilidade e resistência mecânica para assentamento de peças até 140x140cm em áreas internas e externas.",
        price: 44.9,
        compare_at_price: null,
        installments_max: 3,
        stock: 210,
        image_url: "/images/products/cat-construcao.jpg",
        specs: { Peso: "20 kg", Classificação: "AC-III NBR 14081", Tempo_em_aberto: "20 minutos", Uso: "Interno e Externo" },
        is_offer: 0,
        is_featured: 0,
        sales_count: 312,
      },
      {
        category_slug: "hidraulica",
        name: "Misturador Monocomando Gourmet Preto Fosco & Latão",
        slug: "misturador-monocomando-gourmet-preto-latao",
        sku: "SRT-HID-001",
        brand: "Deca",
        short_description: "Bica alta móvel 360° com ducha extensível dupla função e cartucho cerâmico.",
        description: "Design arquitetônico em aço inox 304 com pintura eletrostática preto fosco e detalhes em latão escovado. Controle preciso de vazão e temperatura para água quente e fria.",
        price: 689.0,
        compare_at_price: 849.0,
        installments_max: 10,
        stock: 28,
        image_url: "/images/products/cat-hidraulica.jpg",
        specs: { Material: "Aço Inox 304 e Latão", Pressão_mínima: "4 m.c.a.", Cartucho: "Cerâmico 35mm", Garantia: "10 anos" },
        is_offer: 1,
        is_featured: 1,
        sales_count: 184,
      },
      {
        category_slug: "hidraulica",
        name: "Ducha Chuveiro de Parede Slim Latão Escovado 25cm",
        slug: "ducha-parede-slim-latao-25cm",
        sku: "SRT-HID-002",
        brand: "Docol",
        short_description: "Espalhador ultrafino com crivos em silicone autolimpante e articulador.",
        description: "Banho envolvente com design minimalista de linhas limpas. Compatível com aquecedores a gás, solar e elétrico de passagem.",
        price: 479.0,
        compare_at_price: 560.0,
        installments_max: 10,
        stock: 34,
        image_url: "/images/products/cat-hidraulica.jpg",
        specs: { Diâmetro: "250 mm", Acabamento: "Latão Escovado PVD", Bitola: "1/2 polegada", Vazão: "12 L/min" },
        is_offer: 1,
        is_featured: 0,
        sales_count: 97,
      },
      {
        category_slug: "eletrica",
        name: "Conjunto Tomada + Interruptor Duplo Modular Grafite",
        slug: "conjunto-tomada-interruptor-modular-grafite",
        sku: "SRT-ELE-001",
        brand: "Schneider Electric",
        short_description: "Placa sem parafusos aparentes com acabamento acetinado anti-UV.",
        description: "Linha residencial de alto padrão com contatos em liga de prata, bornes de conexão rápida e proteção contra sobrecarga mecânica.",
        price: 38.5,
        compare_at_price: null,
        installments_max: 3,
        stock: 190,
        image_url: "/images/products/cat-eletrica.jpg",
        specs: { Corrente: "10A / 250V~", Padrão: "NBR 14136", Formato: "4x2 Modular", Certificação: "INMETRO" },
        is_offer: 0,
        is_featured: 1,
        sales_count: 265,
      },
      {
        category_slug: "eletrica",
        name: "Quadro de Distribuição de Embutir 24 Disjuntores + Barramento",
        slug: "quadro-distribuicao-24-disjuntores",
        sku: "SRT-ELE-002",
        brand: "Steck",
        short_description: "Porta reversível com abertura 180°, trilho DIN galvanizado e kit de barramentos.",
        description: "Segurança e organização para instalações residenciais e comerciais de médio porte. Acompanha barramento neutro/terra e etiqueta de identificação.",
        price: 219.9,
        compare_at_price: 265.0,
        installments_max: 6,
        stock: 42,
        image_url: "/images/products/cat-eletrica.jpg",
        specs: { Capacidade: "24 módulos DIN", Grau_Proteção: "IP40", Instalação: "Embutir alvenaria/drywall", Material: "Termoplástico autoextinguível" },
        is_offer: 1,
        is_featured: 0,
        sales_count: 112,
      },
      {
        category_slug: "iluminacao",
        name: "Pendente Escultural Minimalista Fosco Ø 42cm E27",
        slug: "pendente-escultural-minimalista-42cm",
        sku: "SRT-ILU-001",
        brand: "Stella Design",
        short_description: "Luz difusa sem ofuscamento para mesas de jantar, ilhas e salas de estar.",
        description: "Luminária pendente em alumínio repuxado com difusor acetinado e cabo têxtil ajustável de até 1,80m. Compatível com lâmpadas LED E27 de até 20W.",
        price: 549.0,
        compare_at_price: 689.0,
        installments_max: 10,
        stock: 19,
        image_url: "/images/products/cat-iluminacao.jpg",
        specs: { Diâmetro: "42 cm", Soquete: "E27 Bivolt", Cabo: "1,80m regulável", Material: "Alumínio e Difusor PMMA" },
        is_offer: 1,
        is_featured: 1,
        sales_count: 139,
      },
      {
        category_slug: "iluminacao",
        name: "Kit 4 Spots LED de Embutir Direcionáveis 7W 2700K IRC>90",
        slug: "kit-4-spots-led-embutir-7w-2700k",
        sku: "SRT-ILU-002",
        brand: "Philips",
        short_description: "Luz quente aconchegante com altíssima fidelidade de reprodução de cores.",
        description: "Ideal para destacar texturas de paredes, quadros e bancadas. Driver integrado bivolt com zero cintilação (flicker-free).",
        price: 159.9,
        compare_at_price: 199.9,
        installments_max: 6,
        stock: 85,
        image_url: "/images/editorial/universe-lighting.jpg",
        specs: { Potência: "4 x 7W (600 lm cada)", Temperatura: "2700K Branco Quente", IRC: "> 90", Nicho: "Ø 75 mm" },
        is_offer: 1,
        is_featured: 0,
        sales_count: 224,
      },
      {
        category_slug: "ferramentas",
        name: "Parafusadeira e Furadeira de Impacto Brushless 20V + 2 Baterias",
        slug: "parafusadeira-furadeira-brushless-20v",
        sku: "SRT-FER-001",
        brand: "Bosch",
        short_description: "Motor sem escovas de carvão, 65 Nm de torque e maleta organizadora.",
        description: "Potência profissional para alvenaria, madeira e aço com duas baterias de íons de lítio 2.0Ah, carregador rápido bivolt e iluminação LED frontal.",
        price: 789.0,
        compare_at_price: 990.0,
        installments_max: 10,
        stock: 22,
        image_url: "/images/products/cat-ferramentas.jpg",
        specs: { Tensão: "20V Max Íon-Lítio", Torque_Máximo: "65 Nm", Mandril: "1/2 (13mm) Aperto Rápido", Motor: "Brushless" },
        is_offer: 1,
        is_featured: 1,
        sales_count: 276,
      },
      {
        category_slug: "ferramentas",
        name: "Jogo de Ferramentas Oficina Pro 110 Peças Cromo Vanádio",
        slug: "jogo-ferramentas-oficina-110-pecas",
        sku: "SRT-FER-002",
        brand: "Tramontina PRO",
        short_description: "Soquetes, catraca reversível, chaves combinadas e bits em aço temperado.",
        description: "Maleta termomoldada com seleção completa para manutenção residencial, elétrica, hidráulica e montagem de móveis.",
        price: 499.0,
        compare_at_price: null,
        installments_max: 10,
        stock: 31,
        image_url: "/images/products/prod-ferramentas-2.jpg",
        specs: { Peças: "110 unidades", Aço: "Cromo-Vanádio Cr-V", Encaixes: "1/4 e 1/2 polegada", Garantia: "Vitalícia contra defeito" },
        is_offer: 0,
        is_featured: 1,
        sales_count: 158,
      },
      {
        category_slug: "cabos-e-fios",
        name: "Rolo Cabo Flexível 2,5mm² 750V 100 Metros Cobre Puro",
        slug: "cabo-flexivel-2-5mm-100m",
        sku: "SRT-CAB-001",
        brand: "Prysmian",
        short_description: "Condutor em cobre eletrolítico classe 5 com capa deslizante antichama.",
        description: "Indicado para circuitos de tomadas residenciais e comerciais. Facilidade de passagem em eletrodutos e máxima segurança térmica até 70°C.",
        price: 229.9,
        compare_at_price: 269.0,
        installments_max: 6,
        stock: 74,
        image_url: "/images/products/cat-cabos.jpg",
        specs: { Seção: "2,5 mm²", Comprimento: "100 metros", Tensão: "450/750V", Norma: "NBR NM 247-3" },
        is_offer: 1,
        is_featured: 1,
        sales_count: 340,
      },
      {
        category_slug: "cabos-e-fios",
        name: "Cabo PP Flexível 3x2,5mm² Rolo 50m Isolação Dupla",
        slug: "cabo-pp-3x2-5mm-50m",
        sku: "SRT-CAB-002",
        brand: "Sil Fios",
        short_description: "Alta resistência mecânica para ligações móveis, bombas e equipamentos.",
        description: "Composto por 3 condutores isolados e cobertura externa em PVC flexível resistente a abrasão e umidade.",
        price: 389.0,
        compare_at_price: null,
        installments_max: 8,
        stock: 36,
        image_url: "/images/products/cat-cabos.jpg",
        specs: { Vias: "3 x 2,5 mm²", Comprimento: "50 metros", Tensão: "500V", Flexibilidade: "Classe 5" },
        is_offer: 0,
        is_featured: 0,
        sales_count: 89,
      },
      {
        category_slug: "tubos-e-conexoes",
        name: "Kit Tubos e Conexões Água Fria Soldável 25mm (12 Peças + Adesivo)",
        slug: "kit-tubos-conexoes-25mm",
        sku: "SRT-TUB-001",
        brand: "Tigre",
        short_description: "Joelhos, tês, luvas, registro de esfera compacto e adesivo plástico 175g.",
        description: "Conjunto prático para reformas de banheiros e áreas de serviço com estanqueidade certificada e alta resistência à pressão.",
        price: 118.9,
        compare_at_price: 145.0,
        installments_max: 4,
        stock: 92,
        image_url: "/images/products/cat-tubos.jpg",
        specs: { Bitola: "25 mm (3/4)", Pressão_Serviço: "7,5 kgf/cm²", Material: "PVC Rígido Soldável", Norma: "NBR 5648" },
        is_offer: 1,
        is_featured: 0,
        sales_count: 193,
      },
      {
        category_slug: "tubos-e-conexoes",
        name: "Registro de Esfera Latão Passagem Plena 3/4 Pol.",
        slug: "registro-esfera-latao-3-4",
        sku: "SRT-TUB-002",
        brand: "Sertão Pro",
        short_description: "Corpo forjado em latão niquelado com vedação dupla em PTFE.",
        description: "Bloqueio rápido de água fria ou quente sem perda de carga, ideal para cavaletes, barriletes e ramais principais.",
        price: 54.9,
        compare_at_price: null,
        installments_max: 3,
        stock: 130,
        image_url: "/images/products/cat-tubos.jpg",
        specs: { Rosca: "3/4 BSP Fêmea", Material: "Latão Forjado", Vedação: "PTFE", Temperatura_Máx: "110 °C" },
        is_offer: 0,
        is_featured: 0,
        sales_count: 145,
      },
      {
        category_slug: "produtos-para-casa",
        name: "Conjunto Organizador Fibra Natural & Bandeja Oliva",
        slug: "conjunto-organizador-fibra-bandeja-oliva",
        sku: "SRT-CAS-001",
        brand: "Casa Sertão",
        short_description: "Cesto trançado artesanal + bandeja arquitetônica em aço pintado fosco.",
        description: "Une funcionalidade e textura orgânica para salas, lavabos e closets. Acabamento resistente à umidade com base antiderrapante.",
        price: 189.0,
        compare_at_price: 229.0,
        installments_max: 6,
        stock: 46,
        image_url: "/images/products/cat-casa.jpg",
        specs: { Peças: "1 Cesto Ø34cm + 1 Bandeja 38x24cm", Material: "Fibra Natural e Aço", Cor: "Areia & Verde Oliva", Uso: "Interno" },
        is_offer: 1,
        is_featured: 1,
        sales_count: 162,
      },
      {
        category_slug: "produtos-para-casa",
        name: "Vaso Cerâmico Textura Calcário Fosco 28cm",
        slug: "vaso-ceramico-calcario-fosco-28cm",
        sku: "SRT-CAS-002",
        brand: "Casa Sertão",
        short_description: "Cerâmica queimada em alta temperatura com acabamento mineral fosco.",
        description: "Peça escultural atemporal para aparadores, mesas laterais e estantes de ambientes contemporâneos.",
        price: 129.9,
        compare_at_price: null,
        installments_max: 4,
        stock: 38,
        image_url: "/images/products/cat-casa.jpg",
        specs: { Altura: "28 cm", Material: "Cerâmica Grês", Acabamento: "Fosco Mineral", Impermeável: "Sim" },
        is_offer: 0,
        is_featured: 0,
        sales_count: 84,
      },
      {
        category_slug: "utilidades-domesticas",
        name: "Banqueta Escada Dobrável Carvalho & Aço Escovado 2 Degraus",
        slug: "banqueta-escada-dobravel-carvalho-2-degraus",
        sku: "SRT-UTI-001",
        brand: "Mor Architectural",
        short_description: "Estrutura robusta suporta até 150 kg com degraus antiderrapantes.",
        description: "Praticidade diária com visual elegante que dispensa ser escondida no depósito. Dobra plana em 6 cm para guardar entre armários.",
        price: 299.0,
        compare_at_price: 359.0,
        installments_max: 8,
        stock: 25,
        image_url: "/images/products/cat-utilidades.jpg",
        specs: { Carga_Máxima: "150 kg", Degraus: "2 degraus largos", Material: "Aço Inox e Madeira Carvalho", Altura_aberta: "48 cm" },
        is_offer: 1,
        is_featured: 1,
        sales_count: 171,
      },
      {
        category_slug: "utilidades-domesticas",
        name: "Kit 4 Potes Herméticos Vidro & Tampa Carvalho (1L a 2,4L)",
        slug: "kit-4-potes-hermeticos-tampa-carvalho",
        sku: "SRT-UTI-002",
        brand: "Casa Sertão",
        short_description: "Vedação em silicone alimentício que mantém grãos e mantimentos crocantes.",
        description: "Design modular empilhável para despensas e bancadas organizadas com máxima visibilidade e durabilidade.",
        price: 164.9,
        compare_at_price: null,
        installments_max: 5,
        stock: 54,
        image_url: "/images/products/cat-utilidades.jpg",
        specs: { Capacidades: "1,0L / 1,4L / 1,8L / 2,4L", Material: "Vidro Borossilicato + Madeira", Vedação: "Anel de Silicone", Livre_BPA: "Sim" },
        is_offer: 0,
        is_featured: 0,
        sales_count: 118,
      },
      {
        category_slug: "acabamentos-e-acessorios",
        name: "Fechadura Digital Biométrica Embutir Wifi Preto Grafite",
        slug: "fechadura-digital-biometrica-wifi-grafite",
        sku: "SRT-ACA-001",
        brand: "Intelbras",
        short_description: "Abertura por biometria, senha, tag RFID, app remoto e chave mecânica.",
        description: "Segurança inteligente para portas de madeira ou alumínio (35mm a 60mm). Registro de acessos em tempo real e travamento automático.",
        price: 1189.0,
        compare_at_price: 1449.0,
        installments_max: 12,
        stock: 17,
        image_url: "/images/products/cat-acabamentos.jpg",
        specs: { Métodos: "Biometria, Senha, Tag, App, Chave", Conectividade: "Wi-Fi integrado", Alimentação: "4 pilhas AA + USB-C emergência", Garantia: "2 anos" },
        is_offer: 1,
        is_featured: 1,
        sales_count: 205,
      },
      {
        category_slug: "acabamentos-e-acessorios",
        name: "Kit 6 Puxadores Arquitetônicos Latão Envelhecido 160mm",
        slug: "kit-6-puxadores-latao-160mm",
        sku: "SRT-ACA-002",
        brand: "Sertão Pro",
        short_description: "Usinagem sólida com toque ergonômico para cozinhas e armários planejados.",
        description: "Acabamento escovado resistente a oxidação. Acompanha parafusos M4 de fixação para chapas de 15mm a 22mm.",
        price: 179.9,
        compare_at_price: null,
        installments_max: 6,
        stock: 60,
        image_url: "/images/products/cat-acabamentos.jpg",
        specs: { Entre_furos: "160 mm", Material: "Liga Zamac / Latão", Quantidade: "6 unidades", Acabamento: "Escovado Protegido" },
        is_offer: 0,
        is_featured: 0,
        sales_count: 93,
      },
    ];

    const insertProd = db.prepare(`
      INSERT INTO products (
        category_id, name, slug, sku, brand, short_description, description,
        price, compare_at_price, installments_max, stock, image_url,
        gallery_json, specs_json, is_offer, is_featured, sales_count, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);

    for (const p of products) {
      const catId = catMap.get(p.category_slug);
      if (!catId) continue;
      insertProd.run(
        catId,
        p.name,
        p.slug,
        p.sku,
        p.brand,
        p.short_description,
        p.description,
        p.price,
        p.compare_at_price,
        p.installments_max,
        p.stock,
        p.image_url,
        JSON.stringify([p.image_url]),
        JSON.stringify(p.specs),
        p.is_offer,
        p.is_featured,
        p.sales_count
      );
    }
  }

  // Seed store_settings
  const upsertSetting = db.prepare(`
    INSERT OR IGNORE INTO store_settings (key, value) VALUES (?, ?)
  `);
  for (const [k, v] of Object.entries(DEFAULT_STORE_SETTINGS)) {
    upsertSetting.run(k, String(v));
  }

  // Seed initial admin user
  const adminCount = db.prepare("SELECT COUNT(*) as count FROM admin_users").get() as {
    count: number;
  };
  if (adminCount.count === 0) {
    const email = process.env.ADMIN_INITIAL_EMAIL || "admin@sertao.com.br";
    const password = process.env.ADMIN_INITIAL_PASSWORD || "Sertao@2026";
    db.prepare(`
      INSERT INTO admin_users (name, email, password_hash, role)
      VALUES (?, ?, ?, 'admin')
    `).run("Administrador Sertão", email.toLowerCase(), hashPassword(password));
  }
}

export function getDb(): DatabaseSync {
  if (globalForDb.__sertaoDb) {
    return globalForDb.__sertaoDb;
  }
  const dbPath = getDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  initializeSchema(db);
  seedDatabase(db);
  globalForDb.__sertaoDb = db;
  return db;
}

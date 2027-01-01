import type { TuwaLocale } from '@tuwaio/docs-ui/locale';

/**
 * The titles and descriptions for search engines of the pages that have no MDX file, in the languages of the URLs. They stay out
 * of the dictionaries, which reach the browser and hold only what the page shows.
 */
export const PAGE_METADATA: Partial<Record<TuwaLocale, Record<string, { title: string; description: string }>>> = {
  uk: {
    '/': {
      title: 'TUWA Docs Hub: Quasar Payments і пакети для EVM та Solana',
      description:
        'Документація TUWA Quasar Payments, бекенда Quasar (керована хмара або Community Edition на власних серверах) і пакетів TUWA: SIWX, Orbit, Satellite, Pulsar, Nova й TUWA SDK.',
    },
    '/payments': {
      title: 'Документація TUWA Quasar Payments: рахунки, оплата, SDK і вебхуки',
      description:
        'Як проходить платіж у TUWA Quasar Payments і з чого почати: посилання на оплату, компонент Nova Payments, SDK і вебхуки. Лише документація, у продакшні ще не працює.',
    },
    '/comparisons/payments': {
      title: 'TUWA Quasar Payments поруч із BTCPay Server, BitPay і Stripe',
      description:
        'TUWA Quasar Payments (у продакшні ще не працює) поруч із BTCPay Server, BitPay, CoinGate, Stripe та ще шістьма: ціна, документи й мережі, з джерелами.',
    },
    '/comparisons': {
      title: 'TUWA порівняно з RainbowKit, Privy, Dynamic, thirdweb та іншими',
      description:
        'Як TUWA порівнюється з RainbowKit, ConnectKit, AppKit, Privy, Dynamic, thirdweb, Alchemy і The Graph за контролем над ключами, відкритістю та вартістю, з джерелами.',
    },
    '/configurator': {
      title: 'Конфігуратор стеку: підключіть TUWA до свого застосунку',
      description:
        'Виберіть Next.js, Vite або Vanilla TS, EVM або Solana, Nova UI або headless, SIWX і TUWA Quasar: отримайте команду встановлення, файли налаштування та стартовий шаблон.',
    },
    '/playground': {
      title: 'Інтерактивна пісочниця Web3',
      description:
        'Імітуйте підключення гаманців, порівнюйте headless-хуки з Nova UI Kit і дивіться відстеження транзакцій у реальному часі.',
    },
    '/policies': {
      title: 'Політики TUWA: умови, конфіденційність та інше',
      description:
        'Умови та політики екосистеми TUWA: вебсайти й документація, TUWA Quasar Cloud, Quasar Community Edition та пакети з відкритим кодом, з офіційними PDF.',
    },
  },
  'zh-CN': {
    '/': {
      title: 'TUWA Docs Hub：Quasar Payments 与 EVM、Solana 软件包',
      description:
        'TUWA Quasar Payments、Quasar 后端（托管云或自部署的 Community Edition）以及 TUWA 软件包的文档：SIWX、Orbit、Satellite、Pulsar、Nova 与 TUWA SDK。',
    },
    '/payments': {
      title: 'TUWA Quasar Payments 文档：发票、结账、SDK 与 Webhook',
      description:
        'TUWA Quasar Payments 的付款流程以及从哪里开始：付款链接、Nova Payments 组件、服务器 SDK 与 Webhook。仅为文档，尚未在生产环境上线。',
    },
    '/comparisons/payments': {
      title: 'TUWA Quasar Payments 与 BTCPay Server、BitPay、Stripe 的对比',
      description:
        '将尚未在生产环境上线的 TUWA Quasar Payments 与 BTCPay Server、BitPay、CoinGate、Stripe 等十款产品对比：价格、单据与网络，并附来源。',
    },
    '/comparisons': {
      title: 'TUWA 与 RainbowKit、Privy、Dynamic、thirdweb 等的对比',
      description:
        'TUWA 与 RainbowKit、ConnectKit、AppKit、Privy、Dynamic、thirdweb、Alchemy 和 The Graph 在托管方式、开放性和成本方面的对比,并附来源。',
    },
    '/configurator': {
      title: '技术栈配置器:在您的应用中配置 TUWA',
      description:
        '选择 Next.js、Vite 或 Vanilla TS,EVM 或 Solana,Nova UI 或 Headless,以及 SIWX 和 TUWA Quasar:获取安装命令、配置文件和入门模板。',
    },
    '/playground': {
      title: '交互式 Web3 演练场',
      description: '模拟钱包连接,对比 Headless Hooks 与 Nova UI Kit,并预览实时交易追踪。',
    },
    '/policies': {
      title: 'TUWA 政策:条款、隐私及其他',
      description:
        'TUWA 生态系统的条款和政策:网站与文档、TUWA Quasar Cloud、Quasar Community Edition 和开源软件包,并附官方 PDF。',
    },
  },
};

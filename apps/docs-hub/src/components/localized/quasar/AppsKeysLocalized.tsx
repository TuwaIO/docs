'use client';

import { Callout } from 'nextra/components';

import { PaymentsNotLive } from '@/components/PaymentsNotLive';
import type { Locale } from '@/i18n';
import { useMDXComponents } from '@/mdx-components';

import { CodeSnippet } from '../CodeSnippet';

export function AppsKeysLocalized({ locale }: { locale: Locale }) {
  const mdx = useMDXComponents();
  const H1 = mdx.h1 ?? 'h1';
  const H2 = mdx.h2 ?? 'h2';
  const P = mdx.p ?? 'p';
  const Ul = mdx.ul ?? 'ul';
  const Li = mdx.li ?? 'li';
  const Hr = mdx.hr ?? 'hr';
  const A = mdx.a ?? 'a';
  const Code = mdx.code ?? 'code';
  const Table = mdx.table ?? 'table';
  const Th = mdx.th ?? 'th';
  const Tr = mdx.tr ?? 'tr';
  const Td = mdx.td ?? 'td';

  if (locale === 'uk') {
    return (
      <>
        <H1>Застосунки та ключі (Apps & Keys)</H1>
        <P>
          Кожна інтеграція з TUWA Quasar починається зі створення <strong>застосунку (App)</strong>: саме він володіє
          синхронізованими транзакціями, точками підключення вебхуків та API-ключами. У Quasar Cloud застосунок належить
          організації (до 10 застосунків на кожну); версія Community Edition використовує єдиний робочий простір.
        </P>
        <Hr />
        <H2 id="create-an-app">🛠️ Створення застосунку</H2>
        <P>
          У <A href="https://quasar.tuwa.io/">панелі керування Quasar</A> (або в панелі <Code>/admin</Code> вашої
          власної ноди) відкрийте розділ <strong>Застосунки</strong> та натисніть «Створити застосунок». Виберіть
          середовище (<strong>environment</strong>):
        </P>
        <Ul>
          <Li>
            <strong>Live</strong> — для реального продакшн-трафіку. Ключі мають префікси <Code>sk_live_</Code> та{' '}
            <Code>pk_live_</Code>.
          </Li>
          <Li>
            <strong>Test</strong> — для розробки та тестування. Ключі починаються з <Code>sk_test_</Code> та{' '}
            <Code>pk_test_</Code>, а вартість синхронізації транзакцій удвічі менша, ніж у Live (дивіться{' '}
            <A href="/quasar/quotas-and-limits">Квоти та ліміти</A>).
          </Li>
        </Ul>
        <P>Обидва середовища відстежують транзакції за абсолютно однаковими алгоритмами та правилами консенсусу.</P>
        <Hr />
        <H2 id="secret-key-and-public-key">🔑 Секретний та публічний ключі</H2>
        <Table>
          <thead>
            <Tr>
              <Th>Тип ключа</Th>
              <Th>Префікс</Th>
              <Th>Заголовок HTTP</Th>
              <Th>Дозволені операції</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>
                <strong>Secret key</strong>
              </Td>
              <Td>
                <Code>sk_live_</Code>, <Code>sk_test_</Code>
              </Td>
              <Td>
                <Code>x-tuwa-secret-key</Code>
              </Td>
              <Td>Усі ендпоінти: синхронізація транзакцій і читання історії</Td>
            </Tr>
            <Tr>
              <Td>
                <strong>Public key</strong>
              </Td>
              <Td>
                <Code>pk_live_</Code>, <Code>pk_test_</Code>
              </Td>
              <Td>
                <Code>x-tuwa-public-key</Code>
              </Td>
              <Td>
                Тільки безпечні read-only запити без доступу до персональних даних (наприклад,{' '}
                <Code>GET /v1/engine/test-ping</Code>)
              </Td>
            </Tr>
          </tbody>
        </Table>
        <Ul>
          <Li>
            <strong>Зберігайте секретний ключ виключно на бекенді</strong> (змінна оточення, Next.js Server Action, API
            Route). Будь-хто, хто заволодіє секретним ключем, зможе синхронізувати транзакції від імені вашого
            застосунку та витрачати його квоту. Пакет <Code>@tuwaio/quasar-sdk</Code> передає заголовок автоматично:
          </Li>
        </Ul>
        <CodeSnippet index={0} />
        <Ul>
          <Li>
            <strong>Публічний ключ призначений лише для читання</strong> і не надає доступу до даних ваших користувачів:
            будь-який <Code>POST</Code>-запит або запит історії з публічним ключем відхиляється зі статусом{' '}
            <Code>403 Forbidden</Code>. Читайте історію транзакцій на власному сервері за допомогою секретного ключа і
            показуйте користувачеві лише операції його власного верифікованого гаманця (перевіряйте сесію SIWX перед
            запитом).
          </Li>
          <Li>
            <strong>Безпечне збереження:</strong> Quasar зберігає секретні ключі у зашифрованому вигляді та шукає їх за
            криптографічним хешем SHA-256. Перегляд ключа в панелі керування вимагає введення пароля (та коду 2FA, якщо
            його ввімкнено).
          </Li>
          <Li>
            <strong>Ротація ключів:</strong> оновлення (рол) секретного ключа в налаштуваннях застосунку миттєво генерує
            новий ключ і блокує старий. Одразу після цього оновіть змінні оточення на вашому продакшн-сервері.
          </Li>
        </Ul>
        <Hr />
        <H2 id="app-settings-that-restrict-requests">🛡️ Налаштування безпеки та фільтрації</H2>
        <Table>
          <thead>
            <Tr>
              <Th>Параметр</Th>
              <Th>Ефект і поведінка</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>
                <strong>Active</strong>
              </Td>
              <Td>
                Вимкнений застосунок миттєво відхиляє будь-які вхідні запити до API зі статусом{' '}
                <Code>403 Forbidden</Code>.
              </Td>
            </Tr>
            <Tr>
              <Td>
                <strong>IP allowlist</strong>
              </Td>
              <Td>
                Якщо список не порожній, дозволяються лише запити з указаних IP-адрес (решта отримують <Code>403</Code>
                ).
              </Td>
            </Tr>
            <Tr>
              <Td>
                <strong>Domain allowlist</strong>
              </Td>
              <Td>
                Якщо список не порожній, запит із вебсайту має надходити з одного з цих доменів (інакше <Code>403</Code>
                ). Запит із секретним ключем без заголовків <Code>Origin</Code> і <Code>Referer</Code>, наприклад із
                вашого сервера, проходить без цієї перевірки. Публічному ключу завжди потрібен дозволений сайт.
              </Td>
            </Tr>
          </tbody>
        </Table>
        <P>
          У налаштуваннях застосунку також вказуються ваші власні провайдери RPC та ключі (Alchemy, QuickNode, Pimlico)
          для механізмів трекінгу. Quasar зберігає їх у зашифрованому вигляді та блокує будь-які приватні та loopback
          адреси вузлів.
        </P>
        <Callout type="important">
          <strong>У Quasar Cloud додайте RPC-провайдер перед початком синхронізації:</strong> RPC-ендпоінт для кожної
          мережі, ключ Alchemy або ключ QuickNode. Хмарна версія відстежує операції виключно через провайдери вашого
          застосунку (ERC-4337 через Pimlico/bundler). Транзакція в мережі, для якої у застосунку немає налаштованого
          провайдера, буде відхилена з помилкою <Code>422 Unprocessable Entity</Code> без збереження в базі. Спільнотна
          версія (Community Edition) додатково підтримує глобальні резервні RPC оператора та відстеження операцій Safe.
        </Callout>
        <Hr />
        <H2 id="networks-a-payment-method-needs">🌐 Мережі, потрібні способу оплати</H2>
        <PaymentsNotLive locale="uk" />
        <P>
          Quasar читає платіж у мережі способу оплати, а ціну активу — з{' '}
          <A href="https://docs.chain.link/data-feeds">фіда Chainlink</A>, який може бути в іншій мережі. Для рахунку в
          EUR потрібен ще й курс EUR/USD, а його фід може бути в третій мережі. Для кожної з цих мереж застосунку
          потрібен RPC-провайдер:
        </P>
        <Table>
          <thead>
            <Tr>
              <Th>Спосіб оплати</Th>
              <Th>Де читається ціна</Th>
              <Th>Що ще потрібно для рахунку в EUR</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>Усі в Ethereum, Base, Arbitrum One, OP Mainnet, Polygon, BNB Smart Chain і Sepolia</Td>
              <Td>У тій самій мережі</Td>
              <Td>Нічого</Td>
            </Tr>
            <Tr>
              <Td>USDC, USDT, EURC і PYUSD у Solana</Td>
              <Td>Ethereum</Td>
              <Td>Нічого</Td>
            </Tr>
            <Tr>
              <Td>SOL у Solana</Td>
              <Td>Polygon</Td>
              <Td>Ethereum</Td>
            </Tr>
            <Tr>
              <Td>USDC і ETH у Base Sepolia</Td>
              <Td>У тій самій мережі</Td>
              <Td>Sepolia</Td>
            </Tr>
            <Tr>
              <Td>USDC у Solana Devnet</Td>
              <Td>Sepolia</Td>
              <Td>Нічого</Td>
            </Tr>
            <Tr>
              <Td>SOL у Solana Devnet</Td>
              <Td>Polygon</Td>
              <Td>Sepolia</Td>
            </Tr>
          </tbody>
        </Table>
        <P>
          Ціну токена, який ви додали самі, Quasar бере з указаного вами фіда. Фід токена EVM міститься в мережі самого
          токена, а для токена в Solana мережу фіда вибираєте ви.
        </P>
        <P>
          Ключ Alchemy читає всі ці мережі, якщо їх{' '}
          <A href="https://www.alchemy.com/docs/create-an-api-key">увімкнено для нього в Alchemy</A>. Якщо у вас власні
          RPC-ендпоінти, додайте окремий для кожної мережі.
        </P>
        <P>
          Від провайдера залежить і те, як швидко знайдеться платіж, про який сторінка не встигла повідомити. Якщо
          покупець платить токеном у мережі EVM і закриває сторінку до відповіді гаманця, Quasar сам шукає цей платіж у
          мережі протягом доби після того, як ціна перестане діяти. Quasar зазвичай знаходить платіж за кілька хвилин,
          якщо у вас платний тариф QuickNode або ключ Alchemy. У мережі зі швидкими блоками пошук може тривати кілька
          годин, якщо провайдер читає журнал подій лише по кілька блоків за раз і не має індексу переказів, як{' '}
          <A href="https://www.quicknode.com/docs/ethereum/eth_getLogs">безкоштовний пробний тариф QuickNode</A>.
        </P>
        <P>
          Від провайдера залежить і те, чи зможе Quasar сам зарахувати оплату монетою мережі EVM (ETH, POL або BNB).
          Деякі гаманці, наприклад MetaMask зі смарт-акаунтом, надсилають монету через контракт, і з самої транзакції не
          видно, хто заплатив. Безкоштовного ключа Alchemy досить, щоб Quasar знайшов відправника в більшості основних
          мереж і в Sepolia, але не в Base Sepolia. Публічні ендпоінти зазвичай відправника не показують, і тоді рахунок
          чекає на ваше рішення (<Code>invoice.needs_review</Code>). Гроші на той час уже у вас: перевірте транзакцію в
          оглядачі блоків і прийміть платіж, якщо його надіслав ваш покупець. Повернути його через Quasar не можна, бо
          відправник невідомий. Оплат токенами це не стосується.
        </P>
        <P>
          Поки застосунок не має провайдера для мережі платежу або мережі ціни, цей спосіб не пропонується під час
          оформлення оплати. Якщо бракує лише мережі курсу EUR/USD, його не буде тільки в рахунках у EUR. Яку мережу
          додати, видно на сторінці <strong>Способи оплати</strong> застосунку. Ваш сервер отримує ту саму причину в
          полі <Code>notOffered</Code> кожного способу, тож ваша власна сторінка оплати теж може не показувати такі
          способи:
        </P>
        <CodeSnippet index={1} />
        <P>
          <strong>Перевірка QR-коду з Phantom.</strong> У режимі Testnet Mode сканер Phantom може не розпізнати токен у
          Solana Devnet, наприклад USDC. Щоб заплатити там із Phantom, відкрийте посилання на оплату в браузері його
          застосунку. На оплату в SOL у Solana Devnet і на оплати в основній мережі це не впливає.
        </P>
        <Hr />
        <H2 id="isolation-between-apps">🏢 Сувора ізоляція між застосунками</H2>
        <P>
          Quasar ідентифікує застосунок за ключем у кожному запиті та взаємодіє виключно з транзакціями цього
          конкретного застосунку: історія одного застосунку ніколи не містить транзакцій іншого, навіть якщо вони
          належать до однієї організації. Доставка вебхуків додатково валідується за ідентифікаторами організації та
          застосунку перед кожною відправкою.
        </P>
      </>
    );
  }

  // zh-CN
  return (
    <>
      <H1>应用与密钥管理 (Apps & Keys)</H1>
      <P>
        与 TUWA Quasar 的每一次系统集成均以 <strong>应用 (App)</strong>{' '}
        为边界起点：应用独立拥有所有已同步的链上交易、Webhook 终端配置和 API 凭据。在 Quasar Cloud
        中，每个组织最多可创建 10 个应用；开源的 Community Edition 则提供统一的单租户工作区。
      </P>
      <Hr />
      <H2 id="create-an-app">🛠️ 创建与配置应用</H2>
      <P>
        登录 <A href="https://quasar.tuwa.io/">Quasar 开发者控制台</A>（或私有节点的 <Code>/admin</Code> 后台），进入{' '}
        <strong>Apps</strong> 面板点击新建。选择对应的运行环境 (<strong>environment</strong>)：
      </P>
      <Ul>
        <Li>
          <strong>Live (生产环境)</strong>：承接真实主网业务流量，API 密钥前缀为 <Code>sk_live_</Code> 与{' '}
          <Code>pk_live_</Code>。
        </Li>
        <Li>
          <strong>Test (测试环境)</strong>：用于日常开发调试与测试网集成，密钥前缀为 <Code>sk_test_</Code> 与{' '}
          <Code>pk_test_</Code>，同步交易所消耗的配额费率仅为生产环境的一半（详情参见{' '}
          <A href="/quasar/quotas-and-limits">配额与速率限制</A>）。
        </Li>
      </Ul>
      <P>两种环境在交易状态机计算、确定性终态确认和 Webhook 调度逻辑上完全一致。</P>
      <Hr />
      <H2 id="secret-key-and-public-key">🔑 Secret Key 与 Public Key 的职责边界</H2>
      <Table>
        <thead>
          <Tr>
            <Th>密钥类型</Th>
            <Th>识别前缀</Th>
            <Th>HTTP 请求头</Th>
            <Th>接口访问权限</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>
              <strong>Secret key (服务端密钥)</strong>
            </Td>
            <Td>
              <Code>sk_live_</Code>, <Code>sk_test_</Code>
            </Td>
            <Td>
              <Code>x-tuwa-secret-key</Code>
            </Td>
            <Td>所有接口：同步交易和读取历史记录</Td>
          </Tr>
          <Tr>
            <Td>
              <strong>Public key (可公开密钥)</strong>
            </Td>
            <Td>
              <Code>pk_live_</Code>, <Code>pk_test_</Code>
            </Td>
            <Td>
              <Code>x-tuwa-public-key</Code>
            </Td>
            <Td>
              严格只读，仅允许不涉及用户隐私的连通性探测接口（如 <Code>GET /v1/engine/test-ping</Code>）
            </Td>
          </Tr>
        </tbody>
      </Table>
      <Ul>
        <Li>
          <strong>务必将 Secret Key 保留在后端安全环境</strong>（环境变量、Next.js Server Action、API Route
          或微服务配置中心）。任何持有该密钥的客户端均可向您的应用注入交易并消耗账户配额。官方{' '}
          <Code>@tuwaio/quasar-sdk</Code> 会自动封装鉴权头：
        </Li>
      </Ul>
      <CodeSnippet index={0} />
      <Ul>
        <Li>
          <strong>Public Key 具备严格防泄露保护</strong>，无法读取任何用户的链上数据：携带 Public Key 发起的{' '}
          <Code>POST</Code> 写入或历史记录读取均会被 API 返回 <Code>403 Forbidden</Code> 拦截。请务必在自有后端使用
          Secret Key 查询数据，并严格比对 SIWX 会话仅向用户呈现其已签名的钱包历史。
        </Li>
        <Li>
          <strong>加密存储与哈希检索：</strong>Quasar 对 Secret Key 加密存储，并通过其 SHA-256
          哈希进行查找。在控制台查看密钥明文需要输入账户密码（如已启用 2FA，还需输入验证码）。
        </Li>
        <Li>
          <strong>密钥紧急轮换 (Key Rolling)：</strong>
          在应用设置中点击轮换密钥将立即废弃旧密钥并派发新凭证。请在轮换后第一时间更新生产服务配置。
        </Li>
      </Ul>
      <Hr />
      <H2 id="app-settings-that-restrict-requests">🛡️ 应用访问策略与安全防御</H2>
      <Table>
        <thead>
          <Tr>
            <Th>防御配置</Th>
            <Th>防护机制与阻断行为</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>
              <strong>Active (激活状态)</strong>
            </Td>
            <Td>
              一旦禁用该应用，所有携带该应用密钥的 API 请求将立即被拒绝并返回 <Code>403 Forbidden</Code>。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <strong>IP allowlist (IP 白名单)</strong>
            </Td>
            <Td>
              启用后仅接收来自指定白名单 IP 地址的 API 调用，未授权来源直接阻断并返回 <Code>403</Code>。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <strong>Domain allowlist (域名白名单)</strong>
            </Td>
            <Td>
              列表不为空时，来自网站的请求必须出自其中一个域名（否则返回 <Code>403</Code>）。使用 Secret Key 且不带{' '}
              <Code>Origin</Code> 和 <Code>Referer</Code> 头部的请求（例如来自您的服务器）不做此项检查。Public Key
              始终需要来自允许的网站。
            </Td>
          </Tr>
        </tbody>
      </Table>
      <P>
        此外，应用设置中还用于登记您的链端 RPC 节点及第三方服务商凭据 (Alchemy, QuickNode, Pimlico)。Quasar
        实施强加密存储，并在建立连接时严格拦截内网及本地回环 (loopback) 目标。
      </P>
      <Callout type="important">
        <strong>在 Quasar Cloud 中，必须先配置 RPC 提供商再同步交易：</strong>
        为您启用的链配置专用 RPC 节点或填入 Alchemy/QuickNode Key。云端引擎完全通过应用自身配置的节点拉取确认；ERC-4337
        需要 Pimlico Bundler 凭证。如未配置链端提供商，API 将以 <Code>422 Unprocessable Entity</Code>{' '}
        拒绝同步且不存库。自建的 Community Edition 支持运营商全局兜底 RPC 及 Safe 多签同步。
      </Callout>
      <Hr />
      <H2 id="networks-a-payment-method-needs">🌐 付款方式所需的网络</H2>
      <PaymentsNotLive locale="zh-CN" />
      <P>
        Quasar 在付款方式所在的网络上读取付款，并从 <A href="https://docs.chain.link/data-feeds">Chainlink 价格源</A>
        读取资产的价格，价格源可能位于另一个网络。EUR 发票还需要 EUR/USD
        汇率，其价格源可能又在第三个网络上。应用需要为其中每个网络配置 RPC 提供商：
      </P>
      <Table>
        <thead>
          <Tr>
            <Th>付款方式</Th>
            <Th>读取价格的网络</Th>
            <Th>EUR 发票还需要</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>Ethereum、Base、Arbitrum One、OP Mainnet、Polygon、BNB Smart Chain 和 Sepolia 上的所有付款方式</Td>
            <Td>同一网络</Td>
            <Td>无</Td>
          </Tr>
          <Tr>
            <Td>Solana 上的 USDC、USDT、EURC 和 PYUSD</Td>
            <Td>Ethereum</Td>
            <Td>无</Td>
          </Tr>
          <Tr>
            <Td>Solana 上的 SOL</Td>
            <Td>Polygon</Td>
            <Td>Ethereum</Td>
          </Tr>
          <Tr>
            <Td>Base Sepolia 上的 USDC 和 ETH</Td>
            <Td>同一网络</Td>
            <Td>Sepolia</Td>
          </Tr>
          <Tr>
            <Td>Solana Devnet 上的 USDC</Td>
            <Td>Sepolia</Td>
            <Td>无</Td>
          </Tr>
          <Tr>
            <Td>Solana Devnet 上的 SOL</Td>
            <Td>Polygon</Td>
            <Td>Sepolia</Td>
          </Tr>
        </tbody>
      </Table>
      <P>
        您自行添加的代币按您为其指定的价格源定价。EVM 代币的价格源位于代币所在的网络；对于 Solana
        代币，价格源所在的网络由您选择。
      </P>
      <P>
        一个 Alchemy 密钥即可读取所有这些网络，前提是这些网络
        <A href="https://www.alchemy.com/docs/create-an-api-key">已在 Alchemy 中为该密钥启用</A>。如果使用自己的 RPC
        端点，请为每个网络各添加一个。
      </P>
      <P>
        当页面无法上报付款时，多久能找到这笔付款也取决于提供商。如果买方在 EVM
        网络上以代币付款，并在钱包返回结果之前关闭了页面，Quasar
        会在价格失效后自行在网络上查找这笔付款，最长持续一天。使用 QuickNode 付费套餐或 Alchemy
        密钥时，通常几分钟内即可找到。如果提供商每次只能读取几个区块的事件日志，且没有转账索引（例如{' '}
        <A href="https://www.quicknode.com/docs/ethereum/eth_getLogs">QuickNode 免费试用</A>
        ），在出块较快的网络上可能需要几个小时。
      </P>
      <P>
        提供商还决定 Quasar 能否自行为 EVM 网络原生币（ETH、POL 或 BNB）的付款入账。有些钱包（例如使用智能账户的
        MetaMask）通过合约发送原生币，仅从交易本身看不出付款方是谁。在大多数主网和 Sepolia 上，免费的 Alchemy
        密钥就足以让 Quasar 找到发送方，但在 Base Sepolia 上不行。公共端点通常不显示发送方，此时发票会等待您的决定（
        <Code>invoice.needs_review</Code>
        ）。这时款项已经到账：请在区块浏览器中核查该交易，确认是您买方的付款后再接受。由于发送方未知，这笔付款无法通过
        Quasar 退款。代币付款不受影响。
      </P>
      <P>
        只要应用缺少付款所在网络或价格所在网络的提供商，结账时就不会提供该付款方式。如果只缺少 EUR/USD
        汇率所在的网络，则仅 EUR 发票不提供该方式。应用的<strong>付款方式</strong>
        页面会指出需要添加的网络。您的服务器可以从每种付款方式的 <Code>notOffered</Code>{' '}
        中读到同样的原因，因此您自建的收银页也可以不显示这些付款方式：
      </P>
      <CodeSnippet index={1} />
      <P>
        <strong>使用 Phantom 测试二维码：</strong>在 Testnet Mode 下，Phantom 的扫码功能可能无法识别 Solana Devnet
        上的代币，例如 USDC。如需在该网络上使用 Phantom 付款，请在其应用的内置浏览器中打开付款链接。Solana Devnet 上的
        SOL 付款和主网上的付款不受影响。
      </P>
      <Hr />
      <H2 id="isolation-between-apps">🏢 应用间多租户严格隔离</H2>
      <P>
        Quasar
        根据每个请求的密钥确定所属应用，只读取和写入该应用的交易：即使在同一组织内，一个应用的历史记录也不会包含另一个应用的交易。Webhook
        投递在发送前会核对端点所属的组织和应用。
      </P>
    </>
  );
}

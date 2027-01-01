'use client';

import { Callout } from 'nextra/components';

import { PaymentsNotLive } from '@/components/PaymentsNotLive';
import type { Locale } from '@/i18n';
import { useMDXComponents } from '@/mdx-components';

import { CodeSnippet } from '../CodeSnippet';

export function SelfHostingLocalized({ locale }: { locale: Locale }) {
  const mdx = useMDXComponents();
  const H1 = mdx.h1 ?? 'h1';
  const H2 = mdx.h2 ?? 'h2';
  const P = mdx.p ?? 'p';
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
        <H1>Self-hosting (власне розміщення)</H1>
        <P>
          <strong>TUWA Quasar Community Edition</strong> — це версія Quasar під ліцензією Apache-2.0, опублікована в{' '}
          <A href="https://github.com/TuwaIO/quasar-community">TuwaIO/quasar-community</A> з Docker-образами на GHCR.
          Вона запускає те саме ядро відстеження транзакцій і той самий API, що й Quasar Cloud, але для одного
          оператора: дивіться <A href="/quasar#quasar-cloud-and-quasar-community">Quasar Cloud та Quasar Community</A>{' '}
          щодо відмінностей. Запустити її може кожен, зокрема там, де TUWA не пропонує Quasar Cloud; діє право вашої
          країни.
        </P>
        <P>Налаштування детально задокументовано в репозиторії; нижче наведено прямі посилання:</P>
        <Table>
          <thead>
            <Tr>
              <Th>Посібник</Th>
              <Th>Зміст</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>
                <A href="https://github.com/TuwaIO/quasar-community#readme">README</A>
              </Td>
              <Td>Що входить до редакції, структура монорепозиторію, швидкий старт за 5 хвилин та робочі ліміти.</Td>
            </Tr>
            <Tr>
              <Td>
                <A href="https://github.com/TuwaIO/quasar-community/blob/main/docs/QUICKSTART_LOCAL.md">
                  Локальний швидкий старт
                </A>
              </Td>
              <Td>Змінні оточення, профіль Docker Compose для однієї ноди, сідування бази та перший вхід.</Td>
            </Tr>
            <Tr>
              <Td>
                <A href="https://github.com/TuwaIO/quasar-community/blob/main/docs/PRODUCTION_DEPLOY.md">
                  Розгортання в продакшні
                </A>
              </Td>
              <Td>Профіль для продакшну: Postgres (standby за бажанням), кластер Redis, PgBouncer, WAL-G, Traefik.</Td>
            </Tr>
            <Tr>
              <Td>
                <A href="https://github.com/TuwaIO/quasar-community/blob/main/docs/CICD_SETUP.md">Налаштування CI/CD</A>
              </Td>
              <Td>Розгортання вашого форку за допомогою вбудованого GitHub Actions workflow.</Td>
            </Tr>
            <Tr>
              <Td>
                <A href="https://github.com/TuwaIO/quasar-community/blob/main/docs/SEEDING.md">Сідування даних</A>
              </Td>
              <Td>Які сутності створює сідування та як перезапустити його для скидання чи тестів.</Td>
            </Tr>
          </tbody>
        </Table>
        <Callout type="info">
          Публічне прев&apos;ю на базі актуальної гілки доступне за адресою{' '}
          <A href="https://community-stg.tuwa.io">community-stg.tuwa.io</A>. Воно використовується виключно для
          демонстрації розробки і не є стабільним продакшн-сервісом.
        </Callout>
        <Hr />
        <H2 id="point-the-sdk-at-your-node">🔌 Спрямування SDK на вашу власну ноду</H2>
        <P>
          Увесь клієнтський та серверний код залишається незмінним: створіть застосунок у панелі <Code>/admin</Code>{' '}
          вашої ноди, скопіюйте секретний ключ і передайте URL вашого API у конфігурацію:
        </P>
        <CodeSnippet index={0} />
        <P>
          Передайте цей самий URL у функцію <Code>preFlightTxCheck(url)</Code> з пакета{' '}
          <Code>@tuwaio/quasar-sdk/react</Code> у браузері, а також у релей вебхуків за допомогою команди{' '}
          <Code>npx @tuwaio/quasar-sdk listen --api-url &lt;url&gt;</Code> (або через змінну{' '}
          <Code>QUASAR_BASE_URL</Code> у <Code>.env</Code>).
        </P>
        <P>
          Щоб перенести організацію з Quasar Cloud разом із ключами, секретами вебхуків та історією транзакцій, дивіться{' '}
          <A href="/quasar/migrate-to-community">Перенесення з Quasar Cloud у Community Edition</A>.
        </P>
        <Hr />
        <H2 id="rpc-providers-for-payments">🔗 RPC-провайдери для платежів</H2>
        <PaymentsNotLive locale="uk" />
        <P>
          Щоб приймати оплату монетою мережі EVM (ETH, POL або BNB), додайте ключ Alchemy до застосунку або до всієї
          ноди. У більшості основних мереж досить безкоштовного. Деякі гаманці, наприклад MetaMask зі смарт-акаунтом,
          надсилають монету через контракт, а публічні ендпоінти зазвичай не показують, хто заплатив. Тоді рахунок
          чекає, доки ви перевірите платіж і приймете його в панелі <Code>/admin</Code>. Гроші на той час уже у вас, а
          оплат токенами, як-от USDC і USDT, це не стосується.
        </P>
        <P>
          Які мережі читає ваш застосунок і як ще вибір провайдера впливає на оплату, описано в розділі{' '}
          <A href="/quasar/apps-and-keys#networks-a-payment-method-needs">Мережі, потрібні способу оплати</A>.
        </P>
        <Hr />
        <H2 id="who-is-responsible">⚖️ Хто за що відповідає</H2>
        <P>
          <em>Цей розділ — загальна інформація, а не юридична консультація.</em>
        </P>
        <P>
          TUWA розробляє та публікує Quasar Community Edition під ліцензією Apache-2.0, на умовах «як є» і без гарантій.
          TUWA не експлуатує вашу ноду й не має до неї доступу, хіба що ви замовите в TUWA роботи з нею за окремим
          договором. Нода не надсилає TUWA жодних даних. Ноду експлуатуєте ви: ви відповідаєте за дані, які вона
          обробляє, і за сервіси, якими вона користується, і самі з&apos;ясовуєте з юристом, чи можете приймати
          криптоактиви у своїй країні та в країнах своїх покупців. Платежі надходять безпосередньо на ваші гаманці, і ні
          TUWA, ні нода не отримують і не зберігають жодних коштів. Докладніше — у{' '}
          <A href="https://github.com/TuwaIO/quasar-community#8-who-is-responsible">README</A>.
        </P>
      </>
    );
  }

  // zh-CN
  return (
    <>
      <H1>Self-Hosting (私有化部署)</H1>
      <P>
        <strong>TUWA Quasar Community Edition</strong> 是基于 Apache-2.0 许可证开源的 Quasar 版本，代码发布在{' '}
        <A href="https://github.com/TuwaIO/quasar-community">TuwaIO/quasar-community</A>，并在 GHCR
        提供官方容器镜像。它运行与 Quasar Cloud 完全相同的链上追踪引擎和 API，专为单租户自建节点打造：详情参见{' '}
        <A href="/quasar#quasar-cloud-and-quasar-community">Quasar Cloud 与 Quasar Community 的区别</A>
        。任何人都可以运行它，包括在 TUWA 不提供 Quasar Cloud 的国家和地区；适用您所在国家或地区的法律。
      </P>
      <P>详细的部署说明位于代码仓库中，核心指南如下：</P>
      <Table>
        <thead>
          <Tr>
            <Th>指南文档</Th>
            <Th>核心内容</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>
              <A href="https://github.com/TuwaIO/quasar-community#readme">README</A>
            </Td>
            <Td>Community Edition 所含组件、仓库代码结构、5 分钟本地快速上手以及工作区配额设置。</Td>
          </Tr>
          <Tr>
            <Td>
              <A href="https://github.com/TuwaIO/quasar-community/blob/main/docs/QUICKSTART_LOCAL.md">本地快速启动</A>
            </Td>
            <Td>环境变量配置、单节点 Docker Compose 配置文件、初始数据填充 (Seed) 与首次管理员登录。</Td>
          </Tr>
          <Tr>
            <Td>
              <A href="https://github.com/TuwaIO/quasar-community/blob/main/docs/PRODUCTION_DEPLOY.md">生产环境部署</A>
            </Td>
            <Td>生产环境配置：PostgreSQL（备库可选）、Redis 集群、PgBouncer、WAL-G 归档与 Traefik 反向代理。</Td>
          </Tr>
          <Tr>
            <Td>
              <A href="https://github.com/TuwaIO/quasar-community/blob/main/docs/CICD_SETUP.md">CI/CD 自动化部署</A>
            </Td>
            <Td>通过仓库自带的 GitHub Actions 流水线自动化构建与发布您的定制 Fork 镜像。</Td>
          </Tr>
          <Tr>
            <Td>
              <A href="https://github.com/TuwaIO/quasar-community/blob/main/docs/SEEDING.md">初始数据填充</A>
            </Td>
            <Td>种子数据脚本生成的资源明细以及在开发环境中重置和重新初始化的方法。</Td>
          </Tr>
        </tbody>
      </Table>
      <Callout type="info">
        基于最新开发分支构建的公开预览节点运行在 <A href="https://community-stg.tuwa.io">community-stg.tuwa.io</A>
        。此节点仅供开发预览体验，请勿在生产环境依赖。
      </Callout>
      <Hr />
      <H2 id="point-the-sdk-at-your-node">🔌 将 SDK 指向自建节点</H2>
      <P>
        应用程序代码完全无需改动：在节点的 <Code>/admin</Code> 控制面板中创建一个应用，复制其 Secret
        Key，并将自定义节点地址传入 SDK：
      </P>
      <CodeSnippet index={0} />
      <P>
        在前端浏览器中，向 <Code>@tuwaio/quasar-sdk/react</Code> 的 <Code>preFlightTxCheck(url)</Code>{' '}
        传入相同地址；在本地调试 Webhook 时，使用 <Code>npx @tuwaio/quasar-sdk listen --api-url &lt;url&gt;</Code>（或在{' '}
        <Code>.env</Code> 中指定 <Code>QUASAR_BASE_URL</Code>）。
      </P>
      <P>
        如需将云端组织的 API 密钥、Webhook 密钥及完整历史交易平滑迁移至自建节点，请参考{' '}
        <A href="/quasar/migrate-to-community">从 Quasar Cloud 迁移至 Community Edition</A>。
      </P>
      <Hr />
      <H2 id="rpc-providers-for-payments">🔗 用于收款的 RPC 提供商</H2>
      <PaymentsNotLive locale="zh-CN" />
      <P>
        如需接受以 EVM 网络原生币（ETH、POL 或 BNB）支付的款项，请为应用或整个节点添加 Alchemy
        密钥。在大多数主网上，免费密钥就已足够。有些钱包（例如使用智能账户的
        MetaMask）通过合约发送原生币，而公共端点通常不显示付款方是谁。此时发票会等待您核查付款，并在 <Code>/admin</Code>{' '}
        面板中接受。这时款项已经到账；USDC、USDT 等代币的付款不受影响。
      </P>
      <P>
        应用读取哪些网络，以及选择提供商还有哪些影响，请参见{' '}
        <A href="/quasar/apps-and-keys#networks-a-payment-method-needs">付款方式所需的网络</A>。
      </P>
      <Hr />
      <H2 id="who-is-responsible">⚖️ 责任归属</H2>
      <P>
        <em>本节是一般信息，不是法律意见。</em>
      </P>
      <P>
        TUWA 依据 Apache-2.0 许可证开发并发布 Quasar Community Edition，按“原样”提供，不附带担保。TUWA
        不运行您的节点，也无法访问它，除非您另行签订合同，委托 TUWA 为该节点提供服务。节点不会向 TUWA
        发送任何数据。节点由您运行：您对节点处理的数据及其使用的服务负责，并由您咨询律师，确认您是否可以在您所在的国家以及您的买方所在的国家接受加密资产。付款直接进入您的钱包，TUWA
        和节点都不会接收或存放任何资金。详情请参阅{' '}
        <A href="https://github.com/TuwaIO/quasar-community#8-who-is-responsible">README</A>。
      </P>
    </>
  );
}

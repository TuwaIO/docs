'use client';

import { Callout } from 'nextra/components';

import { LanguageLink } from '@/components/LanguageLink';
import { PaymentsNotLive } from '@/components/PaymentsNotLive';
import type { Locale } from '@/i18n';
import { useMDXComponents } from '@/mdx-components';

export function QuotasLimitsLocalized({ locale }: { locale: Locale }) {
  const mdx = useMDXComponents();
  const H1 = mdx.h1 ?? 'h1';
  const H2 = mdx.h2 ?? 'h2';
  const H3 = mdx.h3 ?? 'h3';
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
        <H1>Квоти та ліміти (Quotas & Limits)</H1>
        <P>
          TUWA Quasar Cloud вимірює використання ресурсів кожної організації в{' '}
          <strong>одиницях квоти (quota units)</strong>. У версії Community Edition збережено аналогічний білінг, проте
          початкові ліміти встановлено настільки високими (баланс у 100 000 000 одиниць і ліміт у 100 000 запитів на
          секунду), що вони практично не обмежують роботу окремого вузла.
        </P>
        <Hr />
        <H2 id="free-units">🎁 Безкоштовні одиниці та як отримати більше</H2>
        <Ul>
          <Li>
            <strong>Кожна організація отримує 1&nbsp;000 безкоштовних одиниць квоти</strong> під час створення.
          </Li>
          <Li>
            <strong>
              Ваша організація може купити більше одиниць, коли їх пропонує розділ «Оплата» в панелі керування.
            </strong>{' '}
            Доти Quasar Cloud надається безоплатно. Якщо більше одиниць потрібно раніше, попросіть про них на{' '}
            <A href="mailto:admin@tuwa.io">admin@tuwa.io</A> з пошти свого облікового запису: TUWA розглядає кожен запит
            окремо.
          </Li>
          <Li>
            Функції, ліміти та безкоштовні одиниці можуть змінюватися. Про які зміни TUWA повідомляє електронною поштою
            щонайменше за 30 днів, сказано в <A href="https://tuwa.io/terms?lang=uk">Умовах надання послуг</A>.
          </Li>
        </Ul>
        <Hr />
        <H2 id="what-costs-quota">🧮 Вартість операцій у квотах</H2>
        <Table>
          <thead>
            <Tr>
              <Th>Операція API</Th>
              <Th>Вартість (Units)</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>
                Синхронізація транзакції або пакета EIP-5792 (<Code>POST /v1/engine/pulsar/sync</Code>), Live app
              </Td>
              <Td>10</Td>
            </Tr>
            <Tr>
              <Td>
                Синхронізація транзакції або пакета EIP-5792, Test app (<Code>sk_test_</Code>)
              </Td>
              <Td>5</Td>
            </Tr>
            <Tr>
              <Td>
                Додавання хешу до пакета, який уже відстежується (<Code>POST /v1/engine/pulsar/sync/:txKey/hash</Code>)
              </Td>
              <Td>0 (безкоштовно)</Td>
            </Tr>
            <Tr>
              <Td>
                Повторне відстеження транзакції через API (<Code>POST /v1/engine/pulsar/sync/retry/:txKey</Code>)
              </Td>
              <Td>10 (5 у Test app); 0, якщо запит відхилено</Td>
            </Tr>
            <Tr>
              <Td>Доставка вебхука підписнику</Td>
              <Td>1 (лише за першу спробу доставки)</Td>
            </Tr>
            <Tr>
              <Td>
                Отримання історії транзакцій (<Code>GET /v1/engine/pulsar/history</Code>)
              </Td>
              <Td>0 (безкоштовно)</Td>
            </Tr>
            <Tr>
              <Td>
                Перевірка працездатності ноди (<Code>GET /v1/engine/monitoring/health</Code>)
              </Td>
              <Td>0 (публічний етап, ключ не потрібен)</Td>
            </Tr>
          </tbody>
        </Table>
        <P>
          Списуються всі запити на синхронізацію, зокрема й ті, на які Quasar відповідає з прапорцем{' '}
          <Code>duplicate: true</Code> (коли транзакція з таким <Code>txKey</Code> вже відстежується). Повторний запит
          не створює дублікатів і не навантажує повторний трекінг, тому виклик <Code>onRemoteCreate</Code> залишається
          безпечним, але витрачає одиниці квоти.
        </P>
        <H3 id="payments">💳 Payments</H3>
        <PaymentsNotLive locale="uk" />
        <P>Payments оплачується за результат, а не відсотком від грошей, які надходять просто на гаманець мерчанта:</P>
        <Table>
          <thead>
            <Tr>
              <Th>Операція</Th>
              <Th>Одиниці</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>Рахунок, що став оплаченим: один раз, незалежно від суми й кількості платежів</Td>
              <Td>88 (43 у тестовому застосунку)</Td>
            </Tr>
            <Tr>
              <Td>Платіж або повернення, які Quasar відстежує й перевіряє, кожен</Td>
              <Td>12 (7 у тестовому застосунку)</Td>
            </Tr>
            <Tr>
              <Td>Рахунок, виставлений або виправлений через API чи вручну в панелі керування</Td>
              <Td>1</Td>
            </Tr>
            <Tr>
              <Td>
                Будь-який інший запит до API Payments із секретним ключем: читання рахунку, документа чи способів
                оплати, котирування, повернення
              </Td>
              <Td>1</Td>
            </Tr>
            <Tr>
              <Td>Лист покупцеві або мерчанту</Td>
              <Td>1</Td>
            </Tr>
            <Tr>
              <Td>
                AML-перевірка з ключем GoPlus самого вузла, у Community Edition (той самий платник протягом 6 годин
                безкоштовно)
              </Td>
              <Td>5</Td>
            </Tr>
            <Tr>
              <Td>
                AML-перевірка за списком OFAC,{' '}
                <A href="/quasar/fincen-special-measures">спеціальними заходами FinCEN</A>, оракулом Chainalysis і
                власним списком мерчанта, а в Community Edition також із власним ключем GoPlus мерчанта
              </Td>
              <Td>0</Td>
            </Tr>
            <Tr>
              <Td>Фінансові події на вебхуки — на перші 3 ендпоінти, що на них підписані</Td>
              <Td>0</Td>
            </Tr>
            <Tr>
              <Td>
                Інші платіжні події на вебхуки (рахунок виставлено, прострочено, скасовано чи замінено; переказ без
                рахунку: <Code>invoice.transfer_unmatched</Code>, <Code>invoice.transfer_unmatched_voided</Code>), за
                доставку
              </Td>
              <Td>1</Td>
            </Tr>
            <Tr>
              <Td>
                Чекаут із котируваннями, сторінка оплати, створення документів рахунку (PDF, UBL, Factur-X), інші дії в
                панелі керування
              </Td>
              <Td>0</Td>
            </Tr>
          </tbody>
        </Table>
        <P>
          Тож рахунок, сплачений одним платежем, коштує 101 одиницю, а з листами та сповіщеннями, які ввімкне мерчант,
          близько 105. Кожен запит вашого сервера, який читає цей рахунок, коштує ще 1 одиницю.
        </P>
        <Hr />
        <H2 id="when-the-quota-is-used-up">📉 Коли квоту вичерпано</H2>
        <Ul>
          <Li>
            <strong>Синхронізації приймаються ще на 500 одиниць понад квоту</strong>, спільно для всієї організації: це
            щонайбільше 50 синхронізацій застосунку Live, а якщо в нього є вебхуки, то менше. На таку синхронізацію
            Quasar відповідає кодом HTTP <Code>202</Code> і <Code>mode: &quot;lazy&quot;</Code> замість <Code>200</Code>
            , а транзакцію відстежує як звичайно.
          </Li>
          <Li>
            <strong>Далі синхронізації відхиляються</strong> з помилкою <Code>402 Payment Required</Code>. Відхилену
            транзакцію Quasar не записує: синхронізуйте її ще раз, коли в організації знову буде квота.
          </Li>
          <Li>
            <strong>Інші запити з ключем</strong> відхиляються з кодом <Code>402</Code>, доки в організації знову не
            буде квоти, зокрема й запит історії, хоча він безкоштовний. Працюють стирання й експорт того, що застосунок
            зберігає про адресу (<Code>POST /v1/engine/pulsar/address/erase</Code> і <Code>/export</Code>, із секретним
            ключем), і додавання хешу до пакета викликів, який уже відстежується (
            <Code>POST /v1/engine/pulsar/sync/:txKey/hash</Code>).
          </Li>
          <Li>
            <strong>
              У застосунку <A href="#payments">Payments</A>
            </strong>{' '}
            покупці й далі можуть оплатити вже виставлені рахунки, але виставити новий не можна. Ви можете читати свої
            рахунки, повернення й документи та повідомити про повернення, яке ваш гаманець уже надіслав. Якщо в
            синхронізації вказано рахунок, який вона оплачує (<Code>appInvoiceId</Code>), Quasar приймає її й понад ці
            500 одиниць, поки рахунок чекає на платіж і ще добу після того: до 50 на один рахунок і до 1 000 на
            організацію за 30 днів.
          </Li>
          <Li>
            <strong>Листи покупцям не надсилаються.</strong> Поки квоту вичерпано, Quasar Cloud не надсилає покупцю
            рахунок, квитанцію, кредит-ноту чи лист про повернення й не надішле їх згодом. Який лист пропущено, видно на
            картці рахунку в панелі керування: надішліть покупцю документ або посилання на оплату самі.
          </Li>
        </Ul>
        <Callout type="warning">
          Запас невеликий, тому стежте за використанням квоти в панелі керування. Коли в організації лишається менш ніж
          100 одиниць, Quasar Cloud надсилає листа її власнику: цього вистачить менш ніж на 10 синхронізацій застосунку
          Live. <A href="#free-units">Як отримати більше одиниць</A>.
        </Callout>
        <Hr />
        <H2 id="other-limits">🚦 Інші ліміти платформи</H2>
        <Table>
          <thead>
            <Tr>
              <Th>Параметр обмеження</Th>
              <Th>Значення</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>Кількість запитів на секунду (RPS)</Td>
              <Td>На організацію (5 req/s у Quasar Cloud); перевищення повертає HTTP 429</Td>
            </Tr>
            <Tr>
              <Td>Кількість транзакцій на сторінку історії</Td>
              <Td>Параметр limit до 100 (за замовчуванням 10)</Td>
            </Tr>
            <Tr>
              <Td>Глибина історії</Td>
              <Td>
                Сторінки сягають 10 000 транзакцій назад; глибші сторінки відповідають <Code>400 page_too_deep</Code>{' '}
                (натомість фільтруйте за статусом, мережею, гаманцем або <Code>txKey</Code>)
              </Td>
            </Tr>
            <Tr>
              <Td>Застосунків (Apps) в організації</Td>
              <Td>До 10 застосунків</Td>
            </Tr>
            <Tr>
              <Td>Кінцевих точок вебхуків на застосунок</Td>
              <Td>До 20 ендпоінтів</Td>
            </Tr>
            <Tr>
              <Td>Точки вебхуків на localhost</Td>
              <Td>1 на організацію (для локальної розробки через CLI)</Td>
            </Tr>
            <Tr>
              <Td>Тестові події вебхуків</Td>
              <Td>50 на добу (UTC) на застосунок і одна на 10 секунд на ендпоінт</Td>
            </Tr>
            <Tr>
              <Td>Запити на стирання й експорт адреси</Td>
              <Td>
                10 на хвилину на застосунок, а у Quasar Cloud ще й 60 на годину на застосунок (менше для{' '}
                <A href="#free-organizations">безкоштовних організацій</A>). Кожна сторінка експорту через API є окремим
                запитом; пробний запуск рахується лише в межах хвилини
              </Td>
            </Tr>
            <Tr>
              <Td>Таймаут відповіді на вебхук</Td>
              <Td>10 секунд на кожну спробу доставки</Td>
            </Tr>
          </tbody>
        </Table>
        <P>
          Розмір транзакції, яку ви синхронізуєте, теж обмежений: <Code>title</Code> до 100 символів,{' '}
          <Code>description</Code> до 256, <Code>payload</Code> до 4 КБ. Транзакція, що перевищує будь-яку з цих меж,
          відхиляється з <Code>400</Code>.
        </P>
        <H3 id="free-organizations">Безкоштовні організації</H3>
        <P>
          У Quasar Cloud ліміти організації нижчі, доки вона не купить квоту або доки її не схвалить TUWA. Якщо ці
          ліміти вам заважають, а розділ «Оплата» не пропонує одиниць, напишіть на{' '}
          <A href="mailto:admin@tuwa.io">admin@tuwa.io</A> з пошти свого облікового запису.
        </P>
        <Table>
          <thead>
            <Tr>
              <Th>Параметр обмеження</Th>
              <Th>Значення</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>Одиниці квоти</Td>
              <Td>
                1 500 на добу; у перші 7 днів після створення організації 900 на добу. Це не додаткова квота: одиниці,
                як завжди, списуються з балансу організації
              </Td>
            </Tr>
            <Tr>
              <Td>Нові застосунки</Td>
              <Td>10 на добу, навіть якщо ви видаляєте застосунок і створюєте інший</Td>
            </Tr>
            <Tr>
              <Td>Запити на стирання й експорт адреси</Td>
              <Td>10 на годину на всі застосунки організації разом, а не 60 на кожен застосунок</Td>
            </Tr>
          </tbody>
        </Table>
        <P>
          <strong>Що входить у ліміт одиниць.</strong> Синхронізації та інші запити з ключем, за які списується квота.
          Кожна синхронізація додає ще 1 одиницю за кожен ендпоінт вебхуків, який може отримати її події, навіть якщо
          нічого не надіслано.
        </P>
        <P>
          <strong>Коли ліміт вичерпано</strong>, Quasar відхиляє запит з кодом <Code>429</Code>: нічого не збережено,
          квоту не списано. Скільки чекати, сказано в заголовку <Code>Retry-After</Code>. Добові ліміти починаються
          знову о 00:00 UTC, а година для запитів щодо адрес починається з першого з них.
        </P>
        <P>
          <strong>Безкоштовні організації мають ще й спільні добові ліміти.</strong> У дуже завантажений день запит може
          бути відхилено з кодом <Code>429</Code> ще до того, як ваша організація вичерпає власний ліміт.
        </P>
        <P>
          Ліміти Quasar Payments описано в <LanguageLink to="en">англійській версії цієї сторінки</LanguageLink>.
        </P>
      </>
    );
  }

  // zh-CN
  return (
    <>
      <H1>配额与速率限制 (Quotas & Limits)</H1>
      <P>
        TUWA Quasar Cloud 按组织计量资源消耗，计费单位为 <strong>配额点数 (Quota Units)</strong>。开源的 Quasar
        Community Edition 拥有相同的计费接口，但其初始限制预设极高（100,000,000 点余额与每秒 100,000
        次请求上限），完全不会对独立自建节点构成约束。
      </P>
      <Hr />
      <H2 id="free-units">🎁 免费单位与获取更多单位</H2>
      <Ul>
        <Li>
          <strong>每个组织在创建时获得 1,000 个免费配额单位</strong>。
        </Li>
        <Li>
          <strong>控制台的账单页面开放购买后，您的组织可以购买更多单位。</strong>在此之前，Quasar Cloud
          免费。如果您在此之前需要更多单位，请用您账户的邮箱写信至 <A href="mailto:admin@tuwa.io">admin@tuwa.io</A>{' '}
          申请，TUWA 会逐一审核。
        </Li>
        <Li>
          功能、限制和免费单位可能会变更。哪些变更 TUWA 会至少提前 30 天通过电子邮件通知，见
          <A href="https://tuwa.io/terms">服务条款</A>（英文）。
        </Li>
      </Ul>
      <Hr />
      <H2 id="what-costs-quota">🧮 配额消耗费率表</H2>
      <Table>
        <thead>
          <Tr>
            <Th>API 操作</Th>
            <Th>消耗配额 (Units)</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>
              同步上链交易或 EIP-5792 批次 (<Code>POST /v1/engine/pulsar/sync</Code>)，生产环境 App
            </Td>
            <Td>10</Td>
          </Tr>
          <Tr>
            <Td>
              同步上链交易或 EIP-5792 批次，测试环境 App (<Code>sk_test_</Code>)
            </Td>
            <Td>5</Td>
          </Tr>
          <Tr>
            <Td>
              为已在追踪的批次添加交易哈希 (<Code>POST /v1/engine/pulsar/sync/:txKey/hash</Code>)
            </Td>
            <Td>0（免费）</Td>
          </Tr>
          <Tr>
            <Td>
              通过 API 重新追踪交易 (<Code>POST /v1/engine/pulsar/sync/retry/:txKey</Code>)
            </Td>
            <Td>10（测试环境 App 为 5）；请求被拒绝时为 0</Td>
          </Tr>
          <Tr>
            <Td>Webhook 投递通知</Td>
            <Td>1（仅在首次投递尝试时计费）</Td>
          </Tr>
          <Tr>
            <Td>
              查询历史交易 (<Code>GET /v1/engine/pulsar/history</Code>)
            </Td>
            <Td>0（免费）</Td>
          </Tr>
          <Tr>
            <Td>
              健康检查探测 (<Code>GET /v1/engine/monitoring/health</Code>)
            </Td>
            <Td>0（公开免鉴权接口）</Td>
          </Tr>
        </tbody>
      </Table>
      <P>
        每次有效的同步请求均计入计量，包括触发 <Code>duplicate: true</Code>（因相同 <Code>txKey</Code>{' '}
        已存在）的重复请求。重复请求不会创建新记录，也不会发起二次链上追踪，因此客户端重试 <Code>onRemoteCreate</Code>{' '}
        是幂等安全的，但会扣减基础调用点数。
      </P>
      <H3 id="payments">💳 Payments</H3>
      <PaymentsNotLive locale="zh-CN" />
      <P>Payments 按结果计费，从不按金额抽成，资金直接进入商户的钱包：</P>
      <Table>
        <thead>
          <Tr>
            <Th>操作</Th>
            <Th>单位</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>发票变为已付款：一次性计费，与金额和付款笔数无关</Td>
            <Td>88（测试应用为 43）</Td>
          </Tr>
          <Tr>
            <Td>Quasar 跟踪并核验的每一笔付款或退款</Td>
            <Td>12（测试应用为 7）</Td>
          </Tr>
          <Tr>
            <Td>开具或更正发票（通过 API 或在控制台手动操作）</Td>
            <Td>1</Td>
          </Tr>
          <Tr>
            <Td>使用 Secret Key 对 Payments API 的任何其他请求：读取发票、单据或付款方式，获取报价，发起退款</Td>
            <Td>1</Td>
          </Tr>
          <Tr>
            <Td>发给买方或商户的电子邮件</Td>
            <Td>1</Td>
          </Tr>
          <Tr>
            <Td>使用节点自身 GoPlus 密钥的 AML 筛查，仅限 Community Edition（同一付款方 6 小时内免费）</Td>
            <Td>5</Td>
          </Tr>
          <Tr>
            <Td>
              依据 OFAC 名单、<A href="/quasar/fincen-special-measures">FinCEN 特别措施</A>、Chainalysis
              预言机和商户自己的名单进行的 AML 筛查；在 Community Edition 中也包括使用商户自己的 GoPlus 密钥的筛查
            </Td>
            <Td>0</Td>
          </Tr>
          <Tr>
            <Td>发送到 Webhook 的资金事件（订阅它们的前 3 个端点）</Td>
            <Td>0</Td>
          </Tr>
          <Tr>
            <Td>
              发送到 Webhook 的其他付款事件（发票已开具、已过期、已取消、已替换；无发票转账：
              <Code>invoice.transfer_unmatched</Code>、<Code>invoice.transfer_unmatched_voided</Code>），按每次投递
            </Td>
            <Td>1</Td>
          </Tr>
          <Tr>
            <Td>收银台及其报价、支付页面、生成发票单据（PDF、UBL、Factur-X）、控制台中的其他操作</Td>
            <Td>0</Td>
          </Tr>
        </tbody>
      </Table>
      <P>
        因此，一张以一笔付款付清的发票消耗 101 个单位；加上商户开启的电子邮件和通知，约为 105
        个。您的服务器每次读取该发票，另计 1 个单位。
      </P>
      <Hr />
      <H2 id="when-the-quota-is-used-up">📉 配额用尽后</H2>
      <Ul>
        <Li>
          <strong>同步请求最多还可超出配额 500 个单位</strong>，由整个组织共用：生产环境 App 最多 50
          次同步，如果应用配置了 Webhook 则更少。此类同步返回 HTTP <Code>202</Code> 和{' '}
          <Code>mode: &quot;lazy&quot;</Code>，而不是 <Code>200</Code>，其交易照常追踪。
        </Li>
        <Li>
          <strong>再超出时，同步请求会被拒绝</strong>，并返回 <Code>402 Payment Required</Code>。Quasar
          不会记录被拒绝的交易：请在组织重新有配额后再次同步。
        </Li>
        <Li>
          <strong>其他需要密钥的请求</strong>会被拒绝并返回 <Code>402</Code>
          ，直到组织重新有配额；查询历史交易虽不消耗配额，也会被拒绝。仍可使用的有：清除或导出应用保存的某个地址的数据（
          <Code>POST /v1/engine/pulsar/address/erase</Code> 和 <Code>/export</Code>
          ，需使用 Secret Key），以及为已在追踪的批次添加交易哈希（<Code>POST /v1/engine/pulsar/sync/:txKey/hash</Code>
          ）。
        </Li>
        <Li>
          <strong>
            在 <A href="#payments">Payments</A> 应用中
          </strong>
          ，买方仍可支付已开具的发票，但无法开具新发票。您仍可读取发票、退款和单据，并报告您的钱包已发出的退款。注明所付发票（
          <Code>appInvoiceId</Code>）的同步请求，只要该发票仍在等待付款或停止等待未满一天，在超出这 500
          个单位后仍会被接受：30 天内每张发票最多 50 次，每个组织最多 1,000 次。
        </Li>
        <Li>
          <strong>不再向买方发送电子邮件。</strong>配额用尽期间，Quasar Cloud
          不会向买方发送发票、收据、贷项通知单或退款邮件，之后也不会补发。控制台的发票卡片会显示哪封邮件被跳过：请自行将单据或付款链接发给买方。
        </Li>
      </Ul>
      <Callout type="warning">
        可超出的额度不多，请在控制台留意组织的配额用量。剩余不足 100 个单位时，Quasar Cloud
        会向组织所有者发送电子邮件：这些单位不够生产环境 App 同步 10 次。<A href="#free-units">如何获取更多单位</A>。
      </Callout>
      <Hr />
      <H2 id="other-limits">🚦 平台其他安全限额</H2>
      <Table>
        <thead>
          <Tr>
            <Th>限制项</Th>
            <Th>参数值</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>每秒请求数 (RPS)</Td>
            <Td>按组织隔离（Quasar Cloud 默认为 5 req/s）；超出限制将返回 HTTP 429</Td>
          </Tr>
          <Tr>
            <Td>单页历史交易记录上限</Td>
            <Td>limit 参数最大为 100 条（默认为 10 条）</Td>
          </Tr>
          <Tr>
            <Td>历史查询深度</Td>
            <Td>
              分页最多可回溯 10,000 笔交易；更深的页面返回 <Code>400 page_too_deep</Code>（请改用状态、网络、钱包或{' '}
              <Code>txKey</Code> 过滤）
            </Td>
          </Tr>
          <Tr>
            <Td>单个组织可创建的应用数量</Td>
            <Td>最多 10 个 App</Td>
          </Tr>
          <Tr>
            <Td>单应用 Webhook 终端节点数量</Td>
            <Td>最多 20 个 Endpoints</Td>
          </Tr>
          <Tr>
            <Td>localhost Webhook 调试节点</Td>
            <Td>单组织限 1 个（配合 CLI 中继进行本地开发调试）</Td>
          </Tr>
          <Tr>
            <Td>Webhook 测试事件</Td>
            <Td>每个应用每天（UTC）50 次，每个端点每 10 秒 1 次</Td>
          </Tr>
          <Tr>
            <Td>清除或导出地址数据的请求</Td>
            <Td>
              每个应用每分钟 10 次；在 Quasar Cloud 中，每个应用每小时还限 60 次（
              <A href="#free-organizations">免费组织</A>更少）。通过 API
              导出时，每一页算一次请求；试运行只计入每分钟的次数
            </Td>
          </Tr>
          <Tr>
            <Td>Webhook 接收端超时时限</Td>
            <Td>单次投递最多等待 10 秒</Td>
          </Tr>
        </tbody>
      </Table>
      <P>
        同步的交易也有大小限制：<Code>title</Code> 最多 100 个字符，<Code>description</Code> 最多 256 个字符，
        <Code>payload</Code> 最大 4 KB。超出任何一项的交易都会被拒绝，并返回 <Code>400</Code>。
      </P>
      <H3 id="free-organizations">免费组织</H3>
      <P>
        在 Quasar Cloud 中，组织在购买配额或获得 TUWA 批准（例如其 <A href="#payments">Payments</A>{' '}
        访问申请获批）之前，适用较低的限额。如果这些限额影响您的使用，而账单页面尚未开放购买，请用您账户的邮箱写信至{' '}
        <A href="mailto:admin@tuwa.io">admin@tuwa.io</A>。
      </P>
      <Table>
        <thead>
          <Tr>
            <Th>限制项</Th>
            <Th>参数值</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>新建付款链接</Td>
            <Td>每天 100 个；组织创建后的前 7 天为每天 60 个</Td>
          </Tr>
          <Tr>
            <Td>配额单位</Td>
            <Td>每天 1,500 个；前 7 天为每天 900 个。这不是额外配额：单位仍从组织的余额中扣除</Td>
          </Tr>
          <Tr>
            <Td>新建应用</Td>
            <Td>每天 10 个，删除后重新创建的应用也计算在内</Td>
          </Tr>
          <Tr>
            <Td>清除或导出地址数据的请求</Td>
            <Td>组织的所有应用合计每小时 10 次，而不是每个应用 60 次</Td>
          </Tr>
        </tbody>
      </Table>
      <P>
        <strong>哪些操作占用付款链接。</strong>
        每开具一张发票，以及每更正一张尚未付款的发票，各占用一个。首次更换某张发票的链接不占用，之后每次更换占用一个。
      </P>
      <P>
        <strong>哪些计入配额单位限额。</strong>
        同步请求、其他需要密钥且消耗配额的请求，以及手动开具或更正的发票。每次同步还会为每个可能接收其事件的 Webhook
        端点计入 1 个单位，即使并未发送任何内容。已付款的发票、已追踪的付款、电子邮件以及通过 Payments API
        读取数据不计入。退款、取消发票、接受付款和更换链接也不计入，但通过 API 提出的每个此类请求消耗 1 个单位。
      </P>
      <P>
        <strong>达到限额后</strong>，请求会被拒绝并返回 <Code>429</Code>：不会保存任何内容，也不会扣除配额。
        <Code>Retry-After</Code> 标头会说明需要等待多久。每日限额在 UTC 00:00
        重新开始计算；地址请求的一小时从其中第一次请求开始计算。
      </P>
      <P>
        <strong>仍可使用的功能。</strong>买方可以支付已开具的发票。您仍可照常在控制台和通过 API
        退款、取消发票、接受付款，并读取发票和单据。注明所付发票（<Code>appInvoiceId</Code>）的同步请求，按与
        <A href="#when-the-quota-is-used-up">超出配额时</A>相同的条件接受。
      </P>
      <P>
        <strong>免费组织还共用一些每日限额。</strong>
        在非常繁忙的日子里，即使您的组织尚未达到自身限额，请求也可能被拒绝并返回 <Code>429</Code>。
      </P>
    </>
  );
}

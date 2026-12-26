'use client';

import { Callout } from 'nextra/components';

import { PaymentsNotLive } from '@/components/PaymentsNotLive';
import type { Locale } from '@/i18n';
import { useMDXComponents } from '@/mdx-components';

import { CodeSnippet } from '../CodeSnippet';

export function WebhooksLocalized({ locale }: { locale: Locale }) {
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
        <H1>Вебхуки (Webhooks)</H1>
        <P>
          Коли транзакція, синхронізована з TUWA Quasar, досягає термінального статусу, Quasar надсилає захищений HTTP{' '}
          <Code>POST</Code>-запит на всі зареєстровані ендпоінти вашого застосунку. Кожен запит підписується унікальним
          секретом ендпоінта за алгоритмом HMAC-SHA256, що дозволяє вашому бекенду безпечно оновлювати замовлення,
          баланси та надсилати сповіщення без постійного опитування блокчейну (polling).
        </P>
        <P>
          Застосунки Quasar Payments, який ще не працює в продакшні, отримують також{' '}
          <A href="#payment-events">події оплати</A>.
        </P>
        <Hr />
        <H2 id="register-an-endpoint">🛠️ Реєстрація ендпоінта</H2>
        <P>
          У панелі керування перейдіть у розділ <strong>Webhooks</strong> та додайте ендпоінт для відповідного
          застосунку:
        </P>
        <Table>
          <thead>
            <Tr>
              <Th>Поле</Th>
              <Th>Призначення та правила</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>
                <strong>URL</strong>
              </Td>
              <Td>
                Куди Quasar надсилатиме сповіщення. Обов&apos;язково за протоколом <Code>https://</Code>, за винятком
                адреси <Code>localhost</Code> для локальної розробки.
              </Td>
            </Tr>
            <Tr>
              <Td>
                <strong>Events</strong>
              </Td>
              <Td>
                Маска <Code>*</Code> (всі події), або окремі події: <Code>transaction:success</Code>,{' '}
                <Code>transaction:failed</Code>, <Code>transaction:replaced</Code>; у застосунку Payments також{' '}
                <A href="#payment-events">події оплати</A>.
              </Td>
            </Tr>
            <Tr>
              <Td>
                <strong>Transaction type filter</strong>
              </Td>
              <Td>
                <Code>*</Code> для всіх типів операцій або точний тип транзакції з вашого Pulsar store (наприклад,{' '}
                <Code>SWAP</Code>, <Code>BRIDGE</Code>, <Code>STAKE</Code>).
              </Td>
            </Tr>
            <Tr>
              <Td>
                <strong>Active</strong>
              </Td>
              <Td>Неактивні ендпоінти не отримують нових доставок і спроб повтору.</Td>
            </Tr>
          </tbody>
        </Table>
        <P>
          Quasar генерує <strong>секрет підпису (signing secret)</strong>: рядок із префіксом <Code>whsec_</Code> та 64
          шістнадцятковими символами (32 криптографічні випадкові байти). Він зберігається в зашифрованому вигляді. Один
          застосунок може мати до 20 ендпоінтів.
        </P>
        <Hr />
        <H2 id="the-request">📨 Формат запиту та корисне навантаження</H2>
        <CodeSnippet index={0} />
        <CodeSnippet index={1} />
        <Table>
          <thead>
            <Tr>
              <Th>Поле тіла</Th>
              <Th>Опис даних</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>
                <Code>txKey</Code>, <Code>hash</Code>
              </Td>
              <Td>
                Унікальний ключ транзакції в Pulsar та її ончейн-хеш у мережі (якщо він уже відомий). Для пакета
                EIP-5792 <Code>txKey</Code> — це ідентифікатор пакета, а <Code>hash</Code> — транзакція, що його
                виконала.
              </Td>
            </Tr>
            <Tr>
              <Td>
                <Code>status</Code>, <Code>action</Code>
              </Td>
              <Td>
                Фінальний статус: <Code>Success</Code>, <Code>Failed</Code> або <Code>Replaced</Code>; також дублюється
                у заголовку <Code>x-quasar-event</Code>.
              </Td>
            </Tr>
            <Tr>
              <Td>
                <Code>mightHaveLanded</Code>
              </Td>
              <Td>
                Для <Code>Failed</Code>: <Code>true</Code>, якщо мережа не повідомила, що транзакція не вдалася. Quasar
                перестав стежити за нею, не отримавши відповіді: наприклад, RPC-провайдер вашого застосунку не дав
                прочитати мережу або жоден вузол протягом доби не показував транзакцію. Вона могла пройти або ще може,
                тож знайдіть її в оглядачі блоків, перш ніж надсилати знову. Поля немає, якщо транзакція точно не
                пройшла: її відкочено або термін дії її blockhash у Solana минув. Старіші вузли на власному сервері
                цього поля не надсилають.
              </Td>
            </Tr>
            <Tr>
              <Td>
                <Code>txType</Code>
              </Td>
              <Td>Тип операції згідно з вашою бізнес-логікою в Pulsar.</Td>
            </Tr>
            <Tr>
              <Td>
                <Code>chainId</Code>
              </Td>
              <Td>
                Мережа транзакції, рядком: для EVM це номер мережі (<Code>&quot;1&quot;</Code>), для Solana
                ідентифікатор CAIP-2 з генезис-хешем (<Code>&quot;solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp&quot;</Code>{' '}
                для mainnet, <Code>&quot;solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1&quot;</Code> для devnet). У доставках,
                надісланих до жовтня 2026 року, стоїть назва кластера (<Code>solana:mainnet</Code>);{' '}
                <Code>getSolanaCluster</Code> з <Code>@tuwaio/orbit-core</Code> читає обидві форми.
              </Td>
            </Tr>
            <Tr>
              <Td>
                <Code>timestamp</Code>
              </Td>
              <Td>Час Unix (в секундах), коли було сформовано вебхук.</Td>
            </Tr>
            <Tr>
              <Td>
                <Code>replacedTxHash</Code>
              </Td>
              <Td>
                Для <Code>Replaced</Code>: транзакція, яка зайняла nonce цієї, якщо її знайдено.
              </Td>
            </Tr>
            <Tr>
              <Td>
                <Code>replacedReason</Code>
              </Td>
              <Td>
                Для <Code>Replaced</Code>: <Code>repriced</Code> (та сама транзакція з вищою комісією, Speed up у
                гаманці), <Code>cancelled</Code>, <Code>replaced</Code> (інша транзакція) або <Code>unknown</Code> (її
                nonce зайняла транзакція, яку не вдалося знайти, тож кошти могли піти).
              </Td>
            </Tr>
            <Tr>
              <Td>
                <Code>sentAt</Code>
              </Td>
              <Td>
                Час надсилання цієї доставки (ISO 8601), підписаний разом із тілом. Кожна повторна спроба отримує новий
                час, тому запит зі старим часом відхиляйте: це може бути копія попередньої доставки.
              </Td>
            </Tr>
            <Tr>
              <Td>
                <Code>appInvoiceId</Code>
              </Td>
              <Td>
                У застосунку Quasar Payments: рахунок, до якого належить ця транзакція, або <Code>null</Code>.
              </Td>
            </Tr>
            <Tr>
              <Td>
                <Code>amlStatus</Code>
              </Td>
              <Td>
                У застосунку Quasar Payments: результат AML-перевірки відправника: <Code>passed</Code>,{' '}
                <Code>flagged</Code>, <Code>failed</Code> (перевірку не вдалося виконати) або{' '}
                <Code>not_applicable</Code> (нікого не перевіряли).
              </Td>
            </Tr>
            <Tr>
              <Td>
                <Code>amlRiskScore</Code>
              </Td>
              <Td>
                У застосунку Quasar Payments: <Code>&quot;100&quot;</Code>, коли <Code>amlStatus</Code> має значення{' '}
                <Code>flagged</Code>, інакше <Code>&quot;0&quot;</Code> або <Code>null</Code>.
              </Td>
            </Tr>
            <Tr>
              <Td>
                <Code>metadata</Code>
              </Td>
              <Td>
                Повний вихідний об&apos;єкт <Code>payload</Code>, переданий клієнтом у Pulsar.
              </Td>
            </Tr>
          </tbody>
        </Table>
        <Hr />
        <H2 id="verify-the-signature">🔐 Верифікація підпису HMAC</H2>
        <P>
          Заголовок <Code>x-quasar-signature</Code> містить шістнадцятковий HMAC-SHA256 від сирого тіла HTTP-запиту,
          підписаний вашим <Code>whsec_...</Code>. Розраховуйте підпис строго над сирим текстом до парсингу в JSON та
          порівнюйте у сталий час:
        </P>
        <CodeSnippet index={2} />
        <P>
          <Code>verifyWebhook</Code> з <Code>@tuwaio/quasar-sdk</Code> виконує обидві перевірки за вас: підпису й часу.
        </P>
        <P>Коли транзакція завершується невдачею:</P>
        <Ul>
          <Li>
            <strong>Solana</strong>: транзакція з помилкою в мережі отримує <Code>Failed</Code> одразу після
            підтвердження, без очікування фіналізації. Підпис, який так і не потрапив у мережу, отримує{' '}
            <Code>Failed</Code>, щойно мережа минає його <Code>lastValidBlockHeight</Code> (Pulsar зберігає його для
            транзакцій, надісланих через <Code>signAndSendSolanaTx</Code>; помилка каже, що blockhash застарів), інакше
            — через годину після синхронізації.
          </Li>
          <Li>
            <strong>Пакети EIP-5792</strong> отримують <Code>Failed</Code> через годину після синхронізації, якщо ваш
            застосунок так і не надіслав хеш їхньої транзакції (
            <A href="/guides/quasar-transaction-sync#eip-5792-batches">посібник із синхронізації</A>).
          </Li>
        </Ul>
        <Callout type="info">
          Відповідайте успішним статусом <Code>2xx</Code> якомога швидше: Quasar очікує відповіді максимум 10 секунд.
          Тривалі операції (відправку листів, генерацію звітів) виносьте у фонові черги. Обробник повинен бути
          ідемпотентним за парою <Code>(txKey, status)</Code>.
        </Callout>
        <Hr />
        <H2 id="retries-and-delivery-logs">🔁 Повтори доставок та аудит</H2>
        <Ul>
          <Li>
            Якщо доставка не вдалася (таймаут, помилка мережі чи статус, відмінний від <Code>2xx</Code>), Quasar
            автоматично повторює її: усього до 5 спроб, з експоненційним інтервалом (від 1 хвилини).
          </Li>
          <Li>
            Кожна доставка має один запис у журналі <strong>Webhook Deliveries</strong> у панелі керування: кількість
            спроб, а також код статусу й відповідь останньої з них. Значення полів, назва яких схожа на секрет (
            <Code>secret</Code>, <Code>token</Code>, <Code>password</Code>, <Code>key</Code>, <Code>privatekey</Code>,{' '}
            <Code>secretkey</Code>, <Code>apikey</Code>, <Code>signingsecret</Code>, <Code>credential</Code>), у журналі
            приховано.
          </Li>
          <Li>
            Ви можете вручну повторити невдалу доставку прямо зі списку записів у панелі, не частіше разу на хвилину.
            Ручний повтор має одну спробу: якщо вона не вдалася, повторіть ще раз.
          </Li>
          <Li>
            За перенаправленням Quasar переходить лише в межах того самого origin (схема, хост і порт). Перенаправлення
            на інший origin, наприклад з <Code>example.com</Code> на <Code>www.example.com</Code>, відхиляється, і
            спроба вважається невдалою, тому вказуйте кінцеву URL-адресу ендпоінта.
          </Li>
          <Li>
            <strong>Ендпоінт, який постійно не відповідає, призупиняється.</strong> Після 20 доставок поспіль, що
            вичерпали всі спроби, Quasar вимикає ендпоінт; після успішної доставки відлік починається знову. Власники й
            адміністратори організації бачать це у сповіщеннях панелі керування. Про самі невдачі вони дізнаються
            раніше: не частіше разу на день для кожного ендпоінта, а в Quasar Cloud ще й електронною поштою. Коли ваш
            приймач знову відповідає, власник або адміністратор вмикає <strong>Active</strong> у налаштуваннях
            ендпоінта. Події, що стаються, поки Quasar тримає ендпоінт призупиненим, не губляться. Вони є в журналі
            доставок як ненадіслані, не витрачають квоти й надходять самі, коли ендпоінт знову ввімкнуть, якщо від події
            минуло не більш як 30 днів. Quasar починає з найдавніших і надсилає події одного рахунку одну за одною, у
            їхньому порядку; події різних рахунків можуть надходити в будь-якому порядку. Для транзакції надходить лише
            її останній статус. Самі 20 невдалих доставок не повторюються: надішліть їх ще раз із журналу. Ендпоінт,
            який ви вимкнули самі, подій не накопичує: пропущене прочитайте з{' '}
            <A href="/quasar/api#api-1/tag/pulsar">історії транзакцій</A>, а для Payments з подій рахунку.
          </Li>
          <Li>
            <strong>Надіслати тест</strong> на сторінці ендпоінта доставляє підписану подію <Code>webhook.test</Code>{' '}
            (заголовок <Code>x-quasar-event: webhook.test</Code>) тим самим воркером, що й справжні події, тож щойно
            налаштований приймач можна перевірити одразу. Дайте на неї відповідь <Code>2xx</Code> і нічого не виконуйте;{' '}
            <Code>isWebhookTestEvent</Code> з <Code>@tuwaio/quasar-sdk</Code> відрізняє її від інших. Квоту вона не
            витрачає, надсилається один раз і не повторюється; власники та адміністратори надсилають її не частіше, ніж
            раз на кілька секунд.
          </Li>
          <Li>
            Трекер може втратити транзакцію з поля зору, а вузол забуває замінений хеш. Коли Quasar згодом знаходить, що
            її включено в блок або замінено, запис виправляється, і ендпоінт отримує ще один вебхук із новим{' '}
            <Code>status</Code>: вважайте результатом останній. Якщо з’ясується, що транзакцію з{' '}
            <Code>mightHaveLanded</Code> відкочено, вона лишається <Code>Failed</Code>: другого вебхука немає, а
            позначка зникає з <A href="/quasar/api#api-1/tag/pulsar">історії</A>.
          </Li>
          <Li>
            Журнали доставок зберігаються до 3 місяців. Для довшого аудиту зберігайте події, які отримує ваш ендпоінт.
          </Li>
          <Li>
            Кожна доставка списує лише 1 одиницю квоти (лише за першу спробу, повтори безкоштовні; дивіться{' '}
            <A href="/quasar/quotas-and-limits">Квоти та ліміти</A>).
          </Li>
        </Ul>
        <Hr />
        <H2 id="payment-events">💳 Події оплати</H2>
        <PaymentsNotLive locale="uk" />
        <P>
          Застосунок Quasar Payments отримує ще й події про свої рахунки, платежі та повернення. Підпис і повтори ті
          самі, що описані вище. Тіло має іншу будову, <Code>payments.v1</Code>, а <Code>x-quasar-event</Code> містить
          тип події, наприклад <Code>invoice.paid</Code>.
        </P>
        <Table>
          <thead>
            <Tr>
              <Th>Події</Th>
              <Th>Що сталося</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>
                <Code>invoice.issued</Code>, <Code>invoice.expired</Code>, <Code>invoice.cancelled</Code>,{' '}
                <Code>invoice.replaced</Code>
              </Td>
              <Td>Рахунок виставлено, прострочено або скасовано, або його замінив виправлений рахунок.</Td>
            </Tr>
            <Tr>
              <Td>
                <Code>invoice.processing</Code>, <Code>invoice.paid</Code>, <Code>invoice.underpaid</Code>
              </Td>
              <Td>Платіж знайдено в мережі; він оплатив рахунок, або надійшло менше, ніж треба за рахунком.</Td>
            </Tr>
            <Tr>
              <Td>
                <Code>invoice.needs_review</Code>, <Code>invoice.payment_accepted</Code>
              </Td>
              <Td>Платіж чекає на ваше рішення; ви його прийняли.</Td>
            </Tr>
            <Tr>
              <Td>
                <Code>invoice.transfer_unmatched</Code>, <Code>invoice.transfer_unmatched_voided</Code>
              </Td>
              <Td>
                Надійшов переказ без рахунку, його треба повернути; виявилося, що він оплатив інший рахунок, тож
                повертати нічого.
              </Td>
            </Tr>
            <Tr>
              <Td>
                <Code>refund.confirmed</Code>, <Code>refund.failed</Code>, <Code>refund.reverted</Code>
              </Td>
              <Td>Повернення підтверджено, воно не вдалося, або мережа скасувала його вже після підтвердження.</Td>
            </Tr>
            <Tr>
              <Td>
                <Code>invoice.refunded</Code>, <Code>invoice.partially_refunded</Code>
              </Td>
              <Td>Кошти за рахунком повернуто повністю або частково.</Td>
            </Tr>
            <Tr>
              <Td>
                <Code>payment.unverified</Code>, <Code>payment.reverted</Code>
              </Td>
              <Td>Quasar не зміг перевірити або зарахувати те, що надійшло; зарахований платіж зник із мережі.</Td>
            </Tr>
          </tbody>
        </Table>
        <P>
          У полі <strong>Events</strong> ендпоінта подію оплати записують через двокрапку, наприклад{' '}
          <Code>invoice:paid</Code>. <Code>invoice:*</Code> охоплює всі події рахунків і платежів, <Code>refund:*</Code>{' '}
          усі події повернень, а <Code>*</Code> усі події взагалі. Фільтр за типом транзакції на події оплати не діє.
        </P>
        <P>
          Скорочене тіло <Code>invoice.paid</Code>:
        </P>
        <CodeSnippet index={3} />
        <P>Знайдіть за рахунком замовлення, звірте їх і відправляйте, лише якщо вони збігаються:</P>
        <CodeSnippet index={4} />
        <Ul>
          <Li>
            <strong>
              Відправляйте замовлення після <Code>invoice.paid</Code>, лише якщо рахунок із ним збігається.
            </strong>{' '}
            Знайдіть замовлення за <Code>metadata</Code>, які ви передали в рахунку, і звірте <Code>total</Code>,{' '}
            <Code>currency</Code> та <Code>environment</Code> з тим, що ви зберегли, коли виставляли рахунок. Номер
            замовлення нічого не каже про суму: той самий номер може бути і в іншому рахунку, на іншу суму. Якщо щось не
            збігається, залиште замовлення як є й перегляньте рахунок.
          </Li>
          <Li>
            <strong>
              Дивіться й на <Code>issuedBy</Code>, але ніколи замість звірки.
            </strong>{' '}
            Для рахунку, виставленого секретним ключем вашого застосунку, це <Code>api</Code>, а для виставленого
            людиною в панелі керування чи адмінпанелі <Code>dashboard</Code>. Виправлений рахунок зберігає значення
            першого рахунку свого ланцюжка. Якщо Quasar цього не знає, поля немає, і це ніколи не означає{' '}
            <Code>api</Code>.
          </Li>
          <Li>
            <strong>
              Відкидайте повтори за <Code>id</Code>
            </strong>
            : він однаковий у кожній доставці події.
          </Li>
          <Li>
            <strong>
              Упорядковуйте події рахунку за <Code>seq</Code>
            </strong>
            , бо вони можуть прийти не по черзі. Номери можуть іти з пропусками: кроки, про які вебхук не надсилається,
            теж рахуються.
          </Li>
          <Li>
            <strong>
              <Code>data.invoice</Code> показує рахунок на момент доставки
            </strong>
            , тому в повторній доставці статус може бути новішим, ніж сама подія.
          </Li>
          <Li>
            <strong>
              Причина <Code>invoice.needs_review</Code> стоїть у <Code>data.review.reason</Code>.
            </strong>{' '}
            <Code>unverified_arrival</Code> означає, що гроші надійшли, але ваш RPC-провайдер не показує, хто їх
            надіслав: перевірте транзакцію в оглядачі блоків і прийміть платіж, якщо його надіслав ваш покупець.{' '}
            <A href="/quasar/apps-and-keys#networks-a-payment-method-needs">З ключем Alchemy</A> більшість таких
            платежів Quasar зараховує сам.
          </Li>
          <Li>
            <strong>
              <Code>verifyWebhook</Code>
            </strong>{' '}
            з <Code>@tuwaio/quasar-sdk</Code> перевіряє підпис і відхиляє доставку, надіслану понад 5 хвилин тому (
            <Code>sentAt</Code>).
          </Li>
          <Li>
            <strong>Квота:</strong> перша спроба доставки коштує 1 одиницю для <Code>invoice.issued</Code>,{' '}
            <Code>invoice.expired</Code>, <Code>invoice.cancelled</Code>, <Code>invoice.replaced</Code>,{' '}
            <Code>invoice.transfer_unmatched</Code> і <Code>invoice.transfer_unmatched_voided</Code>. Решта подій
            безкоштовна для перших 3 ендпоінтів, що на них підписані, і коштує 1 одиницю для кожного наступного
            (дивіться <A href="/quasar/quotas-and-limits#payments">Квоти та ліміти</A>).
          </Li>
        </Ul>
        <P>
          Повний перелік подій і всі поля тіла є в <A href="/quasar/api#api-1/tag/webhooks">довіднику API</A>{' '}
          (англійською).
        </P>
        <Hr />
        <H2 id="local-development">💻 Локальна розробка без ngrok</H2>
        <P>
          Хмарний Quasar не має прямого доступу до вашого <Code>localhost</Code>. Для локального тестування додайте
          ендпоінт із адресою <Code>http://localhost:3000/api/webhooks/quasar</Code>. Quasar передаватиме його доставки
          через <strong>local relay</strong> утиліти CLI <Code>quasar-sdk</Code>, яка отримує їх через потік Server-Sent
          Events і пересилає на ваш локальний сервер із тим самим тілом і заголовками підпису. Тримайте{' '}
          <Code>quasar-sdk listen</Code> запущеним: доставка, яку ніхто не слухає, вважається невдалою й повторюється,
          як будь-яка інша, а з журналу її можна надіслати ще раз.
        </P>
        <CodeSnippet index={5} />
      </>
    );
  }

  // zh-CN
  return (
    <>
      <H1>Webhook 回调通知 (Webhooks)</H1>
      <P>
        当同步至 TUWA Quasar 的交易在链上达成终态（成功、失败或被加速替换）时，Quasar 会自动向您应用配置的 Webhook
        终端节点发起加密签名的 HTTP <Code>POST</Code> 请求。每个请求均采用独立的 Endpoint 密钥进行 HMAC-SHA256
        验签，使得您的后端可以在无需轮询链上节点的前提下，实现确定性的订单核销与余额变更。
      </P>
      <P>
        Quasar Payments（尚未上线）的应用还会收到<A href="#payment-events">付款事件</A>。
      </P>
      <Hr />
      <H2 id="register-an-endpoint">🛠️ 注册与管理 Webhook 节点</H2>
      <P>登录开发者控制台，在对应应用的 Webhooks 面板下添加订阅节点：</P>
      <Table>
        <thead>
          <Tr>
            <Th>配置字段</Th>
            <Th>规范要求与参数说明</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>
              <strong>URL</strong>
            </Td>
            <Td>
              接收回调的 HTTP 地址。生产环境强制要求 <Code>https://</Code>，本地调试允许配置单一 <Code>localhost</Code>{' '}
              节点。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <strong>Events</strong>
            </Td>
            <Td>
              支持全选 <Code>*</Code>，或针对性订阅：<Code>transaction:success</Code>, <Code>transaction:failed</Code>,{' '}
              <Code>transaction:replaced</Code>；Payments 应用还可订阅<A href="#payment-events">付款事件</A>。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <strong>Transaction type filter</strong>
            </Td>
            <Td>
              <Code>*</Code> 匹配全量业务类型，或填入在 Pulsar 中定义的具体业务指令（如 <Code>SWAP</Code>,{' '}
              <Code>MINT</Code> 等）。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <strong>Active</strong>
            </Td>
            <Td>停用后将立即挂起所有新事件派发与失败重试。</Td>
          </Tr>
        </tbody>
      </Table>
      <P>
        系统将为该节点生成独有的 <strong>签名密钥 (Signing Secret)</strong>：以 <Code>whsec_</Code> 开头的 64
        位十六进制字符串（32 字节随机密钥），并加密存储。每个应用最多可创建 20 个接收节点。
      </P>
      <Hr />
      <H2 id="the-request">📨 回调请求规范与载荷结构</H2>
      <CodeSnippet index={0} />
      <CodeSnippet index={1} />
      <Table>
        <thead>
          <Tr>
            <Th>载荷字段</Th>
            <Th>语义解析</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>
              <Code>txKey</Code>, <Code>hash</Code>
            </Td>
            <Td>
              Pulsar 交易唯一幂等键以及对应的链上交易哈希（若已产出）。对于 EIP-5792 批次，<Code>txKey</Code> 为批次
              ID，
              <Code>hash</Code> 为执行该批次的交易。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <Code>status</Code>, <Code>action</Code>
            </Td>
            <Td>
              最终状态：<Code>Success</Code>, <Code>Failed</Code> 或 <Code>Replaced</Code>；同时同步在{' '}
              <Code>x-quasar-event</Code> 请求头中。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <Code>mightHaveLanded</Code>
            </Td>
            <Td>
              <Code>Failed</Code> 时：值为 <Code>true</Code> 表示网络并未确认该交易失败。Quasar
              在没有得到网络答复的情况下停止了追踪，例如您应用的 RPC
              提供商不允许读取该网络，或一整天内没有任何节点显示该交易。该交易可能已经成功，也可能仍会成功，因此重新发送前请先在区块浏览器中查询。如果交易不可能成功（已回滚，或其
              Solana blockhash 已过期），则没有此字段。较旧的自部署节点不会发送此字段。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <Code>txType</Code>
            </Td>
            <Td>同步时客户端声明的业务类型字符串。</Td>
          </Tr>
          <Tr>
            <Td>
              <Code>chainId</Code>
            </Td>
            <Td>
              交易所在的网络，以字符串表示：EVM 为链 ID（<Code>&quot;1&quot;</Code>），Solana 为带创世哈希的 CAIP-2 链
              ID（主网为 <Code>&quot;solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp&quot;</Code>，devnet 为{' '}
              <Code>&quot;solana:EtWTRABZaYq6iMfeYKouRu166VU2xqa1&quot;</Code>）。2026 年 10
              月之前发送的投递使用集群名称（<Code>solana:mainnet</Code>）；<Code>@tuwaio/orbit-core</Code> 的{' '}
              <Code>getSolanaCluster</Code> 两种形式都能读取。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <Code>timestamp</Code>
            </Td>
            <Td>Webhook 投递任务生成的 Unix 时间戳（秒）。</Td>
          </Tr>
          <Tr>
            <Td>
              <Code>replacedTxHash</Code>
            </Td>
            <Td>
              <Code>Replaced</Code> 时：占用此交易 nonce 的交易（如已找到）。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <Code>replacedReason</Code>
            </Td>
            <Td>
              <Code>Replaced</Code> 时：<Code>repriced</Code>（相同交易、更高手续费，即钱包的 Speed up）、
              <Code>cancelled</Code>、<Code>replaced</Code>（另一笔交易）或 <Code>unknown</Code>
              （其 nonce 被无法找到的交易占用，款项可能已转出）。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <Code>sentAt</Code>
            </Td>
            <Td>
              本次投递的发送时间（ISO
              8601），与请求体一起签名。每次重试都会更新该时间，因此请拒绝时间过旧的请求：它可能是先前投递的副本。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <Code>appInvoiceId</Code>
            </Td>
            <Td>
              Quasar Payments 应用中：此交易所属的发票，或 <Code>null</Code>。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <Code>amlStatus</Code>
            </Td>
            <Td>
              Quasar Payments 应用中：对发送方的 AML 筛查结果：<Code>passed</Code>、<Code>flagged</Code>、
              <Code>failed</Code>（无法完成筛查）或 <Code>not_applicable</Code>（未进行筛查）。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <Code>amlRiskScore</Code>
            </Td>
            <Td>
              Quasar Payments 应用中：<Code>amlStatus</Code> 为 <Code>flagged</Code> 时为 <Code>&quot;100&quot;</Code>
              ，否则为 <Code>&quot;0&quot;</Code> 或 <Code>null</Code>。
            </Td>
          </Tr>
          <Tr>
            <Td>
              <Code>metadata</Code>
            </Td>
            <Td>Pulsar 客户端在发起交易时携带的完整业务 Payload。</Td>
          </Tr>
        </tbody>
      </Table>
      <Hr />
      <H2 id="verify-the-signature">🔐 服务端 HMAC 验签与幂等处理</H2>
      <P>
        HTTP 请求头 <Code>x-quasar-signature</Code> 是基于完整原始 Body 计算的 HMAC-SHA256 签名。在解析 JSON
        之前，必须针对原始字节执行恒定时间 (Constant-Time) 比对，防止时序攻击：
      </P>
      <CodeSnippet index={2} />
      <P>
        <Code>@tuwaio/quasar-sdk</Code> 的 <Code>verifyWebhook</Code> 会为您完成这两项检查：签名和时间。
      </P>
      <P>交易失败的情形：</P>
      <Ul>
        <Li>
          <strong>Solana</strong>：带有链上错误的交易在确认后立即标记为 <Code>Failed</Code>
          ，无需等待最终确认。从未上链的签名会在链高度超过其 <Code>lastValidBlockHeight</Code> 时标记为{' '}
          <Code>Failed</Code>（Pulsar 会为通过 <Code>signAndSendSolanaTx</Code> 发送的交易保存该值；错误信息为 blockhash
          已过期），否则在同步一小时后标记。
        </Li>
        <Li>
          <strong>EIP-5792 批次</strong>：若您的应用始终未发送其交易哈希，将在同步一小时后标记为 <Code>Failed</Code>（
          <A href="/guides/quasar-transaction-sync#eip-5792-batches">同步指南</A>）。
        </Li>
      </Ul>
      <Callout type="info">
        请在 10 秒超时窗口内尽快返回 <Code>2xx</Code> 确认状态；耗时任务请推入异步队列。业务处理逻辑请务必依据{' '}
        <Code>(txKey, status)</Code> 实现幂等消费。
      </Callout>
      <Hr />
      <H2 id="retries-and-delivery-logs">🔁 自动重试与投递审计日志</H2>
      <Ul>
        <Li>
          因网络错误、超时或返回非 2xx 状态码而失败的投递会自动重试，总共最多尝试 5 次，采用指数退避（起始间隔 1
          分钟）。
        </Li>
        <Li>
          控制台 Webhook Deliveries 页面为每次投递保留一条记录：尝试次数，以及最近一次尝试的状态码和响应；敏感关键词（如
          secret, key, token）将自动脱敏。
        </Li>
        <Li>
          在调试或故障恢复后，可在控制台日志条目上点击一键重新投递，同一投递每分钟最多一次。手动重发只尝试一次；若失败，请再次重发。
        </Li>
        <Li>
          Quasar 只跟随同源（协议、主机和端口均相同）的重定向。重定向到其他来源（例如从 <Code>example.com</Code> 到{' '}
          <Code>www.example.com</Code>）会被拒绝，该次尝试视为失败，因此请填写端点的最终 URL。
        </Li>
        <Li>
          <strong>持续失败的端点会被暂停。</strong>连续 20 次投递用尽全部尝试后，Quasar
          会关闭该端点；只要有一次投递成功，计数就重新开始。组织的所有者和管理员会在控制台的通知中看到。投递失败时他们会更早收到通知：每个端点每天最多一次，在
          Quasar Cloud 中还会收到电子邮件。接收端恢复响应后，由所有者或管理员在端点设置中重新开启{' '}
          <strong>Active</strong>。Quasar
          暂停端点期间发生的事件不会丢失。它们会以未发送状态记入投递日志，不消耗配额，并在端点重新开启后自动发送，前提是事件发生至今不超过
          30 天。Quasar
          从最早的事件开始，同一张发票的事件按顺序逐个发送；不同发票的事件可能以任意顺序到达。每笔交易只发送其最新状态。那
          20 次失败的投递本身不会自动重发：请从日志中重新发送。您自己关闭的端点不会积累事件：错过的内容请从
          <A href="/quasar/api#api-1/tag/pulsar">交易历史</A>中读取，Payments 事件则从发票的事件中读取。
        </Li>
        <Li>
          端点页面上的<strong>发送测试</strong>会通过与真实事件相同的工作进程投递一个已签名的 <Code>webhook.test</Code>{' '}
          事件（请求头 <Code>x-quasar-event: webhook.test</Code>），便于立即检查刚配置的接收端。请以 <Code>2xx</Code>{' '}
          响应且不执行任何操作；<Code>@tuwaio/quasar-sdk</Code> 的 <Code>isWebhookTestEvent</Code>{' '}
          可将其区分出来。它不消耗配额，只发送一次且不会重发；所有者和管理员每隔几秒最多发送一次。
        </Li>
        <Li>
          追踪器可能跟丢交易，节点也会忘记被替换的哈希。当 Quasar
          之后发现它已被打包或被替换时，记录会被更正，端点会再收到一个带有新 <Code>status</Code> 的
          webhook：请以最后一个为准。如果带有 <Code>mightHaveLanded</Code> 标记的交易后来被发现已回滚，其状态仍为{' '}
          <Code>Failed</Code>：不会再发送 webhook，该标记会从<A href="/quasar/api#api-1/tag/pulsar">交易历史</A>中消失。
        </Li>
        <Li>投递日志最多保留 3 个月。如需更长的审计记录，请保存您的端点收到的事件。</Li>
        <Li>
          每次投递仅在首次尝试时消耗 1 个配额点数，后续重试完全免费（参见{' '}
          <A href="/quasar/quotas-and-limits">配额与速率限制</A>）。
        </Li>
      </Ul>
      <Hr />
      <H2 id="payment-events">💳 付款事件</H2>
      <PaymentsNotLive locale="zh-CN" />
      <P>
        Quasar Payments 应用还会收到有关其发票、付款和退款的事件。签名和重试与上文相同。请求体采用另一种结构{' '}
        <Code>payments.v1</Code>，<Code>x-quasar-event</Code> 为事件类型，例如 <Code>invoice.paid</Code>。
      </P>
      <Table>
        <thead>
          <Tr>
            <Th>事件</Th>
            <Th>含义</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>
              <Code>invoice.issued</Code>、<Code>invoice.expired</Code>、<Code>invoice.cancelled</Code>、
              <Code>invoice.replaced</Code>
            </Td>
            <Td>发票已开具、已过期或已取消，或已被更正后的发票取代。</Td>
          </Tr>
          <Tr>
            <Td>
              <Code>invoice.processing</Code>、<Code>invoice.paid</Code>、<Code>invoice.underpaid</Code>
            </Td>
            <Td>已在链上找到付款；付款付清了发票，或到账金额低于发票所需。</Td>
          </Tr>
          <Tr>
            <Td>
              <Code>invoice.needs_review</Code>、<Code>invoice.payment_accepted</Code>
            </Td>
            <Td>付款等待您的决定；您已接受该付款。</Td>
          </Tr>
          <Tr>
            <Td>
              <Code>invoice.transfer_unmatched</Code>、<Code>invoice.transfer_unmatched_voided</Code>
            </Td>
            <Td>收到一笔无发票转账，需要您退款；后来确认它支付了另一张发票，因此无需退款。</Td>
          </Tr>
          <Tr>
            <Td>
              <Code>refund.confirmed</Code>、<Code>refund.failed</Code>、<Code>refund.reverted</Code>
            </Td>
            <Td>退款已确认、退款失败，或退款在确认后又被网络丢弃。</Td>
          </Tr>
          <Tr>
            <Td>
              <Code>invoice.refunded</Code>、<Code>invoice.partially_refunded</Code>
            </Td>
            <Td>发票已全额退款或部分退款。</Td>
          </Tr>
          <Tr>
            <Td>
              <Code>payment.unverified</Code>、<Code>payment.reverted</Code>
            </Td>
            <Td>Quasar 无法核验或入账收到的款项；已入账的付款从链上消失。</Td>
          </Tr>
        </tbody>
      </Table>
      <P>
        在端点的 <strong>Events</strong> 中，付款事件用冒号书写，例如 <Code>invoice:paid</Code>。<Code>invoice:*</Code>{' '}
        包含所有发票和付款事件，<Code>refund:*</Code> 包含所有退款事件，<Code>*</Code>{' '}
        包含全部事件。交易类型过滤器对付款事件不起作用。
      </P>
      <P>
        <Code>invoice.paid</Code> 的请求体（节选）：
      </P>
      <CodeSnippet index={3} />
      <P>先找到该发票对应的订单并进行核对，两者一致再发货：</P>
      <CodeSnippet index={4} />
      <Ul>
        <Li>
          <strong>
            收到 <Code>invoice.paid</Code> 且发票与订单一致后再发货。
          </strong>
          通过您写入发票的 <Code>metadata</Code> 找到订单，并将 <Code>total</Code>、<Code>currency</Code> 和{' '}
          <Code>environment</Code>{' '}
          与您开具发票时保存的内容进行核对。订单号本身并不说明金额：另一张金额不同的发票也可能带有相同的订单号。如有任何不一致，请保持订单不变，并检查这张发票。
        </Li>
        <Li>
          <strong>
            同时查看 <Code>issuedBy</Code>，但绝不能用它代替核对。
          </strong>
          用您应用的密钥开具的发票，其值为 <Code>api</Code>；由人在控制台或管理面板中开具的发票，其值为{' '}
          <Code>dashboard</Code>。更正后的发票沿用其链条中第一张发票的值。如果 Quasar 不知道，则没有该字段：这绝不表示{' '}
          <Code>api</Code>。
        </Li>
        <Li>
          <strong>
            按 <Code>id</Code> 去重
          </strong>
          ：同一事件的每次投递 <Code>id</Code> 都相同。
        </Li>
        <Li>
          <strong>
            按 <Code>seq</Code> 排列同一发票的事件
          </strong>
          ，因为它们可能不按顺序到达。编号可能不连续：不发送 webhook 的步骤也会计数。
        </Li>
        <Li>
          <strong>
            <Code>data.invoice</Code> 是投递时的发票
          </strong>
          ，因此重试中的状态可能比事件本身更新。
        </Li>
        <Li>
          <strong>
            <Code>invoice.needs_review</Code> 的原因见 <Code>data.review.reason</Code>。
          </strong>
          <Code>unverified_arrival</Code> 表示款项已到账，但您的 RPC
          提供商不显示由谁发送：请在区块浏览器中核查该交易，确认是您买方的付款后再接受。
          <A href="/quasar/apps-and-keys#networks-a-payment-method-needs">使用 Alchemy 密钥</A>时，大多数此类付款由
          Quasar 自行入账。
        </Li>
        <Li>
          <strong>
            <Code>verifyWebhook</Code>
          </strong>
          （来自 <Code>@tuwaio/quasar-sdk</Code>）会验证签名，并拒绝 5 分钟之前发送的投递（<Code>sentAt</Code>）。
        </Li>
        <Li>
          <strong>配额：</strong>
          <Code>invoice.issued</Code>、<Code>invoice.expired</Code>、<Code>invoice.cancelled</Code>、
          <Code>invoice.replaced</Code>、<Code>invoice.transfer_unmatched</Code> 和{' '}
          <Code>invoice.transfer_unmatched_voided</Code> 的首次投递尝试消耗 1 个配额点数。其他事件对订阅它们的前 3
          个端点免费，之后的每个端点消耗 1 个（参见 <A href="/quasar/quotas-and-limits#payments">配额与速率限制</A>）。
        </Li>
      </Ul>
      <P>
        完整的事件列表和请求体的所有字段见 <A href="/quasar/api#api-1/tag/webhooks">API 参考</A>（英文）。
      </P>
      <Hr />
      <H2 id="local-development">💻 本地无公网 IP 调试 (Local Relay)</H2>
      <P>
        Quasar Cloud 无法直连本地 <Code>localhost</Code>。您可以在控制台配置唯一的本地节点（例如{' '}
        <Code>http://localhost:3000/api/webhooks/quasar</Code>），并通过官方 CLI 的 SSE 中继转发到本地。请保持{' '}
        <Code>quasar-sdk listen</Code> 运行：没有监听端时，投递会失败，并像其他投递一样重试；您也可以从日志中重新发送。
      </P>
      <CodeSnippet index={5} />
    </>
  );
}

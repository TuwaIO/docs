'use client';

import { PaymentsNotLive } from '@/components/PaymentsNotLive';
import type { Locale } from '@/i18n';
import { useMDXComponents } from '@/mdx-components';

import { CodeSnippet } from '../CodeSnippet';

const ORDER_URL = 'https://www.govinfo.gov/content/pkg/FR-2026-11-10/html/2026-22962.htm';
const EXTENSION_URL = 'https://www.govinfo.gov/content/pkg/FR-2026-12-08/html/2026-24887.htm';
const MEASURES_URL = 'https://www.fincen.gov/resources/statutes-and-regulations/special-measures';
const ANSWERS_URL = 'https://www.fincen.gov/sites/default/files/100/FinCEN-MEXC-FAQs.pdf';
/** The orders and the rule on institutions that are not on the list, in the Federal Register. */
const OTHER_ORDERS = {
  bitzlato: 'https://www.govinfo.gov/content/pkg/FR-2023-01-23/html/2023-01189.htm',
  pm2btc: 'https://www.govinfo.gov/content/pkg/FR-2024-10-11/html/2024-23430.htm',
  cibanco: 'https://www.govinfo.gov/content/pkg/FR-2025-06-30/html/2025-11993.htm',
  intercam: 'https://www.govinfo.gov/content/pkg/FR-2025-06-30/html/2025-11990.htm',
  vector: 'https://www.govinfo.gov/content/pkg/FR-2025-06-30/html/2025-11991.htm',
  huione: 'https://www.govinfo.gov/content/pkg/FR-2025-10-16/html/2025-19571.htm',
};

export function SpecialMeasuresLocalized({ locale }: { locale: Locale }) {
  const mdx = useMDXComponents();
  const H1 = mdx.h1 ?? 'h1';
  const H2 = mdx.h2 ?? 'h2';
  const H3 = mdx.h3 ?? 'h3';
  const P = mdx.p ?? 'p';
  const Ul = mdx.ul ?? 'ul';
  const Ol = mdx.ol ?? 'ol';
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
        <H1>Список адрес TUWA за спеціальними заходами FinCEN</H1>
        <PaymentsNotLive locale="uk" />
        <P>
          TUWA Quasar Payments перевіряє платників, адреси повернення й адреси виплат за списком адрес, що, за даними
          TUWA, належать установам, щодо яких діють спеціальні заходи FinCEN. На цій сторінці пояснено, що це за список,
          що робить Quasar, коли адреса є в ньому, і як повідомити про адресу, якої там не має бути. Це не юридична
          консультація.
        </P>
        <Hr />
        <H2 id="what-the-list-is">📋 Що це за список</H2>
        <P>
          FinCEN (Financial Crimes Enforcement Network) — бюро Міністерства фінансів США. Спеціальний захід обмежує те,
          що фінансові установи США можуть робити з іноземною установою. FinCEN запроваджує такі заходи за кількома
          законами, наприклад за розділом 311 USA PATRIOT Act (31 U.S.C. 5318A) і розділом 9714 Combating Russian Money
          Laundering Act. Деякі з них забороняють перекази установі та від неї, зокрема в криптовалюті.
        </P>
        <P>
          <strong>Цей список веде TUWA, а не FinCEN.</strong> FinCEN називає установу. Адреси додає TUWA, бо наказ може
          не називати жодного гаманця установи. У списку може бути лише остаточно ухвалений захід, який забороняє
          перекази, зокрема в криптовалюті, і лише з адресами, які називає відкрите джерело. Запропонованих заходів у
          ньому немає.
        </P>
        <P>
          Спеціальний захід — це не санкція OFAC: за списком OFAC Quasar перевіряє{' '}
          <A href="#how-it-differs-from-the-ofac-list">окремо</A>.
        </P>
        <Table>
          <thead>
            <Tr>
              <Th>Установа у списку</Th>
              <Th>Наказ</Th>
              <Th>Коли діє</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>MEXC Global</Td>
              <Td>
                Розділ 9714, <A href={ORDER_URL}>91 FR 72420</A>
              </Td>
              <Td>
                З 9 січня 2027 року (<A href={EXTENSION_URL}>91 FR 80109</A>)
              </Td>
            </Tr>
          </tbody>
        </Table>
        <P>
          Це весь список станом на 17 грудня 2026 року (версія 2). Захід враховується, лише поки він чинний, тому до 9
          січня 2027 року перевірка за цим списком нічого не знаходить.
        </P>
        <P>
          Станом на 17 грудня 2026 року чинні п’ять інших наказів, які забороняють перекази, зокрема в криптовалюті:
          щодо Bitzlato (<A href={OTHER_ORDERS.bitzlato}>88 FR 3919</A>), PM2BTC (
          <A href={OTHER_ORDERS.pm2btc}>89 FR 82499</A>), CIBanco (<A href={OTHER_ORDERS.cibanco}>90 FR 27770</A>),
          Intercam (<A href={OTHER_ORDERS.intercam}>90 FR 27777</A>) і Vector (
          <A href={OTHER_ORDERS.vector}>90 FR 27764</A>). TUWA не знайшла відкритого джерела, яке називає гаманці цих
          установ, тому цей список не виявляє їхніх платежів.
        </P>
        <P>
          Усі спеціальні заходи FinCEN перелічено на <A href={MEASURES_URL}>сторінці FinCEN</A>. Деякі з них іншого
          роду: правило щодо Huione Group (<A href={OTHER_ORDERS.huione}>90 FR 48295</A>) забороняє банкам, брокерам і
          фондам США вести для неї кореспондентські рахунки, але не забороняє переказів криптовалюти.
        </P>
        <H3 id="whom-a-measure-binds">Кого зобов’язує такий захід</H3>
        <P>
          Наказ, який забороняє перекази, зобов’язує фінансові установи США, як-от банки й money services businesses, а
          не бізнес, що приймає крипту за власні товари й послуги. Фінансова установа США тут — це та, яку наказ називає
          covered financial institution: фінансова установа за 31 CFR 1010.100(t), зокрема й money services business, що
          розташований за межами США, але повністю або значною мірою працює у США (31 CFR 1010.100(ff)). Дивіться також
          сторінку <A href="/countries/united-states#federal-rules">США</A>.
        </P>
        <P>
          Список допомагає помітити такі платежі, але не замінює ваших власних перевірок: фінансова установа США і далі
          сама відповідає за дотримання вимог.
        </P>
        <H3 id="where-the-addresses-come-from">Звідки беруться адреси</H3>
        <Ul>
          <Li>
            <strong>TUWA додає адреси вручну з відкритих джерел.</strong> Ні FinCEN, ні інші органи влади цього списку
            не публікували, не перевіряли й не схвалювали.
          </Li>
          <Li>
            <strong>Для кожної адреси у файлі вказано джерело й день, коли TUWA його прочитала.</strong> Джерело — це
            документ органів влади, публікація самої установи або публічна позначка в оглядачі блоків, яку TUWA
            перевірила вручну. У версії 2 всі адреси взято зі сторінки MEXC Global з підтвердженням резервів (proof of
            reserves), дані за 9 листопада 2026 року.
          </Li>
          <Li>
            <strong>До списку вносять лише власні гаманці установи</strong> і ніколи адреси для поповнення, які вона
            видає своїм клієнтам.
          </Li>
          <Li>
            <strong>Список неповний і може містити помилки.</strong> Адреса, якої в ньому немає, усе одно може належати
            установі.
          </Li>
        </Ul>
        <P>
          Список — це файл у коді Quasar: <Code>packages/shared/src/sanctions/fincen-special-measures.json</Code>. Він
          входить до Community Edition, тож кожен може прочитати, які адреси в ньому є й чому. Кожен вузол, на якому
          працює Payments, під час запуску завантажує список у власну базу даних, і перевірка за ним нікуди не надсилає
          адресу. Для цього списку вузол нічого не завантажує з мережі: нова версія потрапляє у Quasar Cloud з
          оновленням, а на вузол Community Edition — лише з новим релізом.
        </P>
        <Hr />
        <H2 id="how-it-differs-from-the-ofac-list">⚖️ Чим він відрізняється від списку OFAC</H2>
        <Table>
          <thead>
            <Tr>
              <Th />
              <Th>Список OFAC</Th>
              <Th>Список TUWA</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>
                <strong>Хто називає адреси</strong>
              </Td>
              <Td>OFAC, санкційне управління Міністерства фінансів США</Td>
              <Td>TUWA, з відкритих джерел</Td>
            </Tr>
            <Tr>
              <Td>
                <strong>Як оновлюється</strong>
              </Td>
              <Td>Кожен вузол щодня завантажує його з сайту OFAC</Td>
              <Td>Надходить із кожною версією Quasar</Td>
            </Tr>
            <Tr>
              <Td>
                <strong>Чи можна вимкнути</strong>
              </Td>
              <Td>У Quasar Cloud ні. У Community Edition — лише разом з усією перевіркою</Td>
              <Td>
                <A href="#turn-it-off-or-on">Так</A>, окремо
              </Td>
            </Tr>
            <Tr>
              <Td>
                <strong>Платіж, який чекає на перевірку, бо гаманець у списку</strong>
              </Td>
              <Td>Quasar не приймає й не повертає його, доки гаманець у списку</Td>
              <Td>Ви приймаєте його або повертаєте</Td>
            </Tr>
            <Tr>
              <Td>
                <strong>Повернення на адресу зі списку</strong>
              </Td>
              <Td>Відхиляється</Td>
              <Td>
                <A href="#refunds-to-a-listed-address">Вирішуєте ви</A>
              </Td>
            </Tr>
          </tbody>
        </Table>
        <Hr />
        <H2 id="what-quasar-does">🔎 Що робить Quasar</H2>
        <P>
          Quasar перевіряє гаманець, який просить котирування, гаманці, з яких надійшов платіж, адресу, на яку йде
          повернення, і адресу виплат способу оплати, коли ви його зберігаєте. Адресу EVM порівнюють у всіх мережах EVM,
          хоч би яку мережу називало її джерело.
        </P>
        <P>
          <strong>Збіг говорить про адресу, а не про покупця.</strong> Покупець, який платить просто зі свого акаунта на
          біржі, платить із гаманця біржі.
        </P>
        <P>
          Поки цей список увімкнено, Quasar Cloud завжди робить те, що сказано в першому стовпці. У Community Edition це
          залежить від AML-режиму застосунку, однакового для цього списку й інших ризиків: поле <strong>Режим</strong>{' '}
          на вкладці <strong>Комплаєнс</strong> у розділі <strong>Платіжні налаштування застосунків</strong>{' '}
          адмінпанелі.
        </P>
        <Table>
          <thead>
            <Tr>
              <Th />
              <Th>Відмовити в котируванні (типово)</Th>
              <Th>Прийняти платіж і позначити його (Community Edition)</Th>
              <Th>Не перевіряти (Community Edition)</Th>
            </Tr>
          </thead>
          <tbody>
            <Tr>
              <Td>
                <strong>Гаманець зі списку просить котирування</strong>
              </Td>
              <Td>Не отримує котирування</Td>
              <Td>Отримує котирування</Td>
              <Td>Без перевірки</Td>
            </Tr>
            <Tr>
              <Td>
                <strong>Надходить платіж із гаманця зі списку</strong>
              </Td>
              <Td>Чекає на вашу перевірку: прийміть його або поверніть</Td>
              <Td>Зараховується, а рахунок позначається</Td>
              <Td>Без перевірки</Td>
            </Tr>
            <Tr>
              <Td>
                <strong>Повернення йде на адресу зі списку</strong>
              </Td>
              <Td>Quasar спершу запитує вас</Td>
              <Td>Надсилається, а його запис позначається</Td>
              <Td>Без перевірки</Td>
            </Tr>
            <Tr>
              <Td>
                <strong>Ви зберігаєте адресу виплат зі списку</strong>
              </Td>
              <Td>Попередження; спосіб оплати зберігається</Td>
              <Td>Попередження; спосіб оплати зберігається</Td>
              <Td>Без перевірки</Td>
            </Tr>
          </tbody>
        </Table>
        <P>Чого Quasar не робить:</P>
        <Ul>
          <Li>
            <strong>Не утримує грошей і не зупиняє переказів у мережі.</strong> Платіж, який чекає на перевірку, уже
            надійшов на вашу адресу, і повернути його можете лише ви.
          </Li>
          <Li>
            <strong>Не відстежує шлях грошей.</strong> Порівнюється лише сама адреса. Кошти, які раніше пройшли через
            установу зі списку, він не знаходить.
          </Li>
          <Li>
            <strong>Не перевіряє повторно попередні платежі</strong>, коли список змінюється.
          </Li>
          <Li>
            <strong>Не подає звітів за вас.</strong> Якщо закон вимагає від вас повідомити про платіж, ви робите це
            самі.
          </Li>
        </Ul>
        <H3 id="refunds-to-a-listed-address">Повернення на адресу зі списку</H3>
        <P>
          Якщо застосунок відмовляє ризиковим платникам у котируванні, як у кожному застосунку Quasar Cloud, Quasar
          зупиняється перед поверненням на адресу зі списку й називає установу. Ви або вказуєте іншу адресу, або
          підтверджуєте цю кнопкою <strong>Повернути на цю адресу</strong>. Історія рахунку фіксує, що ви це
          підтвердили.
        </P>
        <P>Повернення на гаманець біржі може не дійти до покупця. Попросіть у нього іншу адресу.</P>
        <P>
          Якщо ви фінансова установа США, прочитайте, що FinCEN каже про криптовалюту, уже отриману від MEXC Global (
          <A href={ANSWERS_URL}>питання 5 у відповідях від 8 грудня 2026 року</A>), і порадьтеся зі своїм юристом, перш
          ніж повертати такий платіж, на цю адресу чи на іншу.
        </P>
        <P>
          Через API такий запит отримує відмову з кодом <Code>409</Code>. У помилці названо причини, а також заходи так,
          як вони записані у списку (<Code>@tuwaio/quasar-sdk</Code> передає ці поля в <Code>details</Code> своєї
          помилки):
        </P>
        <CodeSnippet index={0} />
        <P>
          Надішліть запит ще раз з іншою адресою в <Code>to</Code> або підтвердьте повернення, вказавши всі причини з{' '}
          <Code>reasons</Code>:
        </P>
        <CodeSnippet index={1} />
        <P>
          <Code>confirmReasons</Code> працює в <Code>POST /v1/payments/invoices/:id/refunds</Code> і в{' '}
          <Code>POST /v1/payments/unmatched-transfers/:id/refund</Code>, який не приймає <Code>mode</Code>. Так можна
          підтвердити спеціальні заходи й адреси з вашого власного списку (<Code>merchant:listed</Code>). Санкцію чи
          сигнал GoPlus підтвердити не можна.
        </P>
        <Hr />
        <H2 id="what-you-and-your-buyer-see">👀 Що бачите ви та ваш покупець</H2>
        <P>
          <strong>Ви</strong> бачите результат на картці рахунку в панелі керування: установу й наказ щодо неї, джерело,
          яке приписує їй адресу, і версію списку. Він лишається таким, яким був під час перевірки, навіть якщо список
          згодом зміниться. В API <Code>aml.reasons</Code> рахунку містить <Code>fincen:mexc-global</Code>, а подія{' '}
          <Code>aml.screened</Code> рахунку (<Code>GET /v1/payments/invoices/:id/events</Code>) містить подробиці в{' '}
          <Code>measures</Code>. Гаманець, який не отримав котирування, теж є в цих подіях.
        </P>
        <P>
          <strong>Покупцеві</strong> про список не повідомляють. Якщо його гаманець не отримав котирування, під час
          оформлення оплати він бачить, що гаманець не пройшов перевірку, що нічого не надіслано і що можна підключити
          інший гаманець або звернутися до вас. Якщо його платіж чекає на вашу перевірку, він бачить, що платіж записано
          і що рішення за вами.
        </P>
        <Hr />
        <H2 id="turn-it-off-or-on">🎚️ Як вимкнути чи ввімкнути</H2>
        <P>
          Перевірку за цим списком типово ввімкнено в кожному застосунку Payments. Власники й адміністратори організації
          можуть вимкнути або ввімкнути її в{' '}
          <strong>Комплаєнс і газ → AML-перевірка → Перевіряти за спеціальними заходами FinCEN</strong>. Quasar
          попросить ваш пароль, а якщо ввімкнено двофакторну автентифікацію, то й код із застосунку-автентифікатора.
          Зміна записується в <strong>Способи оплати → Історія змін</strong>. У Community Edition це налаштування{' '}
          <strong>Спеціальні заходи FinCEN</strong> на вкладці <strong>Комплаєнс</strong> у розділі{' '}
          <strong>Платіжні налаштування застосунків</strong> адмінпанелі.
        </P>
        <P>
          Коли цей список вимкнено, перевірка за списком OFAC, оракулом Chainalysis і вашим власним списком триває. Одна
          перевірка не залежить ні від цього налаштування, ні від AML-режиму: панель керування не дає додати власний
          токен, контракт якого є в цьому списку чи в списку OFAC або названий у документі органів влади.
        </P>

        <Hr />
        <H2 id="report-an-address">✉️ Як повідомити про помилкову адресу</H2>
        <P>
          Якщо адреса зі списку не належить установі, напишіть на <A href="mailto:admin@tuwa.io">admin@tuwa.io</A>,
          незалежно від того, чи вона ваша. Вкажіть адресу, її мережу та причину, чому вона не належить установі.
          Посилання на відкрите джерело допоможе. У листуванні TUWA ніколи не просить приватний ключ чи фразу
          відновлення.
        </P>
        <Ol>
          <Li>TUWA перевіряє адресу: її джерело і те, що надіслали ви.</Li>
          <Li>
            Якщо адреси не має бути у списку, TUWA її вилучає. Quasar Cloud перестає її використовувати з наступним
            оновленням, а в наступному релізі Community Edition її вже немає. Вузол Community Edition використовує її,
            доки ви не встановите цей реліз.
          </Li>
          <Li>
            Адреса лишається в попередніх релізах, у публічній історії репозиторію та в записах про платежі, перевірені
            раніше. Вона може лишитися і в копіях, які зробили інші.
          </Li>
        </Ol>
        <P>
          TUWA також вилучає адреси, коли їхній захід припиняється. Як TUWA веде цей список і що зберігає про вилучену
          адресу, сказано в <A href="https://tuwa.io/privacy?lang=uk">Політиці конфіденційності</A>.
        </P>
        <P>
          Якщо ви продавець, рішення тим часом лишається за вами: ви можете прийняти платіж або підтвердити повернення,
          як описано вище. Якщо ви покупець і ваш гаманець не пройшов перевірку, напишіть продавцю. Список OFAC може
          змінити лише сам OFAC.
        </P>
      </>
    );
  }

  // zh-CN
  return (
    <>
      <H1>TUWA 的 FinCEN 特别措施地址名单</H1>
      <PaymentsNotLive locale="zh-CN" />
      <P>
        TUWA Quasar Payments 会将付款方、退款地址和收款地址与一份地址名单进行比对，名单收录的是据 TUWA 判断属于 FinCEN
        特别措施所针对的机构的地址。本页说明这份名单是什么、地址在名单上时 Quasar
        会做什么，以及如何报告不应列入的地址。本页不是法律意见。
      </P>
      <Hr />
      <H2 id="what-the-list-is">📋 这份名单是什么</H2>
      <P>
        FinCEN（Financial Crimes Enforcement
        Network）是美国财政部下属的机构。特别措施限制美国金融机构与某一外国机构之间的往来。FinCEN
        依据多部法律采取此类措施，例如 USA PATRIOT Act 第 311 节（31 U.S.C. 5318A）和 Combating Russian Money Laundering
        Act 第 9714 节。其中一些措施禁止与该机构之间的转账，包括加密资产。
      </P>
      <P>
        <strong>此名单由 TUWA 维护，而不是 FinCEN。</strong>FinCEN 写明的是机构。地址由 TUWA
        添加，因为命令可能不列出该机构的任何钱包。只有已最终确定且禁止转账（包括加密资产）的措施才能列入名单，并且只收录由公开来源指明的地址。名单不收录拟议中的措施。
      </P>
      <P>
        特别措施不是 OFAC 制裁：Quasar 会<A href="#how-it-differs-from-the-ofac-list">另行</A>依据 OFAC 名单进行筛查。
      </P>
      <Table>
        <thead>
          <Tr>
            <Th>名单上的机构</Th>
            <Th>命令</Th>
            <Th>生效时间</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>MEXC Global</Td>
            <Td>
              第 9714 节，<A href={ORDER_URL}>91 FR 72420</A>
            </Td>
            <Td>
              自 2027 年 1 月 9 日起（<A href={EXTENSION_URL}>91 FR 80109</A>）
            </Td>
          </Tr>
        </tbody>
      </Table>
      <P>
        这是截至 2026 年 12 月 17 日的完整名单（第 2 版）。措施仅在生效期间起作用，因此在 2027 年 1 月 9
        日之前，依据此名单的筛查不会有任何发现。
      </P>
      <P>
        截至 2026 年 12 月 17 日，另有五项禁止转账（包括加密资产）的命令处于生效状态，分别针对 Bitzlato（
        <A href={OTHER_ORDERS.bitzlato}>88 FR 3919</A>）、PM2BTC（<A href={OTHER_ORDERS.pm2btc}>89 FR 82499</A>
        ）、CIBanco（<A href={OTHER_ORDERS.cibanco}>90 FR 27770</A>）、Intercam（
        <A href={OTHER_ORDERS.intercam}>90 FR 27777</A>）和 Vector（<A href={OTHER_ORDERS.vector}>90 FR 27764</A>
        ）。TUWA 未找到指明这些机构钱包的公开来源，因此此名单无法发现它们的付款。
      </P>
      <P>
        FinCEN 的全部特别措施列在 <A href={MEASURES_URL}>FinCEN 的页面</A>上。其中一些属于另一类：关于 Huione Group
        的规则（<A href={OTHER_ORDERS.huione}>90 FR 48295</A>
        ）禁止美国的银行、经纪商和基金为其开立或维持代理行账户，但不禁止加密资产转账。
      </P>
      <H3 id="whom-a-measure-binds">措施约束哪些机构</H3>
      <P>
        禁止转账的命令约束的是美国金融机构（例如银行和货币服务企业），而不是以加密资产收取自有商品和服务款项的企业。此处的美国金融机构即命令所称的
        covered financial institution：31 CFR 1010.100(t)
        所定义的金融机构，其中包括位于美国境外、但全部或相当一部分业务在美国开展的货币服务企业（31 CFR
        1010.100(ff)）。另请参阅<A href="/countries/united-states#federal-rules">美国</A>页面。
      </P>
      <P>此名单帮助您发现此类付款，但不能代替您自己的核查：美国金融机构仍需自行承担合规责任。</P>
      <H3 id="where-the-addresses-come-from">地址从何而来</H3>
      <Ul>
        <Li>
          <strong>TUWA 根据公开来源手工添加地址。</strong>FinCEN 和其他政府机构均未发布、审核或认可此名单。
        </Li>
        <Li>
          <strong>文件中的每个地址都注明来源以及 TUWA 查阅来源的日期。</strong>
          来源是政府机构的文件、该机构自己公布的信息，或经 TUWA 手工核对的区块浏览器公开标签。在第 2
          版中，所有地址都来自 MEXC Global 的储备金证明（proof of reserves）页面，数据日期为 2026 年 11 月 9 日。
        </Li>
        <Li>
          <strong>只列入机构自己的钱包</strong>，绝不列入它分配给客户的充值地址。
        </Li>
        <Li>
          <strong>名单并不完整，也可能有误。</strong>不在名单上的地址仍可能属于该机构。
        </Li>
      </Ul>
      <P>
        名单是 Quasar 源代码中的一个文件：<Code>packages/shared/src/sanctions/fincen-special-measures.json</Code>
        。Community Edition 包含此文件，因此任何人都可以查看列入了哪些地址以及原因。每个运行 Payments
        的节点在启动时将名单载入自己的数据库，依据它进行筛查不会把地址发送到任何地方。节点不会为此名单下载任何内容：新版本随更新进入
        Quasar Cloud，而 Community Edition 节点只有安装新版本后才会获得。
      </P>
      <Hr />
      <H2 id="how-it-differs-from-the-ofac-list">⚖️ 与 OFAC 名单有何不同</H2>
      <Table>
        <thead>
          <Tr>
            <Th />
            <Th>OFAC 名单</Th>
            <Th>TUWA 名单</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>
              <strong>由谁列出地址</strong>
            </Td>
            <Td>OFAC，美国财政部的制裁办公室</Td>
            <Td>TUWA，依据公开来源</Td>
          </Tr>
          <Tr>
            <Td>
              <strong>如何更新</strong>
            </Td>
            <Td>每个节点每天从 OFAC 下载</Td>
            <Td>随 Quasar 的每个版本提供</Td>
          </Tr>
          <Tr>
            <Td>
              <strong>能否关闭</strong>
            </Td>
            <Td>在 Quasar Cloud 中不能。在 Community Edition 中，只能连同全部筛查一起关闭</Td>
            <Td>
              <A href="#turn-it-off-or-on">可以</A>，单独关闭
            </Td>
          </Tr>
          <Tr>
            <Td>
              <strong>因钱包在名单上而待审核的付款</strong>
            </Td>
            <Td>钱包仍在名单上时，Quasar 既不接受也不退回该付款</Td>
            <Td>由您接受或退款</Td>
          </Tr>
          <Tr>
            <Td>
              <strong>向名单上的地址退款</strong>
            </Td>
            <Td>被拒绝</Td>
            <Td>
              <A href="#refunds-to-a-listed-address">由您决定</A>
            </Td>
          </Tr>
        </tbody>
      </Table>
      <Hr />
      <H2 id="what-quasar-does">🔎 Quasar 会做什么</H2>
      <P>
        Quasar 会核对请求报价的钱包、付款来源的钱包、退款的目标地址，以及您保存付款方式时的收款地址。EVM 地址会在所有
        EVM 网络上比对，无论其来源注明的是哪个网络。
      </P>
      <P>
        <strong>匹配结果说明的是地址，而不是买方。</strong>买方直接从交易所账户付款时，款项来自交易所的钱包。
      </P>
      <P>
        此名单开启期间，Quasar Cloud 始终按第一列处理。在 Community Edition 中，处理方式取决于应用的 AML
        模式，此名单与其他风险适用同一模式：在管理面板<strong>应用支付设置</strong>的<strong>合规</strong>标签页中设置。
      </P>
      <Table>
        <thead>
          <Tr>
            <Th />
            <Th>拒绝报价（默认）</Th>
            <Th>接受付款并标记（Community Edition）</Th>
            <Th>不筛查（Community Edition）</Th>
          </Tr>
        </thead>
        <tbody>
          <Tr>
            <Td>
              <strong>名单上的钱包请求报价</strong>
            </Td>
            <Td>拿不到报价</Td>
            <Td>可以拿到报价</Td>
            <Td>不做检查</Td>
          </Tr>
          <Tr>
            <Td>
              <strong>收到来自名单上钱包的付款</strong>
            </Td>
            <Td>等待您审核：接受或退款</Td>
            <Td>计入付款，并标记发票</Td>
            <Td>不做检查</Td>
          </Tr>
          <Tr>
            <Td>
              <strong>向名单上的地址退款</strong>
            </Td>
            <Td>Quasar 会先询问您</Td>
            <Td>退款照常进行，其记录会被标记</Td>
            <Td>不做检查</Td>
          </Tr>
          <Tr>
            <Td>
              <strong>您保存名单上的收款地址</strong>
            </Td>
            <Td>显示警告；付款方式仍会保存</Td>
            <Td>显示警告；付款方式仍会保存</Td>
            <Td>不做检查</Td>
          </Tr>
        </tbody>
      </Table>
      <P>Quasar 不会做的事：</P>
      <Ul>
        <Li>
          <strong>不持有资金，也不阻止网络上的转账。</strong>待审核的付款已经到达您的地址，只有您能退回。
        </Li>
        <Li>
          <strong>不追踪资金流向。</strong>只比对地址本身。此前经过名单上机构的资金不会被发现。
        </Li>
        <Li>
          名单变更时，<strong>不会重新筛查此前的付款</strong>。
        </Li>
        <Li>
          <strong>不代您提交报告。</strong>如果法律要求您报告某笔付款，由您自行报告。
        </Li>
      </Ul>
      <H3 id="refunds-to-a-listed-address">向名单上的地址退款</H3>
      <P>
        如果应用拒绝向有风险的付款方报价（Quasar Cloud 中的每个应用都是如此），Quasar
        会在向名单上的地址退款之前停下来，并写明该机构。您可以填写其他地址，也可以点击<strong>向此地址退款</strong>
        进行确认。发票的历史记录会记下您的确认。
      </P>
      <P>退到交易所钱包的款项可能无法到达买方。请向买方索取其他地址。</P>
      <P>
        如果您是美国金融机构，请先阅读 FinCEN 对已从 MEXC Global 收到的加密资产的说明（
        <A href={ANSWERS_URL}>2026 年 12 月 8 日问答的第 5 题</A>
        ），并在退回此类付款前咨询您的律师，无论退到此地址还是其他地址。
      </P>
      <P>
        通过 API 发起时，此类请求会被 <Code>409</Code> 拒绝。错误信息会列出原因，以及名单中记载的措施（
        <Code>@tuwaio/quasar-sdk</Code> 在其错误的 <Code>details</Code> 中提供这些字段）：
      </P>
      <CodeSnippet index={0} />
      <P>
        请在 <Code>to</Code> 中填写其他地址后重新发送请求，或使用 <Code>reasons</Code> 中的全部原因确认退款：
      </P>
      <CodeSnippet index={1} />
      <P>
        <Code>confirmReasons</Code> 可用于 <Code>POST /v1/payments/invoices/:id/refunds</Code> 和{' '}
        <Code>POST /v1/payments/unmatched-transfers/:id/refund</Code>（后者不接受 <Code>mode</Code>
        ）。它可以确认特别措施和您自己名单上的地址（<Code>merchant:listed</Code>）。制裁或 GoPlus 信号无法确认。
      </P>
      <Hr />
      <H2 id="what-you-and-your-buyer-see">👀 您和买方会看到什么</H2>
      <P>
        <strong>您</strong>
        可以在控制台的发票卡片上看到筛查结果：机构及针对它的命令、将地址归于该机构的来源，以及名单的版本。即使名单之后变更，该结果也保持筛查时的样子。在
        API 中，发票的 <Code>aml.reasons</Code> 包含 <Code>fincen:mexc-global</Code>，发票的 <Code>aml.screened</Code>{' '}
        事件（
        <Code>GET /v1/payments/invoices/:id/events</Code>）在 <Code>measures</Code>{' '}
        中包含详细信息。未能获得报价的钱包也会出现在这些事件中。
      </P>
      <P>
        <strong>买方</strong>
        不会被告知此名单。如果其钱包拿不到报价，收银页会说明钱包检查未通过、未发送任何款项，并可连接其他钱包或联系您。如果其付款正在等待您审核，收银页会说明付款已被记录，正在等待您的决定。
      </P>
      <Hr />
      <H2 id="turn-it-off-or-on">🎚️ 关闭或开启</H2>
      <P>
        每个支付应用都默认开启依据此名单的筛查。组织的所有者和管理员可以在
        <strong>合规与 Gas → AML 筛查 → 依据 FinCEN 特别措施筛查</strong>中关闭或开启。Quasar
        会要求您输入密码；如果已开启双重验证，还需输入身份验证器应用中的验证码。更改会记录在
        <strong>付款方式 → 变更历史</strong>中。在 Community Edition 中，此设置是管理面板<strong>应用支付设置</strong>的
        <strong>合规</strong>标签页上的 <strong>FinCEN 特别措施</strong>。
      </P>
      <P>
        关闭此名单后，依据 OFAC 名单、Chainalysis 预言机和您自己名单的筛查仍会继续。有一项检查不受此设置和 AML
        模式影响：如果您要添加的自有代币的合约在此名单或 OFAC 名单上，或在政府机构的文件中被点名，控制台不允许添加。
      </P>

      <Hr />
      <H2 id="report-an-address">✉️ 报告误列的地址</H2>
      <P>
        如果名单上的某个地址不属于该机构，无论它是否归您所有，都请写信至{' '}
        <A href="mailto:admin@tuwa.io">admin@tuwa.io</A>
        。请注明地址、其所在网络以及它不属于该机构的理由。附上公开来源的链接会有帮助。在往来邮件中，TUWA
        绝不会索要私钥或助记词。
      </P>
      <Ol>
        <Li>TUWA 会核查该地址：其来源以及您提供的信息。</Li>
        <Li>
          如果该地址不应列入名单，TUWA 会将其移除。Quasar Cloud 在下一次更新后不再使用它，Community Edition
          的下一个版本也不再包含它。在您安装该版本之前，Community Edition 节点仍会使用它。
        </Li>
        <Li>该地址仍会保留在更早的版本、仓库的公开历史以及此前已筛查付款的记录中，也可能保留在他人制作的副本中。</Li>
      </Ol>
      <P>
        措施终止时，TUWA 也会移除相应地址。TUWA 如何维护此名单，以及对已移除的地址保留哪些信息，请参阅
        <A href="https://tuwa.io/privacy">隐私政策</A>。
      </P>
      <P>
        如果您是商户，其间仍由您决定：您可以按上文所述接受付款或确认退款。如果您是买方且钱包未通过检查，请联系商户。OFAC
        名单只能由 OFAC 更改。
      </P>
    </>
  );
}

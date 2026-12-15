# UI тесты Testboard

Учебный проект школы QA Авито на **JavaScript и Playwright Test** для сайта [Testboard](https://testboard.avito.com/).

Сделайте **один форк** этого репозитория в свой аккаунт. В нём вы напишете первый UI-тест, затем примените Page Object и выполните лабораторную. Готовых решений в исходной заготовке нет.

Все задания доступны заранее для подготовки. **Сейчас выполняйте и сдавайте только первую практику по автоматизации UI.** Архитектуру и лабораторную можно изучить заранее; к их выполнению и сдаче переходите после соответствующих занятий и объявления преподавателя. Продолжайте работу в этом же форке.

## Задания

| Задание | Когда выполнять | Что нужно сделать | Результат |
| --- | --- | --- | --- |
| [Практика по автоматизации UI](docs/01-first-test.md) | **Сейчас** | Проверить ошибки пустой формы входа | Один тест с двумя проверками |
| [Практика по архитектуре](docs/02-architecture.md) | **Для ознакомления — следующее занятие** | После изучения ООП и архитектуры перенести первый тест на Page Object и добавить два сценария | Три независимых теста, включая вход через API с фикстурой |
| [Лабораторная работа](docs/03-laboratory.md) | **Для ознакомления — после блока практик** | Проверить создание объявлений и избранное, реализовать подготовку и очистку данных | 10 UI-тестов: 5 на публикацию объявления и 5 на избранное |

Каталоги pages, helpers, configs и fixtures уже созданы (см. «Структуру проекта» ниже); первая практика перенесена в tests/practice/login.spec.js.

## Подготовка

1. Установите [Node.js](https://nodejs.org/en/download) версии 22.15 или новее и [Git](https://git-scm.com/downloads). Используйте WebStorm или VS Code.
2. На странице [qa-course-avito/web-tests-student](https://github.com/qa-course-avito/web-tests-student) нажмите **Fork**, выберите свой аккаунт и затем **Create fork**.
3. В своём форке нажмите **Code** и скопируйте HTTPS-адрес. Клонируйте именно свой репозиторий:

```bash
git clone https://github.com/YOUR_GITHUB_LOGIN/web-tests-student.git
cd web-tests-student
npm ci
npx playwright install chromium
```

В команде замените YOUR_GITHUB_LOGIN на свой GitHub-логин. Если при создании форка изменили имя репозитория, используйте его адрес и название папки. Для отправки изменений настройте [аутентификацию GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github).

### Настройка окружения

1. Скопируйте образец настроек и заполните его данными учебного аккаунта Testboard:

```bash
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
```

```dotenv
BASE_URL=https://testboard.avito.com
E2E_USER_EMAIL=ваша_почта
E2E_USER_PASSWORD=ваш_пароль
```

2. Файл `.env` читается в `configs/environment.js` и **не попадает в Git**. Без него гостевые тесты запускаются, а тесты, которым нужен учебный аккаунт (вход через API, публикация, подготовка объявлений), падают с понятным сообщением о незаданных переменных.
3. Фотография для объявлений — `assets/test-photo.png`.

## Структура проекта

```text
configs/environment.js        BASE_URL, чтение .env, учётные данные, путь к фото
helpers/auth.js               вход через API, запись сессии в localStorage
helpers/advertisements.js     запросы к API объявлений: создать, получить, удалить, найти свои
helpers/testData.js           уникальные названия, регулярные выражения для цены и количества
fixtures/auth.fixture.js      authedPage — страница, авторизованная учебным пользователем
fixtures/advertisements.fixture.js
                              testAds — подготовка данных и очистка объявлений теста
pages/                        Page Object: локаторы и действия со страницей
pages/components/             шапка сайта и карточки объявлений (общие для нескольких страниц)
tests/practice/               практики: пустая форма входа, вход через API
tests/create/                 лабораторная, часть 1: публикация объявления (5 тестов)
tests/favorites/              лабораторная, часть 2: избранное гостя (5 тестов)
```

Правило разделения: в Page Object — локаторы и действия, в хелперах — запросы к API, в фикстурах — подготовка и очистка, в тестах — шаги пользователя и проверки.

### Подготовка и очистка данных

- Каждый тест сам готовит данные. `testAds.newAdData()` выдаёт уникальные название и описание; `testAds.createViaApi()` создаёт объявление от имени учебного аккаунта и сразу сохраняет его ID.
- Объявления, опубликованные через форму, фикстура ловит по ответу `POST /api/v1/advertisement` (201) и тоже сразу запоминает ID.
- После теста, в том числе упавшего, фикстура удаляет только объявления этого теста. Перед удалением она проверяет, что владелец объявления — учебный аккаунт. Если ответ формы не был прочитан, объявление ищется среди «своих» по точному названию теста.
- Если очистка не смогла удалить объявление, тест падает с перечнем ID и причин.
- В части 2 браузер остаётся гостем, а объявления создаются через API от имени учебного аккаунта: владелец не может добавить своё объявление в избранное.

## Запуск и отладка

```bash
# Все тесты проекта
npm test

# 10 тестов лабораторной (npm run test:lab) и три прогона подряд — 30 запусков
npx playwright test tests/create tests/favorites --repeat-each=3

# Один тест по имени
npx playwright test tests/favorites -g "при первом открытии избранное пусто"

# Видимый браузер, пошаговая отладка, интерактивный режим
npm test -- --headed
npm test -- --debug
npm test -- --ui
```

## Отчёт и trace

После запуска откройте HTML-отчёт:

```bash
npx playwright show-report      # или npm run report
```

Для упавших тестов в отчёте сохраняются screenshot и **trace** (`trace: 'retain-on-failure'`). Откройте тест в отчёте и перейдите на вкладку Trace: там видны шаги, DOM до и после действия, сетевые запросы и консоль. Локально trace можно открыть командой `npx playwright show-trace путь/к/trace.zip`. Сообщения проверок содержат ожидаемое значение, а Playwright добавляет к ним значение, которое показал интерфейс.

## Порядок сдачи

```bash
git status
git add .
git diff --cached --stat        # убедитесь, что нет .env, test-results и playwright-report
git commit -m "Add UI tests for advertisement creation and favorites"
git push origin main
git rev-parse HEAD              # SHA проверенного коммита
```

Преподавателю передайте ссылку на форк и SHA. В Git не должны попадать `.env`, пароли, токены, сохранённые сессии, `node_modules` и результаты запусков.

## Полезные ссылки

- [Playwright на JavaScript](https://playwright.dev/docs/intro)
- [Локаторы](https://playwright.dev/docs/locators)
- [Проверки expect](https://playwright.dev/docs/test-assertions)
- [Page Object](https://playwright.dev/docs/pom)
- [Спецификация API Testboard](https://testboard.avito.com/docs/swagger.json)
- [Как сделать форк репозитория](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo)

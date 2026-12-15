# UI тесты Testboard

Учебный проект школы QA для практики по архитектуре UI-тестов и лабораторной работы.

## Требования

- Node.js ≥ 22.15
- Git
- Учебный аккаунт на [Testboard](https://testboard.avito.com/)
- Фотография `assets/test-photo.png` (уже есть в репозитории)

## Настройка

```bash
npm ci
npx playwright install chromium
cp .env.example .env
# Заполните E2E_USER_EMAIL и E2E_USER_PASSWORD своим учебным аккаунтом
```

## Структура

```
pages/          — Page Object (локаторы и действия)
helpers/        — API-хелперы (login, create/delete ad)
fixtures/       — authedPage и расширенный test
configs/        — environment (BASE_URL, credentials)
tests/practice/ — тесты первой практики (пустая форма + вход через API)
tests/create/   — лабораторная: публикация объявления
tests/favorites/— лабораторная: избранное
```

## Запуск

```bash
# Все тесты
npm test

# Только лабораторная (создание + избранное)
npx playwright test tests/create tests/favorites

# Лабораторная 3 раза подряд
npx playwright test tests/create tests/favorites --repeat-each=3

# Отдельный тест
npx playwright test tests/create -g "позитивный"

# С UI / headed / debug
npm test -- --ui
npm test -- --headed
npm test -- --debug

# Отчёт
npm run report
# или
npx playwright show-report
```

## Что покрыто лабораторной

### Часть 1. Добавление объявления (tests/create)

1. Позитивный полный путь: публикация → «Мои объявления» → поиск в каталоге → карточка (название, описание, цена, фото).
2. Пустая форма → три ошибки.
3. Цена 1 000 001 → ошибка лимита, значения остаются.
4. Количество 101 → ошибка лимита.
5. Гость на `/advertisements/create` → редирект на логин.

### Часть 2. Избранное (tests/favorites)

1. Первое открытие — пусто.
2. Добавление из каталога → появляется в избранном.
3. Сохранение после reload.
4. Удаление из избранного → пусто, в каталоге снято.
5. Поиск по избранному с несуществующим словом → пусто; очистка → обе карточки.

Каждый тест работает в чистой сессии. Объявления для избранного создаются через API от имени учебного пользователя и удаляются в `finally`.

## Важно

- `.env`, токены, `test-results/`, `playwright-report/` не коммитятся.
- При падении используйте trace из HTML-отчёта.

<div align="center">

# InsightBoard

**Комплексная SaaS-платформа бизнес-аналитики — настраиваемые дашборды, коннекторы данных, отчёты и алерты под вашим контролем.**

[![Python](https://img.shields.io/badge/Python-3.12+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-5.1-092E20?style=for-the-badge&logo=django&logoColor=white)](https://www.djangoproject.com/)
[![DRF](https://img.shields.io/badge/DRF-3.15-092E20?style=for-the-badge&logo=django&logoColor=white)](https://www.django-rest-framework.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![Celery](https://img.shields.io/badge/Celery-5.4-37814A?style=for-the-badge&logo=celery&logoColor=white)](https://docs.celeryq.dev/)
[![Docker](https://img.shields.io/badge/Docker_Compose-3.9-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docs.docker.com/compose/)
[![Nginx](https://img.shields.io/badge/Nginx-1.25-009639?style=for-the-badge&logo=nginx&logoColor=white)](https://nginx.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

</div>

---

## Содержание

1. [О проекте](#1-о-проекте)
2. [Ключевые возможности](#2-ключевые-возможности)
3. [Технологический стек](#3-технологический-стек)
4. [Архитектура системы](#4-архитектура-системы)
5. [Структура проекта](#5-структура-проекта)
6. [Быстрый старт (Docker)](#6-быстрый-старт-docker)
7. [Локальная разработка](#7-локальная-разработка)
8. [Переменные окружения](#8-переменные-окружения)
9. [API и документация](#9-api-и-документация)
10. [Модули и доменная модель](#10-модули-и-доменная-модель)
11. [Коннекторы данных](#11-коннекторы-данных)
12. [Дашборды и визуализации](#12-дашборды-и-визуализации)
13. [Отчёты и планировщик](#13-отчёты-и-планировщик)
14. [Алерты и уведомления](#14-алерты-и-уведомления)
15. [Мультитенантность и безопасность](#15-мультитенантность-и-безопасность)
16. [Тестирование](#16-тестирование)
17. [Развёртывание в production](#17-развёртывание-в-production)
18. [Лицензия и поддержка](#18-лицензия-и-поддержка)

---

## 1. О проекте

**InsightBoard** — production-ready платформа бизнес-аналитики (BI-as-a-Service), объединяющая визуальный конструктор дашбордов, подключение к внешним источникам данных, генерацию отчётов, плановую рассылку и систему метрических алертов. Пользователи создают интерактивные панели с drag-and-drop сеткой виджетов, строят запросы к данным без написания SQL, экспортируют результаты в PDF и Excel, а команды совместно работают в рамках организаций с ролевым доступом.

Платформа ориентирована на **аналитиков**, **руководителей**, **продуктовые команды** и **интеграторов**, которым нужен собственный аналог Tableau / Metabase / Grafana — с полным контролем над инфраструктурой и данными.

### Что это за тип системы

InsightBoard — это **многопользовательское веб-приложение** с REST API, SPA-интерфейсом, фоновой обработкой задач и reverse-proxy перед production-стеком. Данные изолируются на уровне организации (multi-tenancy); бинарные файлы (отчёты, медиа) хранятся в файловой системе/volume, метаданные — в PostgreSQL.

| Аспект | Описание |
|--------|----------|
| **Продукт** | B2B/B2C SaaS для визуализации и мониторинга бизнес-метрик |
| **Архитектура** | Django REST API + React SPA + Celery workers + Nginx |
| **Хранилище** | PostgreSQL 16 (метаданные), Redis 7 (кэш и брокер), volumes (статика, медиа, отчёты) |
| **Аутентификация** | JWT (access + refresh), роли внутри организации |
| **Интеграции** | PostgreSQL, MySQL, REST API, CSV/Excel, Google Sheets |

---

## 2. Ключевые возможности

| Категория | Возможности |
|-----------|-------------|
| **Дашборды** | Drag-and-drop сетка (`react-grid-layout`), ресайз виджетов, шаблоны, клонирование, автообновление |
| **Виджеты** | Линейные/столбчатые/круговые диаграммы, метрические карточки, таблицы данных |
| **Данные** | Визуальный query builder, кэш схемы, периодическая синхронизация источников |
| **Отчёты** | PDF, Excel, CSV, HTML, Markdown; плановая генерация и email-доставка |
| **Алерты** | Пороговые и аномальные правила, email и webhook-уведомления |
| **Команды** | Организации, роли (owner / admin / editor / viewer), совместный доступ к дашбордам |
| **API** | OpenAPI 3 (Swagger / ReDoc), версионирование `/api/v1/` |

---

## 3. Технологический стек

### Backend

| Компонент | Технология | Назначение |
|-----------|------------|------------|
| Framework | Django 5.1 | ORM, admin, middleware |
| API | Django REST Framework 3.15 | REST endpoints, сериализаторы |
| Auth | SimpleJWT 5.4 | JWT access / refresh токены |
| Docs | drf-spectacular 0.28 | OpenAPI 3, Swagger UI |
| Tasks | Celery 5.4 + django-celery-beat | Фоновые задачи, cron-расписания |
| Cache | django-redis 5.4 | Кэширование запросов |
| Data | pandas, SQLAlchemy | Обработка и подключение к БД |
| Reports | ReportLab, WeasyPrint | PDF-генерация |
| Server | Gunicorn + WhiteNoise | WSGI, раздача статики |

### Frontend

| Компонент | Технология | Назначение |
|-----------|------------|------------|
| UI | React 18 + TypeScript 5.6 | Компонентный интерфейс |
| Build | Vite 6 | Сборка и HMR |
| State | Redux Toolkit 2.3 | Глобальное состояние |
| Charts | Recharts 2.13 | Диаграммы и графики |
| Layout | react-grid-layout 1.4 | Сетка дашборда |
| Styles | Tailwind CSS 3.4 | Utility-first стилизация |
| HTTP | Axios 1.7 | API-клиент |

### Инфраструктура

| Сервис | Образ / версия | Порт |
|--------|----------------|------|
| PostgreSQL | `postgres:16-alpine` | 5432 |
| Redis | `redis:7-alpine` | 6379 |
| Nginx | `nginx:1.25-alpine` | 80, 443 |
| Backend | custom Dockerfile | 8000 (внутри сети) |

---

## 4. Архитектура системы

```
┌─────────────────────────────────────────────────────────────────┐
│                         Клиент (браузер)                        │
└───────────────────────────────┬─────────────────────────────────┘
                                │ HTTP / WS
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Nginx (reverse proxy)                          │
│   /  → Frontend (SPA)   /api/ → Backend   /admin/ → Django      │
│   /static/  /media/  /ws/ (WebSocket)                            │
└───────┬─────────────────────────────────────┬───────────────────┘
        │                                     │
        ▼                                     ▼
┌───────────────┐                   ┌─────────────────────────────┐
│ React + Vite  │                   │  Django + DRF + Gunicorn    │
│  Redux Store  │◄──── REST/JWT ───►│  apps: accounts, dashboards │
│  Recharts     │                   │        datasources, reports │
└───────────────┘                   │        alerts, notifications│
                                    └──────┬──────────────┬───────┘
                                           │              │
                        ┌──────────────────┼──────────────┼──────────────┐
                        ▼                  ▼              ▼              ▼
                 ┌────────────┐   ┌────────────┐  ┌────────────┐  ┌──────────┐
                 │ PostgreSQL │   │   Redis    │  │   Celery   │  │  Volumes │
                 │  (мета)    │   │ кэш/брокер │  │ worker+beat│  │ media/   │
                 └────────────┘   └────────────┘  └────────────┘  └──────────┘
```

### Потоки данных

1. **Пользователь** аутентифицируется через JWT (`/api/v1/auth/`).
2. **Дашборд** загружает конфигурацию виджетов и запрашивает данные через API.
3. **DataSource** выполняет запрос (SQL / REST / файл) через сервисный слой `datasources`.
4. **Celery** обрабатывает тяжёлые операции: экспорт отчётов, проверка алертов, рассылка.
5. **Nginx** терминирует TLS (в production), проксирует API и отдаёт статику.

---

## 5. Структура проекта

```
InsightBoard/
├── backend/
│   ├── config/                 # Настройки Django, Celery, WSGI, URLs
│   │   └── settings/
│   │       ├── base.py
│   │       ├── development.py
│   │       └── production.py
│   ├── apps/
│   │   ├── accounts/           # User, Organization, Team, JWT
│   │   ├── dashboards/         # Dashboard, Widget, Layout, Share
│   │   ├── datasources/        # DataSource, Query, коннекторы
│   │   ├── visualizations/     # Конфигурации графиков
│   │   ├── reports/            # Report, Schedule, Export
│   │   ├── alerts/             # AlertRule, Condition, History
│   │   └── notifications/      # In-app и внешние уведомления
│   ├── utils/                  # Пагинация, исключения
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/                # HTTP-клиенты по доменам
│   │   ├── components/         # UI: charts, dashboard, auth, layout
│   │   ├── pages/              # Страницы приложения
│   │   ├── store/              # Redux slices
│   │   ├── hooks/              # useDebounce, useAutoRefresh
│   │   └── utils/              # Форматтеры, хелперы графиков
│   ├── package.json
│   └── Dockerfile
├── nginx/
│   └── nginx.conf              # Reverse proxy, gzip, uploads до 100 MB
├── docker-compose.yml          # Полный production-стек
├── .env.example                # Шаблон переменных окружения
└── README.md
```

---

## 6. Быстрый старт (Docker)

### Требования

- [Docker](https://docs.docker.com/get-docker/) 24+
- [Docker Compose](https://docs.docker.com/compose/) 2.x
- Git

### Запуск за 5 минут

```bash
# 1. Клонирование репозитория
git clone https://github.com/NodirOdilov/InsightBoard.git
cd InsightBoard

# 2. Настройка окружения
cp .env.example .env
# Отредактируйте SECRET_KEY, пароли БД и SMTP при необходимости

# 3. Сборка и запуск всего стека
docker compose up --build -d

# 4. Создание суперпользователя (миграции выполняются автоматически)
docker compose exec backend python manage.py createsuperuser
```

### Точки входа

| Сервис | URL | Описание |
|--------|-----|----------|
| Frontend | http://localhost | React SPA |
| API | http://localhost/api/v1/ | REST API |
| Admin | http://localhost/admin/ | Django Admin |
| Swagger | http://localhost/api/docs/ | Интерактивная документация |
| ReDoc | http://localhost/api/redoc/ | Альтернативная документация |

### Полезные команды Docker

```bash
# Просмотр логов
docker compose logs -f backend celery_worker

# Остановка стека
docker compose down

# Полная очистка (включая volumes — удалит данные БД!)
docker compose down -v

# Перезапуск отдельного сервиса
docker compose restart backend
```

---

## 7. Локальная разработка

### Backend (без Docker)

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate
# Linux / macOS
source venv/bin/activate

pip install -r requirements.txt

# Убедитесь, что PostgreSQL и Redis запущены локально
export DATABASE_URL=postgres://insightboard:insightboard_secret@localhost:5432/insightboard
export DJANGO_SETTINGS_MODULE=config.settings.development

python manage.py migrate
python manage.py runserver
```

### Frontend (без Docker)

```bash
cd frontend
npm install
npm run dev          # Vite dev-server, обычно http://localhost:5173
```

### Celery (фоновые задачи)

```bash
cd backend

# Worker
celery -A config worker -l info

# Планировщик (beat)
celery -A config beat -l info --scheduler django_celery_beat.schedulers:DatabaseScheduler
```

---

## 8. Переменные окружения

Полный список — в файле [`.env.example`](.env.example).

| Переменная | По умолчанию | Описание |
|------------|--------------|----------|
| `DJANGO_ENV` | `development` | Профиль настроек (`development` / `production`) |
| `SECRET_KEY` | — | Секретный ключ Django (**обязательно сменить в production**) |
| `DEBUG` | `True` | Режим отладки |
| `DATABASE_URL` | postgres://… | Строка подключения к PostgreSQL |
| `REDIS_URL` | redis://redis:6379/0 | Кэш Redis |
| `CELERY_BROKER_URL` | redis://redis:6379/1 | Брокер сообщений Celery |
| `CORS_ALLOWED_ORIGINS` | localhost | Разрешённые origins для CORS |
| `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` | `60` | Время жизни access-токена |
| `JWT_REFRESH_TOKEN_LIFETIME_DAYS` | `7` | Время жизни refresh-токена |
| `MAX_UPLOAD_SIZE_MB` | `50` | Лимит загрузки файлов |
| `EMAIL_HOST` | smtp.gmail.com | SMTP для отчётов и алертов |

---

## 9. API и документация

Базовый префикс: **`/api/v1/`**

### Аутентификация

| Endpoint | Метод | Описание |
|----------|-------|----------|
| `/api/v1/auth/register/` | `POST` | Регистрация пользователя |
| `/api/v1/auth/login/` | `POST` | Получение JWT-пары |
| `/api/v1/auth/refresh/` | `POST` | Обновление access-токена |
| `/api/v1/auth/logout/` | `POST` | Выход (blacklist refresh) |

### Основные ресурсы

| Endpoint | Методы | Описание |
|----------|--------|----------|
| `/api/v1/dashboards/` | `GET`, `POST` | Список / создание дашбордов |
| `/api/v1/dashboards/{id}/` | `GET`, `PUT`, `PATCH`, `DELETE` | Детали дашборда |
| `/api/v1/dashboards/{id}/widgets/` | `GET`, `POST` | Виджеты дашборда |
| `/api/v1/datasources/` | `GET`, `POST` | Источники данных |
| `/api/v1/datasources/{id}/query/` | `POST` | Выполнение запроса |
| `/api/v1/visualizations/` | `GET`, `POST` | Конфигурации визуализаций |
| `/api/v1/reports/` | `GET`, `POST` | Отчёты |
| `/api/v1/reports/{id}/export/` | `POST` | Экспорт отчёта |
| `/api/v1/alerts/` | `GET`, `POST` | Правила алертов |
| `/api/v1/notifications/` | `GET` | Уведомления пользователя |

> Интерактивная документация: **Swagger UI** — `/api/docs/`, **ReDoc** — `/api/redoc/`.

---

## 10. Модули и доменная модель

```
Organization (tenant)
    ├── User (owner | admin | editor | viewer)
    ├── Team
    ├── DataSource ──► DataQuery ──► QueryResult
    ├── Dashboard ──► Widget ──► WidgetLayout
    │       └── DashboardShare
    ├── Visualization
    ├── Report ──► ReportSchedule ──► ReportExport
    ├── AlertRule ──► AlertCondition ──► AlertHistory
    └── Notification
```

Каждая сущность привязана к **организации** — это обеспечивает строгую изоляцию данных между клиентами SaaS.

---

## 11. Коннекторы данных

| Тип | Идентификатор | Описание |
|-----|---------------|----------|
| PostgreSQL | `postgresql` | Прямое SQL-подключение |
| MySQL | `mysql` | Прямое SQL-подключение |
| REST API | `rest_api` | HTTP JSON endpoints |
| CSV | `csv` | Загрузка CSV-файлов |
| Excel | `excel` | Загрузка XLSX |
| Google Sheets | `google_sheets` | OAuth2 + Google API |
| JSON | `json` | JSON endpoint |

Каждый источник поддерживает **кэш схемы**, **статус синхронизации** и настраиваемый **интервал автообновления** (в минутах).

---

## 12. Дашборды и визуализации

- **Сетка виджетов** — drag-and-drop, изменение размера, сохранение layout в JSON.
- **Типы виджетов** — line, bar, pie, metric card, data table.
- **Автообновление** — настраиваемый интервал на уровне дашборда (`auto_refresh_seconds`).
- **Шаблоны** — флаг `is_template` для переиспользования конфигураций.
- **Публичный доступ** — `is_public` для read-only шаринга.
- **Клонирование** — метод `Dashboard.clone()` копирует все виджеты.

---

## 13. Отчёты и планировщик

| Формат | Библиотека | Применение |
|--------|------------|------------|
| PDF | ReportLab, WeasyPrint | Печатные отчёты |
| Excel | openpyxl, xlsxwriter | Табличные выгрузки |
| CSV | pandas | Сырые данные |
| HTML / Markdown | Jinja2, Markdown | Веб-отчёты |

**Celery Beat** (DatabaseScheduler) управляет cron-расписаниями: автоматическая генерация и доставка отчётов на email.

---

## 14. Алерты и уведомления

- **Уровни серьёзности**: info → warning → critical → emergency
- **Условия**: пороговые значения, сравнение с предыдущим периодом
- **Каналы**: email, webhook, in-app notifications
- **История**: `AlertHistory` фиксирует каждое срабатывание
- **Интервал проверки**: настраивается через `ALERT_CHECK_INTERVAL_SECONDS`

---

## 15. Мультитенантность и безопасность

| Механизм | Реализация |
|----------|------------|
| Изоляция данных | ForeignKey на `Organization` во всех доменных моделях |
| Аутентификация | JWT (SimpleJWT) + blacklist refresh-токенов |
| Авторизация | Роли: owner, admin, editor, viewer |
| CORS | `django-cors-headers`, whitelist origins |
| Статика | WhiteNoise + Nginx |
| Секреты | `python-decouple`, переменные окружения |
| Шифрование | `cryptography` для чувствительных полей коннекторов |

### Тарифные планы (модель Organization)

| План | Пользователи | Дашборды | Источники |
|------|-------------|----------|-----------|
| Free | 5 | 10 | 5 |
| Starter | — | — | — |
| Professional | — | — | — |
| Enterprise | — | — | — |

> Лимиты задаются полями `max_users`, `max_dashboards`, `max_datasources` в модели `Organization`.

---

## 16. Тестирование

```bash
# Backend — unit и integration тесты Django
docker compose exec backend python manage.py test

# Frontend — линтер
cd frontend && npm run lint

# С покрытием (при наличии coverage)
docker compose exec backend coverage run manage.py test
docker compose exec backend coverage report
```

---

## 17. Развёртывание в production

### Чеклист

- [ ] Установить `DJANGO_ENV=production`
- [ ] Сгенерировать надёжный `SECRET_KEY` (≥ 50 символов)
- [ ] Отключить `DEBUG=False`
- [ ] Настроить `ALLOWED_HOSTS` и `CORS_ALLOWED_ORIGINS`
- [ ] Подключить TLS-сертификаты к Nginx (Let's Encrypt / certbot)
- [ ] Настроить SMTP для отчётов и алертов
- [ ] Настроить резервное копирование PostgreSQL и volumes
- [ ] Ограничить доступ к портам 5432 и 6379 (только внутренняя сеть Docker)

### Масштабирование

```bash
# Увеличение числа Gunicorn workers (в docker-compose command)
gunicorn config.wsgi:application --workers 8 --threads 2

# Увеличение concurrency Celery
celery -A config worker -l info --concurrency=8
```

---

## 18. Лицензия и поддержка

### Лицензия

Проект распространяется под лицензией **MIT**. Подробности — в файле [LICENSE](LICENSE).

### Поддержка и обратная связь

| Канал | Ссылка |
|-------|--------|
| Issues | [GitHub Issues](https://github.com/NodirOdilov/InsightBoard/issues) |
| Discussions | [GitHub Discussions](https://github.com/NodirOdilov/InsightBoard/discussions) |
| Pull Requests | Приветствуются! Следуйте conventional commits |

### Благодарности

Создано с использованием лучших практик экосистем **Django**, **React** и **Docker** — для команд, которым нужна современная BI-платформа без vendor lock-in.

---

<div align="center">

**InsightBoard** — ваши данные. Ваши дашборды. Ваш контроль.

Made with care for analysts, teams, and builders.

</div>

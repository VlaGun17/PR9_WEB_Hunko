# Практична робота № 9

**Тема:** Реалізація автентифікації та рольової авторизації

**Предметна область (варіант 5):** Онлайн-аптека. Ролі: `ADMIN`, `PHARMACIST`, `PATIENT`.

## Мета роботи

- Опанувати принципи побудови безпечної підсистеми автентифікації та авторизації у серверних застосунках NestJS.
- Навчитися безпечно хешувати та верифікувати паролі користувачів за допомогою бібліотеки bcrypt.
- Засвоїти роботу з протоколом JSON Web Token (JWT), налаштувати генерацію та підписування токенів за допомогою `@nestjs/jwt`.
- Навчитися захищати маршрути контролерів за допомогою `@nestjs/passport` та стратегії `passport-jwt`.
- Опанувати створення кастомних параметричних декораторів (`@CurrentUser()`) та метаданих (`@Public()`).
- Спроєктувати та реалізувати систему рольового контролю доступу (RBAC) за допомогою enum, рефлексії метаданих (`Reflector`) та авторизаційних гардів (`RolesGuard`).

## Опис проєкту

Серверний застосунок на NestJS із підсистемою безпеки для каталогу товарів онлайн-аптеки. Дані зберігаються в PostgreSQL через TypeORM.

У проєкті реалізовано **рівень 1 (базовий)** та **рівень 2 (середній)**.

### Рівень 1. Автентифікація

- `UserEntity` (id, email, passwordHash, role, createdAt, updatedAt) та модулі `UsersModule`, `AuthModule`.
- `POST /auth/register`: валідація email і пароля (мінімум 6 символів), перевірка унікальності email (`ConflictException`), хешування пароля через `bcrypt.hash()` (10 раундів солі), збереження користувача з роллю `PATIENT`.
- `POST /auth/login`: перевірка пароля через `bcrypt.compare()`, при помилці `UnauthorizedException('Невірні облікові дані')`, видача JWT Access Token з payload `{ sub, email, role }` (час життя 15 хвилин).
- `JwtStrategy` витягує Bearer-токен із заголовка `Authorization`.
- `GET /auth/me` повертає профіль авторизованого користувача без `passwordHash`.

### Рівень 2. Декоратори та RBAC

- `@CurrentUser()` повертає поточного користувача або окреме поле (`@CurrentUser('id')`).
- `@Public()` позначає відкриті маршрути.
- Глобальний `JwtAuthGuard` (через `APP_GUARD`) перевіряє токен для всіх маршрутів, крім позначених `@Public()`.
- `@Roles(...roles)` записує дозволені ролі в метадані, `RolesGuard` порівнює їх із роллю користувача через `Reflector` і при невідповідності кидає `ForbiddenException('Недостатньо прав для виконання операції')`.
- Каталог товарів (`/items`):

| Маршрут | Доступ |
|---|---|
| `GET /items`, `GET /items/:id` | публічний (`@Public()`) |
| `POST /items`, `PATCH /items/:id`, `DELETE /items/:id` | `PHARMACIST`, `ADMIN` |

## Структура проєкту

```
src/
├── main.ts
├── app.module.ts
├── users/   (role.enum, user.entity, users.service, users.module)
├── auth/    (auth.module, auth.controller, auth.service, jwt.strategy,
│             jwt-auth.guard, roles.guard, current-user.decorator,
│             public.decorator, roles.decorator, dto/)
└── items/   (item.entity, items.service, items.controller, items.module, dto/)
requests.http
```

## Технічне забезпечення

Node.js 18+, npm, Docker (PostgreSQL), Visual Studio Code з розширенням REST Client.
Бібліотеки: NestJS, `@nestjs/typeorm`, `typeorm`, `pg`, `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`, `bcrypt`, `class-validator`, `class-transformer`.

## Інструкція запуску

1. Запустити PostgreSQL у Docker:

   ```bash
   docker run -d --name pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16
   ```

   Параметри підключення (`postgres` / `postgres`, `localhost:5432`) задані в `src/app.module.ts`.

2. Встановити залежності:

   ```bash
   npm install
   ```

3. Запустити застосунок:

   ```bash
   npm run start:dev
   ```

   Сервер стартує на `http://localhost:3002`. Таблиці створюються автоматично (`synchronize: true`).

4. Відкрити `requests.http` у VS Code і виконувати запити по черзі кнопкою «Send Request».

   Щоб перевірити успішне створення товару, змініть роль користувача на `PHARMACIST` у таблиці `users` і залогіньтесь заново.

## Демонстрація роботи

### Реєстрація користувача

`POST /auth/register` повертає `201 Created`, роль `PATIENT`, поле `passwordHash` у відповіді відсутнє.

![Реєстрація](screenshots/04-register.png)

### Логін і отримання Access Token

`POST /auth/login` повертає `201 Created` та `accessToken`.

![Логін](screenshots/03-login.png)

### Профіль авторизованого користувача

`GET /auth/me` із заголовком `Authorization: Bearer <token>` повертає `200 OK`.

![Профіль](screenshots/02-get-me.png)

### Публічний перегляд товарів

`GET /items` без токена повертає `200 OK` (маршрут позначено `@Public()`).

![Публічний маршрут](screenshots/01-get-items.png)

### Спроба створення товару без токена

`POST /items` без токена повертає `401 Unauthorized`.

![401](screenshots/15-401-unauthorized.png)

### Перевірка RBAC: користувач PATIENT

`POST /items` з токеном звичайного користувача повертає `403 Forbidden` з повідомленням «Недостатньо прав для виконання операції».

![403](screenshots/16-403-forbidden.png)

### Файл запитів `requests.http`

![requests.http](screenshots/14-requests-http.png)

## Ключові фрагменти коду

### Сутність користувача

![UserEntity](screenshots/13-user-entity.png)

### Модулі

![UsersModule](screenshots/12-users-module.png)

![AuthModule](screenshots/11-auth-module.png)

### Сервіс автентифікації (bcrypt, JWT)

![AuthService](screenshots/10-auth-service.png)

### Контролер автентифікації

![AuthController](screenshots/07-auth-controller.png)

### JwtStrategy

![JwtStrategy](screenshots/09-jwt-strategy.png)

### Глобальний JwtAuthGuard

![JwtAuthGuard](screenshots/08-jwt-auth-guard.png)

### Декоратори `@Public()`, `@CurrentUser()`, `@Roles()`

![Public](screenshots/05-public-decorator.png)

![CurrentUser](screenshots/06-current-user-decorator.png)

![Roles](screenshots/19-roles-decorator.png)

### RolesGuard

![RolesGuard](screenshots/18-roles-guard.png)

### Контролер товарів

![ItemsController](screenshots/17-items-controller.png)

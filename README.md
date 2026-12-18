# Malabna

Malabna is a web app for booking sports fields (pitches) in Egypt. Players search for a pitch, pick a date and time and send a booking request. Field owners manage their own pitches and approve or reject the requests that come in. Admins oversee every account, field and booking in the system.

The repository holds two applications:

| Part | Folder | Stack |
| --- | --- | --- |
| REST API | `Backend/malabna` | Java 17, Spring Boot 4.1.3, Spring Security + JWT, Spring Data JPA, MySQL |
| Web client | repository root (`src/`) | Angular 14, TypeScript 4.7, RxJS 7.5 |

---

## Tech stack

### Backend (`Backend/malabna/pom.xml`)

| Dependency | Version |
| --- | --- |
| Spring Boot (parent) | 4.1.3 |
| Java | 17 |
| Spring Web MVC | from the Boot parent |
| Spring Data JPA (Hibernate) | from the Boot parent |
| Spring Security | from the Boot parent |
| jjwt (API, impl, jackson) | 0.13.0 |
| MySQL driver (`mysql-connector-j`) | from the Boot parent |
| Lombok | 1.18.42 |
| Build tool | Maven Wrapper (`mvnw`, `mvnw.cmd`) |

Password hashing is BCrypt (`BCryptPasswordEncoder`). Authentication is stateless: every request carries a JWT in the `Authorization: Bearer <token>` header.

### Frontend (`package.json`)

| Dependency | Version |
| --- | --- |
| Angular (`@angular/*`) | ^14.2.0 |
| Angular CLI / devkit | ~14.2.13 |
| TypeScript | ~4.7.2 |
| RxJS | ~7.5.0 |
| zone.js | ~0.11.4 |
| Icons (`lucide-angular`) | ^1.0.0 |
| Tests | Karma 6.4 + Jasmine 4.3 |

There is no UI framework and no state library. Styling is hand-written CSS: global design tokens (colors, spacing, radius, type scale) live in `src/styles.css`, and each component has its own `.css` file.

---

## Repository layout

```
.
├── README.md
├── angular.json, package.json, tsconfig*.json, karma.conf.js   # Angular workspace
├── src/                                                         # Angular app
│   ├── app/
│   │   ├── app.module.ts                 # root module, Lucide icon registration
│   │   ├── app-routing.module.ts         # every route
│   │   ├── app.component.*               # navbar + router outlet + footer
│   │   ├── components/
│   │   │   ├── navbar/, footer/          # site chrome
│   │   │   └── confirmation-dialog.component.ts   # shared in-app confirm dialog
│   │   ├── guards/                       # auth.guard.ts, role.guard.ts
│   │   ├── interceptors/auth.interceptor.ts       # adds the JWT, handles 401/403
│   │   ├── models/                       # user, field, booking interfaces
│   │   ├── pages/                        # one folder per screen
│   │   │   ├── home/, fields/, field-details/
│   │   │   ├── my-bookings/
│   │   │   ├── owner-dashboard/, admin-dashboard/
│   │   │   └── login/, register/, error/, not-found/
│   │   └── services/                     # auth, field, booking, admin API clients
│   ├── environments/                     # environment.ts, environment.prod.ts
│   ├── assets/, styles.css, index.html
└── Backend/
    └── malabna/
        ├── pom.xml, mvnw, mvnw.cmd
        └── src/main/java/com/malabna/malabna/
            ├── MalabnaApplication.java        # entry point
            ├── config/                        # SecurityConfig, PasswordConfig
            ├── controller/                    # Auth, User, Field, Booking, AdminDashboard
            ├── dto/                           # request/response shapes
            ├── entity/                        # User, Field, Booking
            ├── exception/                     # custom exceptions + GlobalExceptionHandler
            ├── repository/                    # Spring Data JPA interfaces
            ├── security/                      # JwtService, JwtAuthenticationFilter, CustomUserDetailsService
            └── service/                       # interfaces + implementations
        └── src/main/resources/application.properties
```

---

## Running it locally

### 1. Prerequisites

- JDK 17 (`java -version`)
- MySQL 8 (server running locally)
- Node.js 16 LTS or newer with npm (Angular 14 has no `engines` field in `package.json`, but 16+ is what it is built and tested with)

### 2. Create the database

```sql
CREATE DATABASE IF NOT EXISTS malabna
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Tables are created automatically. The backend runs with `spring.jpa.hibernate.ddl-auto=update`, so Hibernate creates and updates the `users`, `fields` and `bookings` tables from the entity classes on startup. There is no migration tool (no Flyway or Liquibase) and no `.sql` file in the repository.

If you prefer to create the schema by hand, this is what the entities map to:

```sql
CREATE TABLE users (
  id        BIGINT NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(255),
  email     VARCHAR(255),
  password  VARCHAR(255),
  phone     VARCHAR(255),
  role      VARCHAR(255),          -- PLAYER | OWNER | ADMIN
  status    VARCHAR(255),          -- ACTIVE | PENDING | SUSPENDED
  PRIMARY KEY (id)
);

CREATE TABLE fields (
  id             BIGINT NOT NULL AUTO_INCREMENT,
  name           VARCHAR(255),
  location       VARCHAR(255),
  description    VARCHAR(255),
  price_per_hour DOUBLE,
  image_url      VARCHAR(255),
  sport_type     VARCHAR(255),
  available      BIT(1),
  owner_id       BIGINT,
  PRIMARY KEY (id),
  CONSTRAINT fk_fields_owner FOREIGN KEY (owner_id) REFERENCES users (id)
);

CREATE TABLE bookings (
  id           BIGINT NOT NULL AUTO_INCREMENT,
  player_id    BIGINT,
  field_id     BIGINT,
  booking_date DATE,
  start_time   TIME,
  end_time     TIME,
  status       VARCHAR(255),       -- PENDING | APPROVED | REJECTED
  PRIMARY KEY (id),
  CONSTRAINT fk_bookings_player FOREIGN KEY (player_id) REFERENCES users (id),
  CONSTRAINT fk_bookings_field  FOREIGN KEY (field_id)  REFERENCES fields (id)
);
```

**The `status` column matters.** It was added after the first version of the schema. On an older database, `ddl-auto=update` adds the column but leaves existing rows empty, and an empty status locks people out: login and the JWT filter both require `ACTIVE`. Fix old rows once with:

```sql
UPDATE users SET status = 'ACTIVE' WHERE status IS NULL;
-- owner accounts that were never reviewed should instead be:
-- UPDATE users SET status = 'PENDING' WHERE status IS NULL AND role = 'OWNER';
```

### 3. Start the backend

The datasource is configured entirely through environment variables, with no defaults. The app will not start until they are set.

macOS / Linux:

```bash
export DB_URL='jdbc:mysql://localhost:3306/malabna?useSSL=false&serverTimezone=UTC'
export DB_USERNAME='root'
export DB_PASSWORD='your-password'
cd Backend/malabna
./mvnw spring-boot:run
```

Windows (PowerShell):

```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/malabna?useSSL=false&serverTimezone=UTC"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your-password"
cd Backend\malabna
.\mvnw.cmd spring-boot:run
```

Or set the same three variables in the IDE run configuration (IntelliJ IDEA: Run > Edit Configurations > Environment variables).

The API starts on **http://localhost:8080** (there is no `server.port` override). SQL statements are printed to the console because `spring.jpa.show-sql=true`.

Build a jar instead of running from source:

```bash
cd Backend/malabna
./mvnw clean package
java -jar target/malabna-0.0.1-SNAPSHOT.jar
```

### 4. Start the frontend

```bash
npm install
npm start
```

`npm start` runs `ng serve`. The dev server is on **http://localhost:4200** and reloads on file changes. In development the app calls the API at `http://localhost:8080/api`.

Production build:

```bash
npm run build -- --configuration production
```

Output goes to `dist/`.

### 5. Create the first admin

Registration only accepts `PLAYER` and `OWNER`, and there is no seed data or bootstrap code, so the first admin is made by hand. The simplest route is to register a normal account in the app (so the password is hashed correctly) and then promote it:

```sql
UPDATE users SET role = 'ADMIN', status = 'ACTIVE' WHERE email = 'you@example.com';
```

If you insert the row directly instead, `password` must already be a BCrypt hash and `status` must be `'ACTIVE'`, otherwise login is refused.

---

## Configuration

### Backend — `Backend/malabna/src/main/resources/application.properties`

| Key | Value in the repo | Notes |
| --- | --- | --- |
| `spring.application.name` | `malabna` | |
| `spring.datasource.url` | `${DB_URL}` | required, e.g. `jdbc:mysql://localhost:3306/malabna?useSSL=false&serverTimezone=UTC` |
| `spring.datasource.username` | `${DB_USERNAME}` | required |
| `spring.datasource.password` | `${DB_PASSWORD}` | required |
| `spring.jpa.hibernate.ddl-auto` | `update` | Hibernate manages the schema |
| `spring.jpa.show-sql` | `true` | prints SQL to the console |

### JWT

The signing key and lifetime are constants in `security/JwtService.java`, not properties:

- `SECRET_KEY` — a Base64 string hardcoded in the class; it is decoded and used as an HMAC key.
- `EXPIRATION_TIME` — `1000 * 60 * 60 * 24`, so tokens last 24 hours.
- The token carries the user's email as `subject` and their role as a `role` claim.

### CORS

`config/SecurityConfig.java` allows exactly one origin, `http://localhost:4200`, with methods `GET, POST, PUT, PATCH, DELETE, OPTIONS`, any headers, credentials allowed and a one hour preflight cache. Any other origin is rejected by the browser.

### Frontend — `src/environments/`

| File | `apiUrl` | Used by |
| --- | --- | --- |
| `environment.ts` | `http://localhost:8080/api` | `ng serve`, development builds |
| `environment.prod.ts` | `/api` | production builds (`fileReplacements` in `angular.json`) |

The production value assumes the built files and the API are served from the same origin behind a reverse proxy. Nothing in the repo sets up that proxy.

---

## Roles and permissions

There are three roles, stored as a plain string in `users.role`.

| Role | Can do |
| --- | --- |
| `PLAYER` | Browse fields, book a free slot, see and track their own bookings |
| `OWNER` | Everything a visitor can do, plus create, edit, delete and toggle availability of **their own** fields, and approve or reject bookings on their own fields |
| `ADMIN` | See dashboard totals, list and edit every account, change account role and status, delete accounts, see every field and every booking, approve or reject any booking, delete any booking |

Admin-only access is layered twice: `SecurityConfig` restricts `/api/admin/**` and `/api/users/**` to `ROLE_ADMIN`, and the service layer repeats the check (`isAdmin()`) before returning data.

### Account status

| Status | Meaning |
| --- | --- |
| `ACTIVE` | Normal account; can sign in and use the API |
| `PENDING` | Owner registered but not reviewed yet; login is refused with *"Your owner account is waiting for admin approval"* |
| `SUSPENDED` | Blocked by an admin; login is refused with *"Your account has been suspended"* |

Registration sets `PENDING` for owners and `ACTIVE` for players. Login checks the status and refuses anything that is not `ACTIVE`. The JWT filter checks it again on every request, so suspending an account with a live token blocks that token immediately (HTTP 403, `{"message":"Your account is not active"}`), and the Angular interceptor signs the user out when it sees that response.

### How the first admin is created

Register any account, then run the `UPDATE users SET role = 'ADMIN', status = 'ACTIVE' ...` statement from step 5 above. Only an existing admin can promote anyone else through the UI or the API.

---

## Data model

Three tables, mapped by the JPA entities in `entity/`.

### `users` — `User.java`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | BIGINT | primary key, auto increment |
| `full_name` | VARCHAR(255) | |
| `email` | VARCHAR(255) | login name; uniqueness is checked in the service, not by a DB constraint |
| `password` | VARCHAR(255) | BCrypt hash; never serialised in responses (`@JsonProperty(WRITE_ONLY)`) |
| `phone` | VARCHAR(255) | |
| `role` | VARCHAR(255) | `PLAYER`, `OWNER` or `ADMIN` |
| `status` | VARCHAR(255) | `ACTIVE`, `PENDING` or `SUSPENDED` |

### `fields` — `Field.java`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | BIGINT | primary key |
| `name` | VARCHAR(255) | |
| `location` | VARCHAR(255) | area / address text |
| `description` | VARCHAR(255) | |
| `price_per_hour` | DOUBLE | display only; no payment is taken |
| `image_url` | VARCHAR(255) | a link, not an upload |
| `sport_type` | VARCHAR(255) | free text, e.g. football, padel |
| `available` | BIT(1) | one flag for the whole field; defaults to true |
| `owner_id` | BIGINT | FK to `users.id` (`@ManyToOne`) |

### `bookings` — `Booking.java`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | BIGINT | primary key |
| `player_id` | BIGINT | FK to `users.id` (`@ManyToOne`) |
| `field_id` | BIGINT | FK to `fields.id` (`@ManyToOne`) |
| `booking_date` | DATE | `LocalDate` |
| `start_time` | TIME | `LocalTime` |
| `end_time` | TIME | `LocalTime` |
| `status` | VARCHAR(255) | `PENDING` on creation, then `APPROVED` or `REJECTED` |

Relationships: one owner has many fields; one field has many bookings; one player has many bookings. `users` is referenced by both `fields` and `bookings`.

---

## API surface

Base URL: `http://localhost:8080/api`. Every response is JSON. Errors come back as `{"message": "..."}` with status 400, 401, 403, 404, 409 or 500 (see `exception/GlobalExceptionHandler.java`).

"Who" reflects what the code actually enforces. Where a rule is checked in the service instead of `SecurityConfig`, it is noted.

### Auth

| Method | Path | Who | Returns |
| --- | --- | --- | --- |
| POST | `/auth/login` | public | `{ token, id, fullName, email, role }`. 401 on bad credentials, 403 if the account is PENDING, SUSPENDED or not ACTIVE |

### Users

| Method | Path | Who | Returns |
| --- | --- | --- | --- |
| POST | `/users/register` | public | `{ id, fullName, email, phone, role, status }`. 409 if the email exists, 400 on validation (role must be `PLAYER` or `OWNER`, password at least 8 characters) |
| GET | `/users/me` | any signed-in user | the current user as `{ id, fullName, email, phone, role, status }` |
| GET | `/users` | ADMIN | all users (raw `User` entities, password hidden) |
| GET | `/users/{id}` | ADMIN | one user |
| PUT | `/users/{id}` | ADMIN | the updated user. Updates `fullName`, `email`, `phone`, `role`; the password is re-hashed only if a non-blank value is sent |
| DELETE | `/users/{id}` | ADMIN | empty body. 409 if an owner still has fields or a player still has bookings |

### Fields

| Method | Path | Who | Returns |
| --- | --- | --- | --- |
| GET | `/fields` | public | all fields as `{ id, name, location, description, pricePerHour, imageUrl, sportType, available, ownerId }` |
| GET | `/fields/{id}` | public | one field, 404 if missing |
| GET | `/fields/owner/{ownerId}` | public | that owner's fields |
| GET | `/fields/available` | public | fields with `available = true` |
| POST | `/fields` | OWNER (for themselves) or ADMIN (may set `ownerId`) | the created field. 400 if the chosen owner is not an OWNER |
| PUT | `/fields/{id}` | the field's owner or ADMIN | the updated field |
| PATCH | `/fields/{id}/availability?available=true\|false` | the field's owner or ADMIN | the field with the new flag |
| DELETE | `/fields/{id}` | the field's owner or ADMIN | empty body. 409 if the field has any bookings |

### Bookings

| Method | Path | Who | Returns |
| --- | --- | --- | --- |
| POST | `/bookings` | PLAYER | the new booking `{ id, playerId, fieldId, fieldName, bookingDate, startTime, endTime, status }`, status `PENDING`. The player is taken from the JWT, not the body. 409 if the field is unavailable or the slot overlaps a PENDING/APPROVED booking; 400 for a past date or `endTime <= startTime` |
| GET | `/bookings` | ADMIN | every booking |
| GET | `/bookings/{id}` | ADMIN, the booking's player, or the owner of the field | one booking |
| GET | `/bookings/player/{playerId}` | that player or ADMIN | the player's bookings |
| GET | `/bookings/owner/{ownerId}` | that owner or ADMIN | bookings across the owner's fields |
| GET | `/bookings/field/{fieldId}/date?date=YYYY-MM-DD` | public | booked slots as `[{ startTime, endTime }]` for PENDING and APPROVED bookings |
| PATCH | `/bookings/{id}/status?status=APPROVED\|REJECTED` | the field's owner or ADMIN | the updated booking. Status is a query parameter, not a body |
| DELETE | `/bookings/{id}` | ADMIN | empty body |

### Admin dashboard

| Method | Path | Who | Returns |
| --- | --- | --- | --- |
| GET | `/admin/dashboard` | ADMIN | `{ totalUsers, totalFields, totalBookings }` |
| GET | `/admin/users` | ADMIN | all accounts as `{ id, fullName, email, phone, role, status }` |
| PATCH | `/admin/users/{id}/status?status=ACTIVE\|PENDING\|SUSPENDED` | ADMIN | the updated account. 400 for any other value |
| GET | `/admin/fields` | ADMIN | every field |
| GET | `/admin/bookings` | ADMIN | every booking |

---

## Main flows

**Register.** The form posts to `POST /api/users/register` with full name, email, password, phone and a role of `PLAYER` or `OWNER`. The service rejects a duplicate email, upper-cases the role, rejects anything other than `PLAYER`/`OWNER`, hashes the password with BCrypt, then sets `status` to `ACTIVE` for a player or `PENDING` for an owner. Players are signed in straight away; owners land back on the login page with a note that an admin has to approve them.

**Login.** `POST /api/auth/login` looks the email up, compares the password with the stored hash, checks that the status is `ACTIVE`, and returns a JWT plus the id, name, email and role. The Angular `AuthService` stores the token and profile in `localStorage`, the interceptor attaches `Authorization: Bearer <token>` to every API call that is not public, and the navbar switches to the links for that role.

**Owner creates a field.** From the owner dashboard, `POST /api/fields` (or `PUT /api/fields/{id}` when editing). The service takes the owner from the token unless the caller is an admin, forces `available = true` on creation, and returns the saved field. The dashboard then reloads the owner's fields and shows them with availability badges.

**Player books.** On a field's detail page the player picks a date and start/end times. The page asks `GET /api/bookings/field/{id}/date` for already booked slots and marks them, then sends `POST /api/bookings`. The backend re-validates: the field must be available, the date cannot be in the past, the end must be after the start, and the slot must not overlap an existing `PENDING` or `APPROVED` booking. The booking is stored as `PENDING` and appears under My Bookings.

**Approve or reject.** The owner dashboard lists pending requests for that owner's fields; the admin dashboard lists every booking. Both send `PATCH /api/bookings/{id}/status?status=APPROVED` (or `REJECTED`). The service allows an admin, or an owner whose field the booking belongs to, then writes the new status. Both dashboards show a styled in-app confirmation dialog before the call.

**My bookings.** `GET /api/bookings/player/{id}` for the signed-in player, rendered as cards with the field, date, time and a status pill. A rejected or approved request simply shows its new status; the player cannot cancel.

---

## Features by area

**Public site**
- Home page with a hero, featured fields pulled from the API, a "how it works" section and calls to action.
- Fields page: search by name, area or sport, a sport filter, a count of matches, and empty/loading/error states.
- Field detail page: photos, description, price per hour, sport type, availability, booked-slot awareness and a booking form.
- Login and register pages with validation messages, plus a `returnUrl` round trip.
- Not-found page and an error page, both inside the normal navbar/footer.

**Player**
- My Bookings: list of the player's requests with field, date, time and status.

**Owner**
- Dashboard with counts of fields, total bookings and pending requests.
- Create, edit and delete fields, including price, sport type, image URL and location.
- Booking request list with approve and reject actions.

**Admin**
- Dashboard totals for users, fields and bookings.
- Tabbed tables for users, fields and bookings.
- Change a user's role and account status, delete users.
- Delete bookings; approve or reject any booking.

**Cross-cutting**
- One shared confirmation dialog (`components/confirmation-dialog.component.ts`) for every destructive or consequential action: approve booking, reject booking, delete field, suspend account, delete account. It is a native `<dialog>` styled with the site's tokens, names the entity being acted on, traps focus, cancels on Escape, confirms on Enter, returns focus to the button that opened it, and cannot fire the same action twice.
- `AuthGuard` and `RoleGuard` protect the dashboards and redirect to the right home for the signed-in role.
- `AuthInterceptor` adds the JWT, signs out on 401, signs out when the account becomes inactive, and re-checks the profile when a 403 suggests the role changed.
- Global error handling on the backend with a consistent `{"message": ...}` shape.

---

## Known limitations

- **Hardcoded JWT secret.** `JwtService.SECRET_KEY` sits in the source code. It should move to an environment variable before this is deployed anywhere real.
- **No refresh tokens.** A token lasts 24 hours and then the user has to sign in again. Logout only clears `localStorage`; the token stays valid on the server until it expires.
- **CORS is localhost only.** `SecurityConfig` allows just `http://localhost:4200`, and the production `apiUrl` is a relative `/api`, so a real deployment needs a proxy or same-origin hosting that is not in the repo.
- **No migrations.** `ddl-auto=update` handles the schema. There is no Flyway or Liquibase, so schema changes are not versioned and the `status` backfill above has to be run by hand on an older database.
- **Email is not unique in the database.** `existsByEmail` is checked in the service only, so two simultaneous registrations could in theory both pass.
- **Booking overlap is checked in the service, not by the database.** Two requests for the same slot at the same instant can both pass the check.
- **Booking status transitions are not guarded.** The API accepts `APPROVED`/`REJECTED` for a booking in any state; the frontend only offers the action for `PENDING` rows.
- **No admin seed.** The first admin must be created with SQL.
- **No pagination.** Dashboards and list endpoints return everything, which is fine at demo size and not at real size.
- **No payment.** `pricePerHour` is shown but nothing is charged or reserved.
- **No image upload.** `imageUrl` is a link the owner pastes.
- **No player cancellation or rescheduling.** Once a request exists, only an owner or admin can change it.
- **No self-service profile editing.** A player cannot change their own name, phone or password from the UI.
- **No notifications.** Nobody is emailed or alerted when a booking is approved, rejected or suspended.
- **No password reset and no email verification.**
- **Single availability flag per field.** No opening hours, per-day schedules, or blocked dates.
- **The availability endpoint has no screen.** `PATCH /api/fields/{id}/availability` works, but no page calls it, so a field's `available` flag can only be changed through the API, and every new field starts as available.
- **Deletion is blocked by history.** Owners with fields and players with bookings cannot be deleted, so old accounts cannot be cleaned up from the admin screen.
- **Tests are scaffolding.** The backend has one context-load test and the frontend has the default Angular `should create` specs. Nothing covers the booking rules.
- **No CI/CD, no Docker, no deployment config** in the repository.
- **Frontend is on Angular 14**, which is out of long-term support; the API is on Spring Boot 4.1.3 and Java 17.

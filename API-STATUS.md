# API status (PoultryBook API v1)

Server: https://poultrybook-api-k12i.onrender.com/api/v1   (free hosting: the first request after a quiet period can take up to a minute; the app pings GET /health early to wake it)
The app calls `/api/v1/...` on its own address; Vercel (`vercel.json`) and the dev server (`vite.config.js`) forward it to the server.
Note: the collection text received stops inside "6. Members → Update Member Role". Finance & Feed, Vaccinations, Alerts, Reports and Offline Sync were not in it (send the exported .json file), so those screens still keep their data on the device.

## Connected (from the Postman collection)
| App feature | Request |
|---|---|
| Health / wake the server | GET /health |
| Owner sign-up (logged in at once, no OTP) | POST /auth/register {name,email,password} then POST /auth/login |
| Log in (owner or attendant) | POST /auth/login {email,password} -> {token, user{id,role,...}} |
| Attendant log in with the permanent ID | POST /auth/login {permanentId,password}  (field name to confirm) |
| Forgot password -> straight to Reset screen | POST /auth/forgot-password {email} -> {resetToken}; POST /auth/reset-password {token,newPassword} |
| Change password / edit profile | PATCH /auth/change-password {oldPassword,newPassword}; PATCH /auth/me {name,phone} |
| Create farm / farm name | POST /farms {name,location}; GET /farms |
| Overview numbers / Activity | GET /farms/{id}/summary; GET /farms/{id}/activity (shapes not documented: recognised fields only) |
| Bird types | GET /bird-types (Layer / Broiler ids are looked up by name) |
| Flocks | POST /flocks {farmId,birdTypeId,name,pen,quantity,startDate}; GET /flocks/farm/{farmId}; GET/PATCH /flocks/{id}; PATCH /flocks/{id}/status {status:"SOLD"} |
| Daily log | POST /logs {flockId,logDate,eggsGood,eggsCracked,eggsSmall,eggsDirty,feedQuantity,feedUnit,mortalityCount,waterQuantity,waterUnit,mortalityCause,medicationNote,clientUuid} |
| Records of a flock / metrics | GET /logs/{flockId}; GET /metrics/{flockId} |
| Owner: generate attendant code | POST /farms/{farmId}/invite {roleOnFarm:"ATTENDANT"} -> {data:{code}} |
| Attendant sign-up | POST /auth/register-attendant {code,name,email,password} -> {token, user{permanentId}} |
| Owner: team list | GET /farms/{farmId}/members |
| Change a member's role | PATCH /members/{id} {roleOnFarm} |
Every request after login sends `Authorization: Bearer <token>`. Sign-up, login, reset and code calls never send a token. 401 (while logged in) sends the user to login. 403 shows the server's message.

## How attendants work in the app
1. Owner > Team > Add Attendant: picks a role, taps Generate Code, gives the code to the attendant (copy / share).
2. Attendant > Sign up > Attendant: enters the code, then name + email + password. The app shows the permanent ID once and opens the attendant dashboard.
3. Attendant logs in on the Attendant tab with the ID or the email + password.
4. The owner's Team page lists the attendant's name, email and ID (from GET /farms/{farmId}/members).
5. An attendant sees only: dashboard, Daily Log, their own recent entries (edit within 24 hours), vaccinations if their role allows it, and their account pages. Everything else redirects to the dashboard; the server must also answer 403.
6. The app first sends the chosen role title and permissions with the invite. If the server refuses the extra fields (400/422) it retries with only roleOnFarm and tells the owner the role details were not saved.

## Needed from the backend (not in the collection)
### For the attendant flow
1. POST /invites/verify {code} (public): checks the code BEFORE the account form (returns farmName, role). Today an invalid code is only found when the account is created.
2. Accept `title` (e.g. "Vaccination Attendant") and `permissions` ["Previous Farm Activities","Vaccination Records","Medication Records"] on POST /farms/{id}/invite, store them on the membership, and return them in login, GET /auth/me and the members list. Or tell us the allowed roleOnFarm values.
3. GET /farms/{farmId}/invites (pending codes: role, expiresAt, no code) and DELETE /invites/{id} (revoke).
4. Confirm how the permanent ID is sent at login (the app sends `{permanentId, password}`), and return `permanentId` in register-attendant, login, GET /auth/me and the members list.
5. Members: PATCH /members/{id} {active} (switch an attendant off / off duty) and DELETE /members/{id} (remove). Document the members list shape (user.name, user.email, permanentId, roleOnFarm, permissions, active).
6. PATCH /logs/{id}: owner may edit any record; an attendant only their own record within 24 hours of creating it (403 otherwise). GET /logs/{flockId} must return id, createdAt, createdById and updatedAt.
### For the other screens
7. Document responses of summary, activity, metrics, members and the login/me user object (no saved examples exist).
8. Finance (sales, expenses, profit-and-loss report), feed stock, vaccinations (schedule, mark administered), alerts: please resend that part of the collection.
9. GET /logs?flockId=&from=&to= is not needed if GET /logs/{flockId} gets from/to filters (history screens).

## What the backend must do for the code and the ID
**Sign-up code**
- Generate with a cryptographically secure random generator (crypto.randomInt / randomBytes), 8 characters from an unambiguous set (no 0 O 1 I L), unique (unique database index, retry on collision).
- One person, one use: mark it USED atomically in the same transaction that creates the user and the farm membership (UPDATE ... WHERE status='PENDING' AND expiresAt > now, and check that one row changed), so two people cannot use it at the same moment.
- Expires (for example 48 hours); statuses PENDING / USED / EXPIRED / REVOKED; store farmId, role, createdBy, usedBy, usedAt.
- Store only a hash of the code; return the plain code once, at creation.
- Only the OWNER of that farm may create or revoke codes (403 for attendants and other owners).
- Rate-limit code attempts per IP; answer invalid, used and expired codes with the same message ("Invalid or expired code").
**Permanent ID**
- Create it when the account is created: a prefix plus 6 random characters from the same set (for example ATT-K7M2Q9). Unique index, never reused, not sequential, compared case-insensitively.
- Return it as `permanentId`. Login accepts permanentId or email, plus the password, with rate limiting and one generic error message.
**Accounts and access**
- Registration creates the user with role ATTENDANT and links them to the farm in one transaction; email must be unique (decide what happens if the email already belongs to an owner: the app assumes 409).
- Hash passwords (bcrypt/argon2). Put role and farmId in the token and check them on every request: attendants can read the farm's flocks and write daily logs only; finance, farm settings, members and invites answer 403. A switched-off member cannot log in.

## Problems found in what is already built
1. SECURITY (accepted for the MVP): POST /auth/forgot-password returns the reset token to anyone who asks. Disable it in production, or expire it quickly (15 min), single use, rate-limited, hashed.
2. POST /farms/{id}/invite takes only roleOnFarm: the role choice the owner makes in the design cannot be stored (see needed item 2).
3. Invite path is singular (/invite) while the others are plural (/members, /invites would be consistent).
4. Response envelopes differ: login and register-attendant return `token`/`user` at the top level, the rest use `data`.
5. The register-attendant test script reads response.user.permanentId: confirm that login and /auth/me return the same field name.
6. "Offline Sync Batch" is not in the received collection: the earlier gap (no eggs_small, eggs_dirty, mortality_cause, medicationNote, and snake_case vs camelCase) cannot be confirmed fixed.
7. Sign-up and login take an email only (phone is V2), so the app asks for an email.

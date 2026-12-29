import DIAGRAMS from "./library.json" with { type: "json" };

/** Ready scenes of the other apps of the family, to drag into a film. */
export interface Ready { value: string; name: string; about: string; /** Other words for it. */ like: string; group: string; /** The whole scene. */ text: string }

const scene = (name: string, language: string, text: string, say: string) => `## ${name}\n\n\`\`\`${language}\n${text}\n\`\`\`\n\n${say}`;
const said = (s: string) => `@say ${/[.!?]$/.test(s) ? s : `${s}.`}`;

/** From md2arch, without the largest ones, which can't be read in a film. */
export const ARCH: Ready[] = DIAGRAMS.map((d) => ({ value: `arch-${d.id}`, name: d.name, about: d.about, like: `md2arch diagram architecture cloud ${d.group}`, group: d.group, text: scene(d.name, "md2arch", d.source, said(d.about).replace("@say ", "@all: ")) }));

const db = (value: string, name: string, about: string, like: string, text: string): Ready => ({ value: `db-${value}`, name, about, like: `md2db database tables schema sql dbml erd ${like}`, group: "Databases", text: scene(name, "dbml", text, said(about)) });
export const DATABASES: Ready[] = [
  db("shop", "Online shop", "Customers, orders and what is in them", "store ecommerce cart", "Table customers {\n  id uuid [pk]\n  email text [unique]\n  name text\n}\nTable orders {\n  id uuid [pk]\n  customer_id uuid [ref: > customers.id]\n  total numeric\n}\nTable products {\n  id uuid [pk]\n  name text\n  price numeric\n}\nTable order_items {\n  order_id uuid [ref: > orders.id]\n  product_id uuid [ref: > products.id]\n  quantity int\n}"),
  db("login", "Sign-in and sessions", "Who a person is, and where they are signed in", "auth user account login", "Table users {\n  id uuid [pk]\n  email text [unique]\n  password_hash text\n}\nTable sessions {\n  id uuid [pk]\n  user_id uuid [ref: > users.id]\n  expires_at timestamptz\n}\nTable login_codes {\n  id uuid [pk]\n  user_id uuid [ref: > users.id]\n  used_at timestamptz\n}"),
  db("teams", "Teams and roles", "One person can be in many teams, with a role in each", "saas tenant organisation member permission", "Table users {\n  id uuid [pk]\n  email text [unique]\n}\nTable teams {\n  id uuid [pk]\n  name text\n}\nTable members {\n  team_id uuid [ref: > teams.id]\n  user_id uuid [ref: > users.id]\n  role text\n}\nTable projects {\n  id uuid [pk]\n  team_id uuid [ref: > teams.id]\n  name text\n}"),
  db("chat", "Chat", "Rooms, messages and who has read them", "message room realtime", "Table people {\n  id uuid [pk]\n  name text\n}\nTable rooms {\n  id uuid [pk]\n  title text\n}\nTable messages {\n  id uuid [pk]\n  room_id uuid [ref: > rooms.id]\n  sender_id uuid [ref: > people.id]\n  body text\n}\nTable reads {\n  message_id uuid [ref: > messages.id]\n  person_id uuid [ref: > people.id]\n}"),
];

const api = (value: string, name: string, about: string, like: string, text: string, say: string): Ready => ({ value: `api-${value}`, name, about, like: `md2api api rest http endpoint request response openapi ${like}`, group: "API calls", text: scene(name, "api", text, say) });
export const APIS: Ready[] = [
  api("create", "Create something", "What is sent, and what comes back", "post new", "POST /v1/orders\n{\n  \"product\": \"book-12\",\n  \"quantity\": 2\n}\n\n201 Created\n{\n  \"id\": \"ord_81\",\n  \"status\": \"open\",\n  \"total\": 38.0\n}", "@say Send what you want to order.\n@say You get back the number of the order, and its price."),
  api("read", "Ask for something", "One address, one answer", "get read fetch", "GET /v1/orders/ord_81\n\n200 OK\n{\n  \"id\": \"ord_81\",\n  \"status\": \"sent\",\n  \"arrives\": \"Tuesday\"\n}", "@say Ask for the order by its number.\n@say The answer says where it is."),
  api("login", "Sign in", "A name and a password for a session", "auth token login session", "POST /login\n{\n  \"email\": \"ada@example.com\",\n  \"password\": \"••••••••\"\n}\n\n200 Signed in\n{\n  \"user\": \"Ada\",\n  \"expires\": \"in 8 hours\"\n}", "@say Send the email and the password once.\n@say The server answers with a session that ends by itself."),
  api("error", "When something is wrong", "An answer that helps to put it right", "error problem 422 400 invalid", "POST /v1/orders\n{\n  \"product\": \"book-12\",\n  \"quantity\": 0\n}\n\n422 Not possible\n{\n  \"field\": \"quantity\",\n  \"why\": \"It has to be 1 or more\"\n}", "@say Here, the quantity is zero.\n@say The answer says which field is wrong, and why."),
  api("webhook", "A message to your server", "The service calls you when something happens", "webhook event callback notify", "POST https://your-shop.example/hooks\n{\n  \"event\": \"order.paid\",\n  \"order\": \"ord_81\"\n}\n\n200 Thank you", "@say When an order is paid, the service calls your server.\n@say Your server only has to say that it heard it."),
  api("delete", "Delete something", "And no answer but a number", "delete remove", "DELETE /v1/orders/ord_81\n\n204 Gone", "@say One call takes the order away.\n@say The number says that it worked."),
];

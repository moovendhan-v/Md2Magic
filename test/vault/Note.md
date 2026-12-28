# Blocks in a note

Text before.

```md2arch
direction right
group callers "Who sends" [icon: users] {
  product "Services | Orders, login, chat" [icon: services, sends: 5800/s]
  campaigns "Campaign tool | Marketing" [icon: desktop]
}
group ingest "Accept" [icon: aws-api-gateway, color: #3b82f6] {
  gateway "API gateway | Auth, limit per team" [icon: aws-api-gateway]
  api "Notification API | Validate, dedupe" [icon: aws-fargate, handles: 2000/s, scale: 30-60]
}
group log "Kafka, by priority" [icon: kafka, color: #8b5cf6] {
  critical "critical | Codes, security" [icon: kafka]
  normal "normal | Orders, chat" [icon: kafka]
  bulk "bulk | Campaigns" [icon: kafka]
}
group decide "Decide" [icon: function, color: #f59e0b] {
  router "Router | Preferences, quiet hours, template" [icon: aws-fargate, handles: 800/s, scale: 8-100]
  prefs "Preferences | Redis over DynamoDB" [icon: redis]
}
group send "Send, one pool for each channel" [icon: workflow, color: #16a34a] {
  ready "Ready to send | A queue per channel" [icon: queue]
  push "Push workers" [icon: mobile, handles: 500/s, scale: 8-96]
  sms "SMS workers" [icon: aws-sns, handles: 100/s, scale: 2-20]
  email "Email workers" [icon: aws-ses, handles: 200/s, scale: 4-40]
  inbox "In-app workers" [icon: server, handles: 1000/s, scale: 2-20]
}
providers "Providers | APNs, FCM, SMS, email" [icon: cloud]
people "People" [icon: users]
1. product -> gateway : HTTPS
campaigns -> gateway
2. gateway -> api
3a. api --> critical : 5%
3b. api --> normal : 65%
3c. api --> bulk : 30%
4. critical --> router
normal --> router
bulk --> router
5. router -> prefs : May I?
6. router -> ready
7a. ready --> push : 70%
7b. ready --> inbox : 20%
7c. ready --> email : 8%
7d. ready --> sms : 2%
8. push -> providers
sms -> providers
email -> providers
9. providers -> people
inbox -> people : WebSocket
```

Some slides:

```md2slides
# One

Hello from the vault

---

# Two

- a
- b
```

The tables:

```dbml
Project "Online shop" {
  database_type: 'PostgreSQL'
  Note: '''
    The database of a small online shop. It sells products in several sizes and colours, and ships them to many countries.

    ## How to read it

    An order is a **copy of what was true** when somebody bought something. That is why prices and addresses are there twice: prices change and people move, but an old order must stay as it was.

    | Part | What it is for |
    | --- | --- |
    | People | Who can sign in, and where they live |
    | Catalog | What the shop sells |
    | Buying | From the cart to the parcel |
  '''
}

Table users [headercolor: #2563EB, owner: 'Accounts team'] {
  id bigint [pk, increment]
  email varchar(255) [not null, unique, note: 'They sign in with it. Always lower case, so that nobody has two accounts by accident.', classification: 'personal']
  name varchar(120) [note: 'Only for greeting them. The name on a parcel is in the address.', classification: 'personal']
  password_hash text [note: 'Empty for people who sign in with Google.', classification: 'secret']
  role user_role [not null, default: 'customer']
  created_at timestamptz [not null, default: `now()`]
  deleted_at timestamptz [note: 'We keep the row, because invoices must be kept for ten years. A job removes the name and email after 30 days.']
  Note: '''
    Everyone who has an account. Orders point here, so that people can see what they bought.

    People can also buy without an account. Then an order has no user.
  '''
}

Table addresses [headercolor: #2563EB] {
  id bigint [pk, increment]
  user_id bigint [not null, ref: > users.id]
  line1 varchar(200) [not null, classification: 'personal']
  line2 varchar(200)
  postcode varchar(20) [note: 'Text, not a number: some begin with 0, and some have letters.']
  city varchar(120) [not null]
  country_code char(2) [not null, ref: > countries.code]
  is_default boolean [not null, default: false, note: 'Chosen at checkout when they do not pick one.']
  Note: 'The addresses that people save, so that they type them once. An order copies the address and does not point here: people move, and old orders must keep the old address.'
  indexes {
    user_id
    (user_id, is_default) [unique, name: 'one_default_address', note: 'Only for rows where is_default is true.']
  }
}

Table countries [headercolor: #2563EB] {
  code char(2) [pk, note: 'ISO 3166-1, such as DE.']
  name varchar(80) [not null]
  ships_to boolean [not null, default: true]
  Note: 'Where we send parcels. Support can switch a country off when customs rules change, without a new release.'
  records (code, name, ships_to) {
    'DE', 'Germany', true
    'FR', 'France', true
    'IN', 'India', true
    'BR', 'Brazil', false
  }
}

Table categories [headercolor: #059669] {
  id bigint [pk, increment]
  parent_id bigint [ref: > categories.id, note: 'Empty at the top of the menu.']
  name varchar(80) [not null]
  slug varchar(80) [not null, unique, note: 'In the address of the page. Never change it: links and search engines know it.']
  Note: 'The menu of the shop. A category can be inside another one.'
}

Table products [headercolor: #059669] {
  id bigint [pk, increment]
  category_id bigint [ref: > categories.id]
  name varchar(200) [not null]
  description text
  is_visible boolean [not null, default: false, note: 'Off while somebody still writes the texts.']
  created_at timestamptz [not null, default: `now()`]
  Note: 'What people see in the shop, such as "T-shirt". Nobody can buy it: they buy one of its variants.'
}

Table product_variants [headercolor: #059669] {
  id bigint [pk, increment]
  product_id bigint [not null, ref: > products.id]
  sku varchar(40) [not null, unique, note: 'The number on the shelf in the warehouse.']
  size varchar(20)
  color varchar(40)
  price_cents int [not null, note: 'In cents, because decimals lose money when they are added up.']
  Note: 'One size and colour of a product. The price is here, because an XL can cost more than an S.'
  indexes {
    product_id
    (product_id, size, color) [unique]
  }
}

Table warehouses [headercolor: #059669] {
  id bigint [pk, increment]
  name varchar(80) [not null]
  country_code char(2) [not null, ref: > countries.code]
  Note: 'Where parcels start. An order is sent from the nearest one that has everything.'
}

Table stock [headercolor: #059669, owner: 'Warehouse team'] {
  warehouse_id bigint [ref: > warehouses.id]
  variant_id bigint [ref: > product_variants.id]
  quantity int [not null, default: 0, check: `quantity >= 0`, note: 'What is on the shelf now. It goes down when an order is paid, not when something is put into a cart.']
  Note: 'How many of a variant each warehouse has. No row means that it was never there.'
  indexes {
    (warehouse_id, variant_id) [pk]
  }
}

Table reviews [headercolor: #059669] {
  id bigint [pk, increment]
  product_id bigint [not null, ref: > products.id]
  user_id bigint [ref: > users.id, note: 'Empty after the person deleted their account. The review stays, without a name.']
  stars int [not null, check: `stars between 1 and 5`]
  body text
  approved_at timestamptz [note: 'Empty until support has read it. Only approved reviews are shown.']
  Note: 'What people say about a product after they bought it. It is about the product and not one variant, so that all sizes share their stars.'
  indexes {
    (product_id, user_id) [unique, note: 'One review for each person and product.']
  }
}

Table tags [headercolor: #059669] {
  id bigint [pk, increment]
  label varchar(40) [not null, unique]
}

Table product_tags [headercolor: #059669] {
  product_id bigint [ref: > products.id]
  tag_id bigint [ref: > tags.id]
  indexes {
    (product_id, tag_id) [pk]
  }
}

Table carts [headercolor: #EA580C] {
  id uuid [pk, default: `gen_random_uuid()`, note: 'A long random number. It is in a cookie, and nobody may guess the cart of someone else.']
  user_id bigint [ref: > users.id, note: 'Empty until they sign in.']
  updated_at timestamptz [not null, default: `now()`, note: 'Carts that nobody touched for 30 days are deleted at night.']
  Note: 'What somebody is about to buy. It is here and not in the browser, so that a cart from the phone is there on the laptop too.'
}

Table cart_items [headercolor: #EA580C] {
  cart_id uuid
  variant_id bigint [ref: > product_variants.id]
  quantity int [not null, default: 1, check: `quantity > 0`]
  Note: 'The things in a cart. There is no price here: people always see the price of today until they pay.'
  indexes {
    (cart_id, variant_id) [pk]
  }
}

Table orders [headercolor: #EA580C, owner: 'Checkout team'] {
  id bigint [pk, increment]
  number varchar(20) [not null, unique, note: 'What customers see, such as S-2041. The id would tell them how many orders we have.']
  user_id bigint [note: 'Empty when they bought without an account.']
  email varchar(255) [not null, note: 'Where the receipt goes. A copy, because people change their email.', classification: 'personal']
  status order_status [not null, default: 'open']
  ship_to jsonb [not null, note: 'A copy of the address at that time.', classification: 'personal']
  voucher_id bigint [ref: > vouchers.id]
  discount_cents int [not null, default: 0, note: 'What the voucher took off. Saved, because the voucher can change later.']
  total_cents int [not null, note: 'With tax and shipping. Saved, so that an invoice never changes.']
  created_at timestamptz [not null, default: `now()`]
  Note: 'One purchase. After it is paid, only its status changes. Everything else is a copy of what was true at that time.'
  indexes {
    (user_id, created_at) [name: 'orders_of_a_person', note: 'For the page "My orders".']
    status [note: 'The warehouse asks for paid orders every minute.']
  }
}

Table order_items [headercolor: #EA580C] {
  id bigint [pk, increment]
  order_id bigint [not null]
  variant_id bigint [ref: > product_variants.id, note: 'Empty when we no longer sell it.']
  name varchar(200) [not null, note: 'A copy, for the invoice.']
  quantity int [not null, check: `quantity > 0`]
  price_cents int [not null, note: 'The price on that day. The one in the shop may change tomorrow.']
  Note: 'What was bought in an order, with name and price as they were on that day.'
}

Table vouchers [headercolor: #EA580C, owner: 'Checkout team'] {
  id bigint [pk, increment]
  code varchar(30) [not null, unique, note: 'What people type at checkout, such as SUMMER10.']
  percent int [not null, check: `percent between 1 and 100`]
  uses_left int [note: 'Empty when everybody may use it.']
  ends_at timestamptz
  Note: 'Codes that make an order cheaper. A voucher that ended stays here, because old orders point to it.'
}

Table payments [headercolor: #EA580C] {
  id bigint [pk, increment]
  order_id bigint [not null, ref: > orders.id]
  provider varchar(20) [not null]
  provider_ref varchar(100) [not null, unique, note: 'Their number for it. It is unique, so that a message they send twice counts once.']
  amount_cents int [not null]
  succeeded_at timestamptz [note: 'Empty when it failed.']
  Note: 'Each try to pay. An order can have several, because cards are declined and people try again. Card numbers never reach us: the payment provider keeps them.'
}

Table shipments [headercolor: #EA580C] {
  id bigint [pk, increment]
  order_id bigint [not null, ref: > orders.id]
  carrier varchar(40) [not null]
  tracking_number varchar(100) [note: 'Empty until the carrier has the parcel.']
  shipped_at timestamptz
  Note: 'One parcel. A large order can be sent in several.'
}

Table returns [headercolor: #EA580C] {
  id bigint [pk, increment]
  order_item_id bigint [not null, ref: > order_items.id]
  quantity int [not null, check: `quantity > 0`]
  reason varchar(200) [note: 'In their own words. Many "too small" mean that our size table is wrong.']
  arrived_at timestamptz [note: 'Empty while it is on its way. The money goes back when it is here.']
  Note: 'Things that people send back. It points to one line of an order, so that they can keep the rest.'
}

Enum user_role {
  customer
  support [note: 'Can see orders, and give money back.']
  admin
}

Enum order_status {
  open [note: 'Not paid yet.']
  paid [note: 'The warehouse can pack it.']
  shipped
  cancelled
  refunded [note: 'The money went back. The items may still be on the way to us.']
}

Ref: cart_items.cart_id > carts.id [delete: cascade]
Ref: orders.user_id > users.id [delete: set null]
Ref: order_items.order_id > orders.id [delete: cascade]

TableGroup People [color: #2563EB, note: 'Who can sign in, and where they live.'] {
  users
  addresses
  countries
}

TableGroup Catalog [color: #059669, note: 'What the shop sells.'] {
  categories
  products
  product_variants
  warehouses
  stock
  reviews
  tags
  product_tags
}

TableGroup Buying [color: #EA580C, note: 'From the cart to the parcel.'] {
  carts
  cart_items
  orders
  order_items
  vouchers
  payments
  shipments
  returns
}
```

Text after. See [the shop](online-shop.md).

# Parcel service

Our service sends parcels, and tells people where they are.

## How a parcel travels

The shop asks our server, and the server plans the way.

```mermaid
flowchart LR
  shop[Shop] -->|new parcel| api[Our server]
  api --> plan{Can it go today?}
  plan -->|yes| van[Van]
  plan -->|no| store[(Warehouse)]
```

## What we save

```dbml
Table parcels {
  id uuid [pk]
  number text [unique]
  weight numeric
}
Table stops {
  id uuid [pk]
  parcel_id uuid [ref: > parcels.id]
  place text
  arrived_at timestamptz
}
```

## Follow a parcel

Ask with the number that is on the parcel.

```api
GET /v1/parcels/PX-1042

200 On its way
{
  "number": "PX-1042",
  "place": "Porto",
  "arrives": "Tuesday"
}
```

## What is new

- Prices before you send
- A photo when it arrives
- Pick-up places near you

## Which one to take

| Service | Days | Follow it |
| --- | --- | --- |
| Letter | 4 | No |
| Parcel | 2 | Yes |
| Express | 1 | Yes |

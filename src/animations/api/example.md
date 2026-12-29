## Send a parcel

```api
POST /v1/parcels
{
  "to": "Lisbon",
  "weight": 2.5
}

201 It is on its way
{
  "number": "PX-1042",
  "price": 12.4,
  "arrives": "Tuesday"
}
```

@say Tell the service where the parcel goes, and how heavy it is.
@say It answers with a number, a price and a day.

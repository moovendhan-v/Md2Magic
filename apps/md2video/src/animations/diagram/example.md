## A new order

```md2arch
diagram flowchart
direction right

order "New order" [icon: cart, shape: pill]
paid "Paid?" [shape: diamond]
pack "Pack it" [icon: box]
ask "Remind the customer" [icon: mail]
send "Send it" [icon: check]

1. order -> paid
2. paid -> pack : yes
3. pack -> send
4. paid -> ask : no
```

@say This is what happens with a new order.
@step 1: First, we look whether it is paid.
@step 2: If it is, we pack it.
@step 3: And send it.
@step 4: If it isn't, the customer gets a friendly reminder.

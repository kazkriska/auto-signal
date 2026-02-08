## https://github.com/benoitpetit/signal-sdk/blob/main/docs/advanced-features.md#advanced-logging

## Notes for data schemas 

#### user schema
```t
- `id` (string)
- `phoneNumber` (string)
- `name` (string)
- `firstSeenAt` (string: date-time)
- `lastInteractionAt` (string: date-time)
- `status` (string: "lead", "customer", or "archived")
```

id => sourceUuid <unique, req>

phoneNumber =>  

name => 

timeUserFirstRegistered => Date.now()

lastInteractionAt => triggeredBy > postSendMessageHook()



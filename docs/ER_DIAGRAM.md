# TrackFlow — Entity Relationship Diagram

```mermaid
erDiagram
    CUSTOMERS ||--o{ SHIPMENTS : places
    DRIVERS ||--o{ SHIPMENTS : delivers
    HUBS ||--o{ SHIPMENTS : "originates_from"
    HUBS ||--o{ SHIPMENTS : "destined_for"
    SHIPMENTS ||--o{ TRACKING_EVENTS : "has_history"
    HUBS ||--o{ TRACKING_EVENTS : "logged_at"

    CUSTOMERS {
        bigint id PK
        varchar name
        varchar email UK
        varchar phone
        varchar company_name
        varchar address
        varchar city
    }

    DRIVERS {
        bigint id PK
        varchar full_name
        varchar phone UK
        varchar license_number UK
        varchar vehicle_type
        varchar vehicle_plate UK
        enum status
    }

    HUBS {
        bigint id PK
        varchar hub_code UK
        varchar name
        varchar city
        varchar address
        int capacity
        varchar manager_name
        varchar contact_phone
    }

    SHIPMENTS {
        bigint id PK
        varchar tracking_number UK
        bigint customer_id FK
        bigint driver_id FK
        bigint origin_hub_id FK
        bigint destination_hub_id FK
        varchar recipient_name
        varchar recipient_phone
        varchar delivery_address
        decimal weight_kg
        enum priority
        enum status
        date estimated_delivery_date
        datetime actual_delivery_date
    }

    TRACKING_EVENTS {
        bigint id PK
        bigint shipment_id FK
        bigint hub_id FK
        enum status
        varchar location
        varchar remarks
        timestamp event_time
    }
```

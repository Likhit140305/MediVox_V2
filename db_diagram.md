# Database Architecture Diagram

Below is a visual representation of the core Medivox database architecture, highlighting how the different tables relate to each other.

```mermaid
erDiagram
    %% Core Multi-Tenancy
    CLINIC ||--o{ USER : "has members"
    CLINIC ||--o{ PATIENT : "has patients"
    CLINIC ||--o{ DOCTOR : "has doctors"
    CLINIC ||--o{ APPOINTMENT : "has appointments"
    CLINIC ||--o{ QUEUE_TOKEN : "has queue tokens"
    
    %% Users & Profiles
    USER ||--o| DOCTOR : "1-to-1 profile"
    USER {
        string email
        string role
        string full_name
    }
    DOCTOR {
        string specialty
        time available_from
        time available_to
    }
    
    %% Patient Flow
    PATIENT ||--o{ APPOINTMENT : "books"
    DOCTOR ||--o{ APPOINTMENT : "assigned to"
    PATIENT {
        string full_name
        string phone
        string preferred_language
    }
    APPOINTMENT {
        datetime starts_at
        datetime ends_at
        string status
    }
    
    %% Queue Management
    APPOINTMENT ||--o| QUEUE_TOKEN : "generates (1-to-1)"
    PATIENT ||--o{ QUEUE_TOKEN : "waits in"
    QUEUE_TOKEN {
        int token_number
        string status
        datetime checked_in_at
    }
    
    %% Clinical Records
    APPOINTMENT ||--o| CLINICAL_ENCOUNTER : "results in (1-to-1)"
    QUEUE_TOKEN ||--o| CLINICAL_ENCOUNTER : "fulfilled by (1-to-1)"
    PATIENT ||--o{ CLINICAL_ENCOUNTER : "has"
    DOCTOR ||--o{ CLINICAL_ENCOUNTER : "conducts"
    CLINICAL_ENCOUNTER {
        datetime encounter_date
        string chief_complaint
    }
    
    %% AI & Communications
    CLINICAL_ENCOUNTER ||--o| SYMPTOM_SUMMARY : "generates (1-to-1)"
    PATIENT ||--o{ CALL_LOG : "interacts with AI"
    CALL_LOG |o--o| SYMPTOM_SUMMARY : "transcribed to"
    SYMPTOM_SUMMARY {
        string summary_text
        float confidence
    }
    CALL_LOG {
        string direction
        int duration_seconds
        string transcript
    }
    
    PATIENT ||--o{ FOLLOW_UP : "receives"
    APPOINTMENT ||--o{ FOLLOW_UP : "triggers"
    FOLLOW_UP {
        datetime scheduled_for
        string method
        string status
    }
```

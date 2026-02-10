
***MARCUSINA BACKEND TEAM- DATABASE STRUCTURE AND SCHEMAS***

**User Data*


| user_id | TYPE | PRIMARY KEY | Unique identifier |
|-------|------|-------------|-------------|
| user_id | UUID | PRIMARY KEY | Unique identifier |
| email | VARCHAR(255) | UNIQUE, INDEXED, NOT NULL | User email address |
| phone_number | VARCHAR(20) | UNIQUE, INDEXED | Phone number |
| password_hash | VARCHAR(255) | NOT NULL | Encrypted password |
| is_email_verified | BOOLEAN | DEFAULT FALSE | Email verification status |
| is_phone_verified | BOOLEAN | DEFAULT FALSE | Phone verification status |
| account_status | ENUM | NOT NULL | active, suspended, deactivated, pending_verification |
| created_at | TIMESTAMP | DEFAULT NOW() | Account creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |
| last_login_at | TIMESTAMP | NULLABLE | Last login timestamp |
| profile_completed | BOOLEAN | DEFAULT FALSE | Profile completion status |
| onboarding_step | INTEGER | DEFAULT 0 | Current step in onboarding |

**Indexes:**
- PRIMARY KEY on user_id
- UNIQUE INDEX on email
- UNIQUE INDEX on phone_number
- INDEX on account_status
- INDEX on created_at

---

### user_profiles
*Basic profile information shared by all users*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| profile_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, UNIQUE | Reference to user |
| first_name | VARCHAR(100) | NOT NULL | First name |
| last_name | VARCHAR(100) | NOT NULL | Last name |
| middle_name | VARCHAR(100) | NULLABLE | Middle name |
| date_of_birth | DATE | NULLABLE | Date of birth |
| gender | ENUM | NULLABLE | male, female, other, prefer_not_to_say |
| profile_photo_url | TEXT | NULLABLE | Profile picture URL |
| bio | TEXT | NULLABLE | User biography |
| location_country | VARCHAR(100) | NULLABLE | Country |
| location_state | VARCHAR(100) | NULLABLE | State/Province |
| location_city | VARCHAR(100) | NULLABLE | City |
| location_address | TEXT | NULLABLE | Full address |
| postal_code | VARCHAR(20) | NULLABLE | Postal/ZIP code |
| preferred_language | VARCHAR(10) | DEFAULT 'en' | Language preference |
| timezone | VARCHAR(50) | DEFAULT 'UTC' | User timezone |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on profile_id
- UNIQUE INDEX on user_id
- INDEX on location_country
- INDEX on location_city

---

### user_roles
*Defines which roles a user has - users can have multiple roles simultaneously*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| role_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User reference |
| role_type | ENUM | NOT NULL | patient, doctor, nurse, pharmacist, admin, social_worker, counselor, lab_technician, care_coordinator, community_health_worker |
| organization_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Organization if role is org-specific |
| is_primary_role | BOOLEAN | DEFAULT FALSE | Is this the user's main role |
| role_status | ENUM | NOT NULL | active, inactive, pending_approval, suspended |
| approved_by | UUID | FOREIGN KEY → users.user_id, NULLABLE | Who approved this role |
| approved_at | TIMESTAMP | NULLABLE | When role was approved |
| created_at | TIMESTAMP | DEFAULT NOW() | Role creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on role_id
- INDEX on user_id
- INDEX on role_type
- INDEX on organization_id
- INDEX on role_status
- COMPOSITE INDEX on (user_id, role_type)

---

## 2. ROLE-SPECIFIC PROFILES

### patient_profiles
*Extended profile information specific to patients*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| patient_profile_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, UNIQUE | User reference |
| blood_group | ENUM | NULLABLE | A+, A-, B+, B-, O+, O-, AB+, AB- |
| height_cm | DECIMAL(5,2) | NULLABLE | Height in centimeters |
| weight_kg | DECIMAL(5,2) | NULLABLE | Weight in kilograms |
| emergency_contact_name | VARCHAR(200) | NULLABLE | Emergency contact name |
| emergency_contact_phone | VARCHAR(20) | NULLABLE | Emergency contact phone |
| emergency_contact_relationship | VARCHAR(50) | NULLABLE | Relationship to patient |
| insurance_provider | VARCHAR(200) | NULLABLE | Insurance company name |
| insurance_policy_number | VARCHAR(100) | NULLABLE | Policy number |
| insurance_group_number | VARCHAR(100) | NULLABLE | Group number |
| preferred_pharmacy_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Preferred pharmacy |
| primary_doctor_id | UUID | FOREIGN KEY → doctor_profiles.doctor_profile_id, NULLABLE | Primary care physician |
| allergies | JSON | NULLABLE | Array of allergies |
| chronic_conditions | JSON | NULLABLE | Array of chronic conditions |
| current_medications | JSON | NULLABLE | Array of current medications |
| medical_history_summary | TEXT | NULLABLE | Summary of medical history |
| family_medical_history | JSON | NULLABLE | Family health history |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on patient_profile_id
- UNIQUE INDEX on user_id
- INDEX on primary_doctor_id
- INDEX on preferred_pharmacy_id

---

### doctor_profiles
*Extended profile information specific to doctors*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| doctor_profile_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, UNIQUE | User reference |
| specialization | VARCHAR(200) | NOT NULL | Primary specialization |
| subspecialties | JSON | NULLABLE | Array of subspecialties |
| license_number | VARCHAR(100) | UNIQUE, NOT NULL | Medical license number |
| license_issuing_authority | VARCHAR(200) | NOT NULL | Licensing authority |
| license_expiry_date | DATE | NOT NULL | License expiration date |
| years_of_experience | INTEGER | NOT NULL | Years of practice |
| medical_school | VARCHAR(200) | NULLABLE | Medical school attended |
| residency_program | VARCHAR(200) | NULLABLE | Residency program |
| board_certifications | JSON | NULLABLE | Array of board certifications |
| hospital_affiliations | JSON | NULLABLE | Array of hospital affiliations |
| consultation_fee | DECIMAL(10,2) | NOT NULL | Fee per consultation |
| consultation_duration_minutes | INTEGER | DEFAULT 30 | Default consultation length |
| languages_spoken | JSON | NULLABLE | Array of languages |
| accepts_insurance | BOOLEAN | DEFAULT TRUE | Accepts insurance |
| insurance_networks | JSON | NULLABLE | Array of accepted insurance networks |
| bio_professional | TEXT | NULLABLE | Professional biography |
| credentials_verified | BOOLEAN | DEFAULT FALSE | Credentials verification status |
| verified_by | UUID | FOREIGN KEY → users.user_id, NULLABLE | Who verified credentials |
| verified_at | TIMESTAMP | NULLABLE | When verified |
| rating_average | DECIMAL(3,2) | DEFAULT 0.00 | Average rating (computed) |
| total_consultations | INTEGER | DEFAULT 0 | Total consultations (computed) |
| availability_schedule | JSON | NULLABLE | Weekly availability schedule |
| is_accepting_patients | BOOLEAN | DEFAULT TRUE | Currently accepting patients |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on doctor_profile_id
- UNIQUE INDEX on user_id
- UNIQUE INDEX on license_number
- INDEX on specialization
- INDEX on credentials_verified
- INDEX on rating_average
- INDEX on is_accepting_patients

---

### nurse_profiles
*Extended profile information specific to nurses*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| nurse_profile_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, UNIQUE | User reference |
| license_number | VARCHAR(100) | UNIQUE, NOT NULL | Nursing license number |
| license_type | ENUM | NOT NULL | RN, LPN, NP, CNS, CRNA, CNM |
| license_expiry_date | DATE | NOT NULL | License expiration |
| specializations | JSON | NULLABLE | Array of specializations |
| years_of_experience | INTEGER | NOT NULL | Years of practice |
| certifications | JSON | NULLABLE | Array of certifications |
| works_under_doctor_id | UUID | FOREIGN KEY → doctor_profiles.doctor_profile_id, NULLABLE | Supervising doctor |
| credentials_verified | BOOLEAN | DEFAULT FALSE | Verification status |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on nurse_profile_id
- UNIQUE INDEX on user_id
- UNIQUE INDEX on license_number
- INDEX on license_type
- INDEX on works_under_doctor_id

---

### pharmacist_profiles
*Extended profile information specific to pharmacists*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| pharmacist_profile_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, UNIQUE | User reference |
| license_number | VARCHAR(100) | UNIQUE, NOT NULL | Pharmacy license number |
| license_expiry_date | DATE | NOT NULL | License expiration |
| pharmacy_organization_id | UUID | FOREIGN KEY → organizations.organization_id | Pharmacy workplace |
| specializations | JSON | NULLABLE | clinical, compounding, oncology, etc. |
| years_of_experience | INTEGER | NOT NULL | Years of practice |
| certifications | JSON | NULLABLE | Array of certifications |
| can_prescribe | BOOLEAN | DEFAULT FALSE | Prescribing authority (jurisdiction-dependent) |
| credentials_verified | BOOLEAN | DEFAULT FALSE | Verification status |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on pharmacist_profile_id
- UNIQUE INDEX on user_id
- UNIQUE INDEX on license_number
- INDEX on pharmacy_organization_id

---

### counselor_profiles
*Extended profile information specific to mental health professionals*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| counselor_profile_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, UNIQUE | User reference |
| license_number | VARCHAR(100) | UNIQUE, NOT NULL | Professional license number |
| license_type | ENUM | NOT NULL | psychologist, psychiatrist, therapist, counselor, social_worker |
| license_expiry_date | DATE | NOT NULL | License expiration |
| specializations | JSON | NULLABLE | CBT, trauma, addiction, family therapy, etc. |
| approach_methods | JSON | NULLABLE | Therapeutic approaches used |
| years_of_experience | INTEGER | NOT NULL | Years of practice |
| treats_age_groups | JSON | NULLABLE | children, adolescents, adults, elderly |
| consultation_fee | DECIMAL(10,2) | NOT NULL | Fee per session |
| consultation_duration_minutes | INTEGER | DEFAULT 60 | Session length |
| languages_spoken | JSON | NULLABLE | Array of languages |
| credentials_verified | BOOLEAN | DEFAULT FALSE | Verification status |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on counselor_profile_id
- UNIQUE INDEX on user_id
- UNIQUE INDEX on license_number
- INDEX on license_type
- INDEX on credentials_verified

---

### social_worker_profiles
*Extended profile information specific to social workers and community health workers*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| social_worker_profile_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, UNIQUE | User reference |
| license_number | VARCHAR(100) | NULLABLE | License number (if applicable) |
| license_type | ENUM | NULLABLE | LSW, LCSW, CHW, peer_specialist |
| areas_of_focus | JSON | NULLABLE | housing, food security, benefits, healthcare navigation, etc. |
| languages_spoken | JSON | NULLABLE | Array of languages |
| service_regions | JSON | NULLABLE | Geographic areas served |
| years_of_experience | INTEGER | NOT NULL | Years of experience |
| certifications | JSON | NULLABLE | Array of certifications |
| organization_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Employer organization |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on social_worker_profile_id
- UNIQUE INDEX on user_id
- INDEX on organization_id
- INDEX on license_type

---

### admin_profiles
*Extended profile information specific to platform and organization administrators*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| admin_profile_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, UNIQUE | User reference |
| admin_level | ENUM | NOT NULL | super_admin, org_admin, moderator, support_staff |
| organization_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Organization if org-specific admin |
| permissions | JSON | NOT NULL | Granular permission array |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on admin_profile_id
- UNIQUE INDEX on user_id
- INDEX on admin_level
- INDEX on organization_id

---

## 3. ORGANIZATION MANAGEMENT

### organizations
*Hospitals, clinics, pharmacy chains, health systems, and other healthcare organizations*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| organization_id | UUID | PRIMARY KEY | Unique identifier |
| organization_name | VARCHAR(255) | NOT NULL | Organization name |
| organization_type | ENUM | NOT NULL | hospital, clinic, pharmacy, health_system, insurance_company, lab, imaging_center, home_health, mental_health_facility |
| parent_organization_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Parent organization for hierarchies |
| registration_number | VARCHAR(100) | UNIQUE, NOT NULL | Business registration number |
| tax_id | VARCHAR(100) | NULLABLE | Tax identification number |
| email | VARCHAR(255) | NOT NULL | Organization email |
| phone_number | VARCHAR(20) | NOT NULL | Primary phone number |
| website_url | TEXT | NULLABLE | Website URL |
| logo_url | TEXT | NULLABLE | Organization logo |
| description | TEXT | NULLABLE | Organization description |
| location_address | TEXT | NOT NULL | Physical address |
| location_city | VARCHAR(100) | NOT NULL | City |
| location_state | VARCHAR(100) | NOT NULL | State/Province |
| location_country | VARCHAR(100) | NOT NULL | Country |
| postal_code | VARCHAR(20) | NOT NULL | Postal/ZIP code |
| coordinates_lat | DECIMAL(10,8) | NULLABLE | Latitude |
| coordinates_lng | DECIMAL(11,8) | NULLABLE | Longitude |
| operating_hours | JSON | NULLABLE | Operating hours structure |
| is_verified | BOOLEAN | DEFAULT FALSE | Verification status |
| verified_by | UUID | FOREIGN KEY → users.user_id, NULLABLE | Who verified |
| verified_at | TIMESTAMP | NULLABLE | When verified |
| subscription_tier_id | UUID | FOREIGN KEY → subscription_tiers.tier_id | Current subscription tier |
| subscription_status | ENUM | NOT NULL | active, trial, suspended, cancelled |
| subscription_start_date | DATE | NULLABLE | Subscription start |
| subscription_end_date | DATE | NULLABLE | Subscription end |
| created_by | UUID | FOREIGN KEY → users.user_id | Creator |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on organization_id
- UNIQUE INDEX on registration_number
- INDEX on organization_type
- INDEX on parent_organization_id
- INDEX on location_city
- INDEX on location_state
- INDEX on location_country
- INDEX on is_verified
- INDEX on subscription_status
- SPATIAL INDEX on (coordinates_lat, coordinates_lng)

---

### organization_members
*Links users to organizations with their organizational roles*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| membership_id | UUID | PRIMARY KEY | Unique identifier |
| organization_id | UUID | FOREIGN KEY → organizations.organization_id, INDEXED | Organization reference |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User reference |
| role_in_organization | ENUM | NOT NULL | owner, admin, doctor, nurse, pharmacist, staff, billing_manager |
| permissions | JSON | NULLABLE | Granular permissions array |
| employment_type | ENUM | NOT NULL | full_time, part_time, contractor, volunteer |
| joined_at | TIMESTAMP | DEFAULT NOW() | Join date |
| left_at | TIMESTAMP | NULLABLE | Leave date |
| status | ENUM | NOT NULL | active, inactive, on_leave |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on membership_id
- INDEX on organization_id
- INDEX on user_id
- INDEX on status
- COMPOSITE INDEX on (organization_id, user_id)
- COMPOSITE INDEX on (user_id, status)

---

### organization_departments
*Departments within healthcare organizations*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| department_id | UUID | PRIMARY KEY | Unique identifier |
| organization_id | UUID | FOREIGN KEY → organizations.organization_id | Organization reference |
| department_name | VARCHAR(200) | NOT NULL | Department name |
| department_type | ENUM | NOT NULL | emergency, cardiology, orthopedics, pharmacy, administration, radiology, laboratory, etc. |
| head_of_department | UUID | FOREIGN KEY → users.user_id, NULLABLE | Department head |
| location_within_facility | TEXT | NULLABLE | Physical location description |
| contact_phone | VARCHAR(20) | NULLABLE | Department phone |
| contact_email | VARCHAR(255) | NULLABLE | Department email |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on department_id
- INDEX on organization_id
- INDEX on department_type
- INDEX on head_of_department

---


## 4. SUBSCRIPTIONS & PAYMENTS

### subscription_tiers
*Different subscription levels for organizations and individual users*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| tier_id | UUID | PRIMARY KEY | Unique identifier |
| tier_name | VARCHAR(100) | NOT NULL | Basic, Professional, Enterprise, etc. |
| tier_type | ENUM | NOT NULL | individual, organization |
| price_monthly | DECIMAL(10,2) | NOT NULL | Monthly price |
| price_annual | DECIMAL(10,2) | NOT NULL | Annual price |
| currency | VARCHAR(3) | DEFAULT 'USD' | Currency code |
| features | JSON | NOT NULL | Array of included features |
| max_users | INTEGER | NULLABLE | Max users (for organization tiers) |
| max_consultations_per_month | INTEGER | NULLABLE | Consultation limit |
| max_storage_gb | INTEGER | NOT NULL | Storage limit in GB |
| priority_support | BOOLEAN | DEFAULT FALSE | Priority support access |
| white_label_option | BOOLEAN | DEFAULT FALSE | White-label availability |
| api_access | BOOLEAN | DEFAULT FALSE | API access |
| analytics_access | ENUM | DEFAULT 'basic' | basic, advanced, custom |
| is_active | BOOLEAN | DEFAULT TRUE | Tier availability status |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on tier_id
- INDEX on tier_type
- INDEX on is_active

---

### user_subscriptions
*Individual user subscriptions*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| subscription_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User reference |
| tier_id | UUID | FOREIGN KEY → subscription_tiers.tier_id | Tier reference |
| status | ENUM | NOT NULL | active, trial, cancelled, expired, suspended |
| billing_cycle | ENUM | NOT NULL | monthly, annual |
| start_date | DATE | NOT NULL | Subscription start |
| end_date | DATE | NULLABLE | Subscription end (null for ongoing) |
| trial_end_date | DATE | NULLABLE | Trial period end |
| auto_renew | BOOLEAN | DEFAULT TRUE | Auto-renewal status |
| next_billing_date | DATE | NULLABLE | Next billing date |
| cancellation_date | DATE | NULLABLE | When cancelled |
| cancellation_reason | TEXT | NULLABLE | Cancellation reason |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on subscription_id
- INDEX on user_id
- INDEX on tier_id
- INDEX on status
- INDEX on next_billing_date

---

### payments
*All payment transactions across the platform*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| payment_id | UUID | PRIMARY KEY | Unique identifier |
| payer_user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User making payment |
| payer_organization_id | UUID | FOREIGN KEY → organizations.organization_id, INDEXED, NULLABLE | Organization making payment |
| payee_user_id | UUID | FOREIGN KEY → users.user_id, INDEXED, NULLABLE | User receiving payment (for consultations) |
| payee_organization_id | UUID | FOREIGN KEY → organizations.organization_id, INDEXED, NULLABLE | Organization receiving payment |
| payment_type | ENUM | NOT NULL | consultation, subscription, medication, lab_test, delivery_fee, copay, product_purchase |
| amount | DECIMAL(10,2) | NOT NULL | Payment amount |
| currency | VARCHAR(3) | DEFAULT 'USD' | Currency code |
| payment_method | ENUM | NOT NULL | card, bank_transfer, wallet, insurance, mobile_money |
| payment_status | ENUM | NOT NULL | pending, completed, failed, refunded, disputed |
| transaction_reference | VARCHAR(100) | UNIQUE, NOT NULL | Unique transaction reference |
| payment_gateway | VARCHAR(50) | NOT NULL | Stripe, PayPal, Flutterwave, etc. |
| gateway_transaction_id | VARCHAR(255) | NULLABLE | Gateway transaction ID |
| related_entity_id | UUID | NULLABLE | consultation_id, prescription_id, order_id, etc. |
| related_entity_type | VARCHAR(50) | NULLABLE | Entity type reference |
| payment_metadata | JSON | NULLABLE | Additional payment info |
| paid_at | TIMESTAMP | NULLABLE | When payment completed |
| refunded_at | TIMESTAMP | NULLABLE | When refunded |
| refund_amount | DECIMAL(10,2) | NULLABLE | Refund amount |
| refund_reason | TEXT | NULLABLE | Refund reason |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on payment_id
- UNIQUE INDEX on transaction_reference
- INDEX on payer_user_id
- INDEX on payer_organization_id
- INDEX on payee_user_id
- INDEX on payee_organization_id
- INDEX on payment_type
- INDEX on payment_status
- INDEX on payment_gateway
- INDEX on related_entity_id
- INDEX on paid_at
- COMPOSITE INDEX on (payer_user_id, payment_status)

---

### payment_methods
*Saved payment methods for users*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| payment_method_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User reference |
| method_type | ENUM | NOT NULL | credit_card, debit_card, bank_account, digital_wallet |
| is_default | BOOLEAN | DEFAULT FALSE | Default payment method |
| card_last_four | VARCHAR(4) | NULLABLE | Last 4 digits of card |
| card_brand | VARCHAR(50) | NULLABLE | Visa, Mastercard, Amex, etc. |
| expiry_month | INTEGER | NULLABLE | Card expiry month (1-12) |
| expiry_year | INTEGER | NULLABLE | Card expiry year |
| billing_address | TEXT | NULLABLE | Billing address |
| payment_gateway_token | VARCHAR(255) | NOT NULL | Tokenized payment info |
| is_active | BOOLEAN | DEFAULT TRUE | Active status |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on payment_method_id
- INDEX on user_id
- INDEX on is_default
- INDEX on is_active

---

### invoices
*Invoices for all payments*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| invoice_id | UUID | PRIMARY KEY | Unique identifier |
| invoice_number | VARCHAR(50) | UNIQUE, INDEXED, NOT NULL | Unique invoice number |
| payment_id | UUID | FOREIGN KEY → payments.payment_id | Associated payment |
| billed_to_user_id | UUID | FOREIGN KEY → users.user_id, NULLABLE | User being billed |
| billed_to_organization_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Organization being billed |
| billed_by_organization_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Billing organization |
| invoice_date | DATE | NOT NULL | Invoice date |
| due_date | DATE | NOT NULL | Payment due date |
| line_items | JSON | NOT NULL | Itemized charges array |
| subtotal | DECIMAL(10,2) | NOT NULL | Subtotal before tax |
| tax_amount | DECIMAL(10,2) | DEFAULT 0.00 | Tax amount |
| discount_amount | DECIMAL(10,2) | NULLABLE | Discount amount |
| total_amount | DECIMAL(10,2) | NOT NULL | Total amount |
| status | ENUM | NOT NULL | draft, sent, paid, overdue, cancelled |
| pdf_url | TEXT | NULLABLE | Invoice PDF URL |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on invoice_id
- UNIQUE INDEX on invoice_number
- INDEX on payment_id
- INDEX on billed_to_user_id
- INDEX on billed_to_organization_id
- INDEX on status
- INDEX on due_date

---

## 5. CONSULTATIONS & APPOINTMENTS

### appointments
*Scheduled consultations between patients and healthcare providers*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| appointment_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| provider_id | UUID | FOREIGN KEY → users.user_id, INDEXED | Provider reference |
| provider_type | ENUM | NOT NULL | doctor, nurse, counselor, social_worker |
| organization_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Organization if applicable |
| appointment_type | ENUM | NOT NULL | video, audio, chat, in_person |
| consultation_reason | TEXT | NOT NULL | Reason for visit |
| status | ENUM | NOT NULL | scheduled, confirmed, in_progress, completed, cancelled, no_show |
| scheduled_start_time | TIMESTAMP | INDEXED, NOT NULL | Scheduled start |
| scheduled_end_time | TIMESTAMP | NOT NULL | Scheduled end |
| actual_start_time | TIMESTAMP | NULLABLE | Actual start time |
| actual_end_time | TIMESTAMP | NULLABLE | Actual end time |
| meeting_link | TEXT | NULLABLE | Video call link |
| meeting_room_id | VARCHAR(100) | NULLABLE | Meeting room ID |
| location_address | TEXT | NULLABLE | Address for in-person |
| appointment_notes | TEXT | NULLABLE | Pre-appointment notes |
| cancellation_reason | TEXT | NULLABLE | Cancellation reason |
| cancelled_by | UUID | FOREIGN KEY → users.user_id, NULLABLE | Who cancelled |
| cancelled_at | TIMESTAMP | NULLABLE | When cancelled |
| reminder_sent | BOOLEAN | DEFAULT FALSE | Reminder notification sent |
| follow_up_required | BOOLEAN | DEFAULT FALSE | Follow-up needed |
| follow_up_date | TIMESTAMP | NULLABLE | Suggested follow-up date |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on appointment_id
- INDEX on patient_id
- INDEX on provider_id
- INDEX on organization_id
- INDEX on status
- INDEX on scheduled_start_time
- INDEX on appointment_type
- COMPOSITE INDEX on (provider_id, scheduled_start_time)
- COMPOSITE INDEX on (patient_id, scheduled_start_time)



*** FULL DATA AND LOOKUP ***

## 1. USER MANAGEMENT & AUTHENTICATION

### users
*Base table for all platform users - single registration point for everyone*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| consultation_id | UUID | PRIMARY KEY | Unique identifier |
| appointment_id | UUID | FOREIGN KEY → appointments.appointment_id, UNIQUE | Associated appointment |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| provider_id | UUID | FOREIGN KEY → users.user_id, INDEXED | Provider reference |
| chief_complaint | TEXT | NOT NULL | Main reason for visit |
| symptoms | JSON | NULLABLE | Array of symptoms |
| symptom_duration | VARCHAR(100) | NULLABLE | How long symptoms persist |
| diagnosis | TEXT | NULLABLE | Clinical diagnosis |
| diagnosis_codes | JSON | NULLABLE | ICD-10 codes array |
| treatment_plan | TEXT | NULLABLE | Recommended treatment |
| clinical_notes | TEXT | NULLABLE | Provider notes |
| vitals | JSON | NULLABLE | Blood pressure, temp, heart rate, etc. |
| ai_suggestions | JSON | NULLABLE | AI-generated clinical insights |
| provider_overrides | JSON | NULLABLE | When provider disagrees with AI |
| consultation_duration_minutes | INTEGER | NULLABLE | Actual duration |
| consultation_recording_url | TEXT | NULLABLE | Recording URL (with consent) |
| consultation_transcript | TEXT | NULLABLE | Transcript text |
| follow_up_instructions | TEXT | NULLABLE | Post-consultation instructions |
| referral_required | BOOLEAN | DEFAULT FALSE | Needs referral |
| referred_to_provider_id | UUID | FOREIGN KEY → users.user_id, NULLABLE | Referral target |
| consultation_fee | DECIMAL(10,2) | NOT NULL | Consultation cost |
| payment_id | UUID | FOREIGN KEY → payments.payment_id, NULLABLE | Payment reference |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on consultation_id
- UNIQUE INDEX on appointment_id
- INDEX on patient_id
- INDEX on provider_id
- INDEX on created_at
- INDEX on referral_required

---

### consultation_attachments
*Files, images, and documents attached to consultations*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| attachment_id | UUID | PRIMARY KEY | Unique identifier |
| consultation_id | UUID | FOREIGN KEY → consultations.consultation_id, INDEXED | Consultation reference |
| uploaded_by | UUID | FOREIGN KEY → users.user_id | Who uploaded |
| file_name | VARCHAR(255) | NOT NULL | Original filename |
| file_type | VARCHAR(100) | NOT NULL | MIME type |
| file_size_bytes | BIGINT | NOT NULL | File size |
| file_url | TEXT | NOT NULL | Storage URL |
| attachment_type | ENUM | NOT NULL | lab_result, imaging, document, photo, other |
| description | TEXT | NULLABLE | File description |
| created_at | TIMESTAMP | DEFAULT NOW() | Upload time |

**Indexes:**
- PRIMARY KEY on attachment_id
- INDEX on consultation_id
- INDEX on uploaded_by
- INDEX on attachment_type

---

## 6. PRESCRIPTIONS & MEDICATIONS

### prescriptions
*Medication prescriptions written by providers*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| prescription_id | UUID | PRIMARY KEY | Unique identifier |
| consultation_id | UUID | FOREIGN KEY → consultations.consultation_id, INDEXED, NULLABLE | Related consultation |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| prescriber_id | UUID | FOREIGN KEY → doctor_profiles.doctor_profile_id, INDEXED | Prescribing doctor |
| organization_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Prescribing organization |
| prescription_date | TIMESTAMP | NOT NULL | When prescribed |
| prescription_number | VARCHAR(50) | UNIQUE, NOT NULL | Unique prescription number |
| status | ENUM | NOT NULL | pending, sent_to_pharmacy, dispensed, partially_dispensed, cancelled, expired |
| pharmacy_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Preferred pharmacy |
| pharmacist_verified_by | UUID | FOREIGN KEY → pharmacist_profiles.pharmacist_profile_id, NULLABLE | Verifying pharmacist |
| pharmacist_verified_at | TIMESTAMP | NULLABLE | Verification time |
| notes_for_pharmacist | TEXT | NULLABLE | Special instructions for pharmacist |
| patient_instructions | TEXT | NULLABLE | Instructions for patient |
| refills_allowed | INTEGER | DEFAULT 0 | Number of refills |
| expires_at | TIMESTAMP | NOT NULL | Prescription expiration |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on prescription_id
- UNIQUE INDEX on prescription_number
- INDEX on consultation_id
- INDEX on patient_id
- INDEX on prescriber_id
- INDEX on pharmacy_id
- INDEX on status
- INDEX on expires_at

---

### prescription_items
*Individual medications within a prescription*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| prescription_item_id | UUID | PRIMARY KEY | Unique identifier |
| prescription_id | UUID | FOREIGN KEY → prescriptions.prescription_id, INDEXED | Prescription reference |
| medication_id | UUID | FOREIGN KEY → medications.medication_id | Medication reference |
| medication_name | VARCHAR(255) | NOT NULL | Medication name (denormalized) |
| dosage | VARCHAR(100) | NOT NULL | e.g., "500mg" |
| form | VARCHAR(50) | NOT NULL | tablet, capsule, syrup, injection |
| quantity | INTEGER | NOT NULL | Amount to dispense |
| quantity_unit | VARCHAR(50) | NOT NULL | tablets, ml, etc. |
| frequency | VARCHAR(100) | NOT NULL | "twice daily", "as needed" |
| duration_days | INTEGER | NOT NULL | Treatment duration |
| route | VARCHAR(50) | NOT NULL | oral, topical, injection |
| instructions | TEXT | NOT NULL | How to take medication |
| is_generic_allowed | BOOLEAN | DEFAULT TRUE | Generic substitution allowed |
| is_dispensed | BOOLEAN | DEFAULT FALSE | Dispensing status |
| dispensed_at | TIMESTAMP | NULLABLE | When dispensed |
| dispensed_quantity | INTEGER | NULLABLE | Actual quantity dispensed |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |

**Indexes:**
- PRIMARY KEY on prescription_item_id
- INDEX on prescription_id
- INDEX on medication_id
- INDEX on is_dispensed

---

### medications
*Master medication database (formulary)*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| medication_id | UUID | PRIMARY KEY | Unique identifier |
| medication_name | VARCHAR(255) | INDEXED, NOT NULL | Medication name |
| generic_name | VARCHAR(255) | INDEXED, NOT NULL | Generic/chemical name |
| brand_names | JSON | NULLABLE | Array of brand names |
| drug_class | VARCHAR(100) | NOT NULL | Pharmacological class |
| controlled_substance_schedule | ENUM | NULLABLE | I, II, III, IV, V, non_controlled |
| forms_available | JSON | NOT NULL | tablet, capsule, syrup, etc. |
| strengths_available | JSON | NOT NULL | Available strengths |
| manufacturer | VARCHAR(200) | NULLABLE | Manufacturer name |
| description | TEXT | NULLABLE | Medication description |
| indications | JSON | NULLABLE | What it treats |
| contraindications | JSON | NULLABLE | When not to use |
| side_effects | JSON | NULLABLE | Common side effects |
| interactions | JSON | NULLABLE | Drug interactions |
| pregnancy_category | VARCHAR(10) | NULLABLE | Pregnancy safety category |
| requires_prescription | BOOLEAN | DEFAULT TRUE | Prescription requirement |
| is_active | BOOLEAN | DEFAULT TRUE | Currently available |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on medication_id
- INDEX on medication_name
- INDEX on generic_name
- INDEX on drug_class
- INDEX on is_active
- FULLTEXT INDEX on (medication_name, generic_name)

---

### medication_inventory
*Pharmacy medication inventory tracking*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| inventory_id | UUID | PRIMARY KEY | Unique identifier |
| organization_id | UUID | FOREIGN KEY → organizations.organization_id, INDEXED | Pharmacy reference |
| medication_id | UUID | FOREIGN KEY → medications.medication_id, INDEXED | Medication reference |
| batch_number | VARCHAR(100) | NOT NULL | Batch/lot number |
| quantity_in_stock | INTEGER | NOT NULL | Current stock level |
| unit_price | DECIMAL(10,2) | NOT NULL | Selling price |
| cost_price | DECIMAL(10,2) | NOT NULL | Purchase cost |
| expiry_date | DATE | NOT NULL | Expiration date |
| supplier | VARCHAR(200) | NULLABLE | Supplier name |
| reorder_level | INTEGER | NOT NULL | Minimum stock threshold |
| reorder_quantity | INTEGER | NOT NULL | Quantity to reorder |
| location_in_pharmacy | VARCHAR(100) | NULLABLE | Storage location |
| status | ENUM | NOT NULL | in_stock, low_stock, out_of_stock, expired, recalled |
| last_restocked_at | TIMESTAMP | NULLABLE | Last restock time |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on inventory_id
- INDEX on organization_id
- INDEX on medication_id
- INDEX on status
- INDEX on expiry_date
- COMPOSITE INDEX on (organization_id, medication_id)

---

## 7. ORDERS & DELIVERY

### orders
*Medication orders and other product purchases*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| order_id | UUID | PRIMARY KEY | Unique identifier |
| order_number | VARCHAR(50) | UNIQUE, INDEXED, NOT NULL | Unique order number |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient/customer |
| prescription_id | UUID | FOREIGN KEY → prescriptions.prescription_id, NULLABLE, INDEXED | Related prescription |
| pharmacy_id | UUID | FOREIGN KEY → organizations.organization_id, INDEXED | Fulfilling pharmacy |
| order_type | ENUM | NOT NULL | prescription, over_the_counter, medical_supplies |
| order_status | ENUM | NOT NULL | pending, confirmed, preparing, ready_for_pickup, out_for_delivery, delivered, cancelled |
| payment_id | UUID | FOREIGN KEY → payments.payment_id | Payment reference |
| payment_status | ENUM | NOT NULL | pending, paid, refunded |
| subtotal | DECIMAL(10,2) | NOT NULL | Subtotal amount |
| delivery_fee | DECIMAL(10,2) | DEFAULT 0.00 | Delivery charge |
| tax | DECIMAL(10,2) | DEFAULT 0.00 | Tax amount |
| discount | DECIMAL(10,2) | NULLABLE | Discount amount |
| total_amount | DECIMAL(10,2) | NOT NULL | Total order amount |
| delivery_method | ENUM | NOT NULL | pickup, home_delivery, courier |
| delivery_address | TEXT | NULLABLE | Delivery address |
| delivery_instructions | TEXT | NULLABLE | Special delivery notes |
| estimated_delivery_time | TIMESTAMP | NULLABLE | Expected delivery |
| actual_delivery_time | TIMESTAMP | NULLABLE | Actual delivery time |
| tracking_number | VARCHAR(100) | NULLABLE | Tracking number |
| created_at | TIMESTAMP | DEFAULT NOW() | Order creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on order_id
- UNIQUE INDEX on order_number
- INDEX on patient_id
- INDEX on prescription_id
- INDEX on pharmacy_id
- INDEX on order_status
- INDEX on payment_status
- INDEX on created_at

---

### order_items
*Individual items within an order*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| order_item_id | UUID | PRIMARY KEY | Unique identifier |
| order_id | UUID | FOREIGN KEY → orders.order_id, INDEXED | Order reference |
| prescription_item_id | UUID | FOREIGN KEY → prescription_items.prescription_item_id, NULLABLE | Related prescription item |
| medication_id | UUID | FOREIGN KEY → medications.medication_id, NULLABLE | Medication reference |
| product_name | VARCHAR(255) | NOT NULL | Product name |
| quantity | INTEGER | NOT NULL | Quantity ordered |
| unit_price | DECIMAL(10,2) | NOT NULL | Price per unit |
| total_price | DECIMAL(10,2) | NOT NULL | Total for this item |
| is_substituted | BOOLEAN | DEFAULT FALSE | Generic substitution made |
| substituted_with_medication_id | UUID | FOREIGN KEY → medications.medication_id, NULLABLE | Substitute medication |
| status | ENUM | NOT NULL | pending, dispensed, out_of_stock, cancelled |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |

**Indexes:**
- PRIMARY KEY on order_item_id
- INDEX on order_id
- INDEX on prescription_item_id
- INDEX on medication_id
- INDEX on status

---

### deliveries
*Delivery tracking and logistics*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| delivery_id | UUID | PRIMARY KEY | Unique identifier |
| order_id | UUID | FOREIGN KEY → orders.order_id, UNIQUE, INDEXED | Order reference |
| courier_service | VARCHAR(200) | NULLABLE | Courier company name |
| courier_name | VARCHAR(200) | NULLABLE | Delivery person name |
| courier_phone | VARCHAR(20) | NULLABLE | Courier contact |
| vehicle_type | ENUM | NULLABLE | bike, motorcycle, car, van, on_foot |
| vehicle_number | VARCHAR(50) | NULLABLE | Vehicle registration |
| pickup_time | TIMESTAMP | NULLABLE | When picked up |
| delivery_time | TIMESTAMP | NULLABLE | When delivered |
| delivery_status | ENUM | NOT NULL | assigned, picked_up, in_transit, arrived, delivered, failed, returned |
| current_location_lat | DECIMAL(10,8) | NULLABLE | Current latitude |
| current_location_lng | DECIMAL(11,8) | NULLABLE | Current longitude |
| delivery_proof_photo_url | TEXT | NULLABLE | Proof of delivery photo |
| recipient_signature_url | TEXT | NULLABLE | Signature image |
| delivery_notes | TEXT | NULLABLE | Delivery notes |
| failed_reason | TEXT | NULLABLE | Delivery failure reason |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on delivery_id
- UNIQUE INDEX on order_id
- INDEX on delivery_status
- INDEX on courier_service
- SPATIAL INDEX on (current_location_lat, current_location_lng)

---

## 8. MESSAGING & COMMUNICATION

### conversations
*Chat conversations between users*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| conversation_id | UUID | PRIMARY KEY | Unique identifier |
| conversation_type | ENUM | NOT NULL | one_on_one, group, consultation_chat, support_chat |
| related_consultation_id | UUID | FOREIGN KEY → consultations.consultation_id, NULLABLE, INDEXED | Related consultation |
| is_archived | BOOLEAN | DEFAULT FALSE | Archive status |
| created_by | UUID | FOREIGN KEY → users.user_id | Creator |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |
| last_message_at | TIMESTAMP | INDEXED, NULLABLE | Last message timestamp |

**Indexes:**
- PRIMARY KEY on conversation_id
- INDEX on conversation_type
- INDEX on related_consultation_id
- INDEX on created_by
- INDEX on last_message_at

---

### conversation_participants
*Users participating in a conversation*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| participant_id | UUID | PRIMARY KEY | Unique identifier |
| conversation_id | UUID | FOREIGN KEY → conversations.conversation_id, INDEXED | Conversation reference |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User reference |
| role_in_conversation | ENUM | NOT NULL | patient, provider, admin, support_agent |
| joined_at | TIMESTAMP | DEFAULT NOW() | Join time |
| left_at | TIMESTAMP | NULLABLE | Leave time |
| last_read_at | TIMESTAMP | NULLABLE | Last read timestamp |
| notification_preference | ENUM | DEFAULT 'all' | all, mentions_only, none |
| is_muted | BOOLEAN | DEFAULT FALSE | Muted status |

**Indexes:**
- PRIMARY KEY on participant_id
- INDEX on conversation_id
- INDEX on user_id
- COMPOSITE INDEX on (conversation_id, user_id)

---

### messages
*Individual messages in conversations*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| message_id | UUID | PRIMARY KEY | Unique identifier |
| conversation_id | UUID | FOREIGN KEY → conversations.conversation_id, INDEXED | Conversation reference |
| sender_id | UUID | FOREIGN KEY → users.user_id, INDEXED | Message sender |
| message_content | TEXT | NOT NULL | Message text |
| message_type | ENUM | NOT NULL | text, image, file, audio, video, system_notification |
| file_url | TEXT | NULLABLE | Attachment URL |
| file_name | VARCHAR(255) | NULLABLE | Attachment filename |
| file_size_bytes | BIGINT | NULLABLE | File size |
| is_edited | BOOLEAN | DEFAULT FALSE | Edit status |
| edited_at | TIMESTAMP | NULLABLE | Edit time |
| replied_to_message_id | UUID | FOREIGN KEY → messages.message_id, NULLABLE | Reply reference |
| is_deleted | BOOLEAN | DEFAULT FALSE | Deletion status |
| deleted_at | TIMESTAMP | NULLABLE | Deletion time |
| read_by | JSON | DEFAULT '[]' | Array of user_ids who read |
| reactions | JSON | DEFAULT '[]' | Emoji reactions array |
| sent_at | TIMESTAMP | INDEXED, NOT NULL | Send time |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |

**Indexes:**
- PRIMARY KEY on message_id
- INDEX on conversation_id
- INDEX on sender_id
- INDEX on sent_at
- INDEX on is_deleted
- COMPOSITE INDEX on (conversation_id, sent_at)

---

### notifications
*System and user notifications*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| notification_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | Recipient user |
| notification_type | ENUM | NOT NULL | appointment_reminder, message, prescription_ready, lab_result, payment_due, system_announcement, health_alert |
| title | VARCHAR(255) | NOT NULL | Notification title |
| content | TEXT | NOT NULL | Notification content |
| action_url | TEXT | NULLABLE | Deep link URL |
| related_entity_id | UUID | NULLABLE | Related record ID |
| related_entity_type | VARCHAR(50) | NULLABLE | Related record type |
| is_read | BOOLEAN | DEFAULT FALSE | Read status |
| read_at | TIMESTAMP | NULLABLE | Read time |
| is_pushed | BOOLEAN | DEFAULT FALSE | Push notification sent |
| pushed_at | TIMESTAMP | NULLABLE | Push time |
| priority | ENUM | DEFAULT 'medium' | low, medium, high, urgent |
| expires_at | TIMESTAMP | NULLABLE | Expiration time |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |

**Indexes:**
- PRIMARY KEY on notification_id
- INDEX on user_id
- INDEX on notification_type
- INDEX on is_read
- INDEX on priority
- INDEX on created_at
- COMPOSITE INDEX on (user_id, is_read)

---

## 9. SOCIAL MEDIA FEATURES

### posts
*User-generated content posts*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| post_id | UUID | PRIMARY KEY | Unique identifier |
| author_id | UUID | FOREIGN KEY → users.user_id, INDEXED | Post author |
| post_type | ENUM | NOT NULL | text, image, video, article, poll, health_tip, experience_share |
| content | TEXT | NOT NULL | Post content |
| media_urls | JSON | NULLABLE | Array of media URLs |
| tags | JSON | DEFAULT '[]' | Hashtags array |
| mentioned_users | JSON | DEFAULT '[]' | Tagged user_ids |
| visibility | ENUM | DEFAULT 'public' | public, followers_only, private, community_only |
| community_id | UUID | FOREIGN KEY → communities.community_id, NULLABLE, INDEXED | Community if posted to one |
| is_anonymous | BOOLEAN | DEFAULT FALSE | Anonymous posting |
| is_verified_health_info | BOOLEAN | DEFAULT FALSE | Verified by medical professional |
| verified_by | UUID | FOREIGN KEY → users.user_id, NULLABLE | Verifying provider |
| view_count | INTEGER | DEFAULT 0 | View counter |
| like_count | INTEGER | DEFAULT 0 | Like counter |
| comment_count | INTEGER | DEFAULT 0 | Comment counter |
| share_count | INTEGER | DEFAULT 0 | Share counter |
| is_pinned | BOOLEAN | DEFAULT FALSE | Pinned status |
| is_edited | BOOLEAN | DEFAULT FALSE | Edit status |
| edited_at | TIMESTAMP | NULLABLE | Edit time |
| is_deleted | BOOLEAN | DEFAULT FALSE | Deletion status |
| deleted_at | TIMESTAMP | NULLABLE | Deletion time |
| created_at | TIMESTAMP | INDEXED, DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on post_id
- INDEX on author_id
- INDEX on post_type
- INDEX on visibility
- INDEX on community_id
- INDEX on is_deleted
- INDEX on created_at
- INDEX on like_count
- INDEX on view_count
- FULLTEXT INDEX on content

---

### comments
*Comments on posts*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| comment_id | UUID | PRIMARY KEY | Unique identifier |
| post_id | UUID | FOREIGN KEY → posts.post_id, INDEXED | Post reference |
| author_id | UUID | FOREIGN KEY → users.user_id, INDEXED | Comment author |
| parent_comment_id | UUID | FOREIGN KEY → comments.comment_id, NULLABLE | Parent for nested replies |
| comment_content | TEXT | NOT NULL | Comment text |
| is_anonymous | BOOLEAN | DEFAULT FALSE | Anonymous comment |
| like_count | INTEGER | DEFAULT 0 | Like counter |
| is_edited | BOOLEAN | DEFAULT FALSE | Edit status |
| edited_at | TIMESTAMP | NULLABLE | Edit time |
| is_deleted | BOOLEAN | DEFAULT FALSE | Deletion status |
| deleted_at | TIMESTAMP | NULLABLE | Deletion time |
| created_at | TIMESTAMP | INDEXED, DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on comment_id
- INDEX on post_id
- INDEX on author_id
- INDEX on parent_comment_id
- INDEX on is_deleted
- INDEX on created_at
- COMPOSITE INDEX on (post_id, created_at)

---

### reactions
*Likes and other reactions to posts and comments*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| reaction_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User reacting |
| target_entity_id | UUID | INDEXED, NOT NULL | post_id or comment_id |
| target_entity_type | ENUM | NOT NULL | post, comment |
| reaction_type | ENUM | NOT NULL | like, love, support, insightful, helpful |
| created_at | TIMESTAMP | DEFAULT NOW() | Reaction time |

**Constraints:**
- UNIQUE (user_id, target_entity_id, target_entity_type, reaction_type)

**Indexes:**
- PRIMARY KEY on reaction_id
- INDEX on user_id
- INDEX on target_entity_id
- INDEX on target_entity_type
- COMPOSITE INDEX on (target_entity_id, target_entity_type)

---

### communities
*Health support communities and groups*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| community_id | UUID | PRIMARY KEY | Unique identifier |
| community_name | VARCHAR(255) | NOT NULL | Community name |
| community_description | TEXT | NOT NULL | Description |
| community_type | ENUM | NOT NULL | condition_support, wellness, mental_health, caregivers, local_health |
| related_health_topic | VARCHAR(200) | NULLABLE | Health topic focus |
| avatar_url | TEXT | NULLABLE | Community avatar |
| cover_photo_url | TEXT | NULLABLE | Cover photo |
| privacy | ENUM | DEFAULT 'public' | public, private, closed |
| requires_approval | BOOLEAN | DEFAULT FALSE | Membership approval required |
| member_count | INTEGER | DEFAULT 0 | Member counter |
| post_count | INTEGER | DEFAULT 0 | Post counter |
| created_by | UUID | FOREIGN KEY → users.user_id | Creator |
| moderated_by | JSON | DEFAULT '[]' | Array of moderator user_ids |
| rules | TEXT | NULLABLE | Community rules |
| is_verified | BOOLEAN | DEFAULT FALSE | Official community status |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on community_id
- INDEX on community_type
- INDEX on privacy
- INDEX on created_by
- INDEX on member_count
- FULLTEXT INDEX on (community_name, community_description)

---

### community_members
*Members of communities*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| membership_id | UUID | PRIMARY KEY | Unique identifier |
| community_id | UUID | FOREIGN KEY → communities.community_id, INDEXED | Community reference |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User reference |
| role | ENUM | DEFAULT 'member' | member, moderator, admin |
| joined_at | TIMESTAMP | DEFAULT NOW() | Join time |
| invitation_status | ENUM | NULLABLE | invited, requested, approved, rejected |
| invited_by | UUID | FOREIGN KEY → users.user_id, NULLABLE | Who invited |
| is_muted | BOOLEAN | DEFAULT FALSE | Muted status |
| notification_preference | ENUM | DEFAULT 'all' | all, important_only, none |

**Indexes:**
- PRIMARY KEY on membership_id
- INDEX on community_id
- INDEX on user_id
- INDEX on role
- COMPOSITE INDEX on (community_id, user_id)

---

### follows
*User following relationships*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| follow_id | UUID | PRIMARY KEY | Unique identifier |
| follower_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User following |
| following_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User being followed |
| followed_at | TIMESTAMP | DEFAULT NOW() | Follow time |

**Constraints:**
- UNIQUE (follower_id, following_id)

**Indexes:**
- PRIMARY KEY on follow_id
- INDEX on follower_id
- INDEX on following_id
- COMPOSITE INDEX on (follower_id, following_id)

---

### shares
*Post sharing tracking*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| share_id | UUID | PRIMARY KEY | Unique identifier |
| post_id | UUID | FOREIGN KEY → posts.post_id, INDEXED | Shared post |
| shared_by | UUID | FOREIGN KEY → users.user_id, INDEXED | User sharing |
| share_destination | ENUM | NOT NULL | timeline, community, direct_message, external |
| shared_to_community_id | UUID | FOREIGN KEY → communities.community_id, NULLABLE | Target community |
| share_comment | TEXT | NULLABLE | Comment with share |
| created_at | TIMESTAMP | DEFAULT NOW() | Share time |

**Indexes:**
- PRIMARY KEY on share_id
- INDEX on post_id
- INDEX on shared_by
- INDEX on share_destination
- INDEX on created_at

---

## 10. HEALTH RECORDS & DATA

### medical_records
*Central medical records repository*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| record_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| record_type | ENUM | NOT NULL | lab_result, imaging, diagnosis, procedure, vaccination, hospitalization, surgery, allergy, document |
| record_date | DATE | INDEXED, NOT NULL | Record date |
| provider_id | UUID | FOREIGN KEY → users.user_id, NULLABLE | Associated provider |
| organization_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Associated organization |
| consultation_id | UUID | FOREIGN KEY → consultations.consultation_id, NULLABLE | Related consultation |
| title | VARCHAR(255) | NOT NULL | Record title |
| description | TEXT | NULLABLE | Description |
| record_data | JSON | NULLABLE | Structured data |
| file_urls | JSON | NULLABLE | Attached files array |
| is_verified | BOOLEAN | DEFAULT FALSE | Verification status |
| verified_by | UUID | FOREIGN KEY → users.user_id, NULLABLE | Verifying user |
| tags | JSON | DEFAULT '[]' | Tags array |
| visibility | ENUM | DEFAULT 'private' | private, shared_with_providers, shared_with_family |
| shared_with_users | JSON | DEFAULT '[]' | Array of user_ids with access |
| created_by | UUID | FOREIGN KEY → users.user_id | Creator |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on record_id
- INDEX on patient_id
- INDEX on record_type
- INDEX on record_date
- INDEX on provider_id
- INDEX on organization_id
- INDEX on consultation_id
- COMPOSITE INDEX on (patient_id, record_date)

---

### vital_signs_logs
*Patient vital signs tracking over time*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| vital_log_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| recorded_at | TIMESTAMP | INDEXED, NOT NULL | Recording time |
| recorded_by | UUID | FOREIGN KEY → users.user_id, NULLABLE | Who recorded (self or provider) |
| consultation_id | UUID | FOREIGN KEY → consultations.consultation_id, NULLABLE | Related consultation |
| blood_pressure_systolic | INTEGER | NULLABLE | Systolic BP (mmHg) |
| blood_pressure_diastolic | INTEGER | NULLABLE | Diastolic BP (mmHg) |
| heart_rate_bpm | INTEGER | NULLABLE | Heart rate (beats/min) |
| respiratory_rate | INTEGER | NULLABLE | Breaths per minute |
| temperature_celsius | DECIMAL(4,2) | NULLABLE | Body temperature (°C) |
| oxygen_saturation | INTEGER | NULLABLE | SpO2 percentage |
| blood_glucose_mg_dl | DECIMAL(5,2) | NULLABLE | Blood glucose (mg/dL) |
| weight_kg | DECIMAL(5,2) | NULLABLE | Weight (kg) |
| height_cm | DECIMAL(5,2) | NULLABLE | Height (cm) |
| bmi | DECIMAL(4,2) | NULLABLE | Body Mass Index (computed) |
| notes | TEXT | NULLABLE | Additional notes |
| source | ENUM | DEFAULT 'manual' | manual, device_sync, consultation |
| device_id | VARCHAR(100) | NULLABLE | Device identifier |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |

**Indexes:**
- PRIMARY KEY on vital_log_id
- INDEX on patient_id
- INDEX on recorded_at
- INDEX on recorded_by
- INDEX on consultation_id
- COMPOSITE INDEX on (patient_id, recorded_at)

---

### lab_tests
*Laboratory test records*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| lab_test_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| ordered_by_doctor_id | UUID | FOREIGN KEY → doctor_profiles.doctor_profile_id | Ordering doctor |
| lab_organization_id | UUID | FOREIGN KEY → organizations.organization_id | Lab facility |
| test_name | VARCHAR(255) | NOT NULL | Test name |
| test_category | VARCHAR(100) | NOT NULL | hematology, chemistry, microbiology, etc. |
| test_code | VARCHAR(50) | NULLABLE | LOINC code |
| order_date | TIMESTAMP | NOT NULL | When ordered |
| sample_collected_at | TIMESTAMP | NULLABLE | Sample collection time |
| result_date | TIMESTAMP | NULLABLE, INDEXED | Result date |
| status | ENUM | NOT NULL | ordered, sample_collected, in_progress, completed, cancelled |
| results | JSON | NULLABLE | Structured test results |
| reference_ranges | JSON | NULLABLE | Normal ranges |
| abnormal_flags | JSON | DEFAULT '[]' | Abnormal results array |
| interpretation | TEXT | NULLABLE | Clinical interpretation |
| performing_technician | VARCHAR(200) | NULLABLE | Technician name |
| verified_by_pathologist | UUID | FOREIGN KEY → users.user_id, NULLABLE | Pathologist |
| report_pdf_url | TEXT | NULLABLE | PDF report URL |
| notes | TEXT | NULLABLE | Additional notes |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on lab_test_id
- INDEX on patient_id
- INDEX on ordered_by_doctor_id
- INDEX on lab_organization_id
- INDEX on status
- INDEX on result_date
- COMPOSITE INDEX on (patient_id, result_date)

---

### imaging_studies
*Radiology and imaging records*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| imaging_study_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| ordered_by_doctor_id | UUID | FOREIGN KEY → doctor_profiles.doctor_profile_id | Ordering doctor |
| imaging_center_id | UUID | FOREIGN KEY → organizations.organization_id | Imaging facility |
| study_type | ENUM | NOT NULL | x_ray, ct_scan, mri, ultrasound, pet_scan, mammogram |
| body_part | VARCHAR(100) | NOT NULL | Body part examined |
| study_description | TEXT | NOT NULL | Study description |
| order_date | TIMESTAMP | NOT NULL | When ordered |
| study_date | TIMESTAMP | NULLABLE, INDEXED | When performed |
| status | ENUM | NOT NULL | ordered, scheduled, in_progress, completed, cancelled |
| images_urls | JSON | DEFAULT '[]' | DICOM image links |
| radiologist_report | TEXT | NULLABLE | Radiologist report |
| findings | TEXT | NULLABLE | Key findings |
| impression | TEXT | NULLABLE | Clinical impression |
| reported_by_radiologist | UUID | FOREIGN KEY → users.user_id, NULLABLE | Radiologist |
| report_pdf_url | TEXT | NULLABLE | PDF report URL |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on imaging_study_id
- INDEX on patient_id
- INDEX on ordered_by_doctor_id
- INDEX on imaging_center_id
- INDEX on study_type
- INDEX on status
- INDEX on study_date
- COMPOSITE INDEX on (patient_id, study_date)

---

### allergies
*Patient allergies and adverse reactions*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| allergy_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| allergen | VARCHAR(255) | NOT NULL | Allergen name |
| allergen_type | ENUM | NOT NULL | medication, food, environmental, other |
| reaction | TEXT | NOT NULL | Reaction description |
| severity | ENUM | NOT NULL | mild, moderate, severe, life_threatening |
| diagnosed_date | DATE | NULLABLE | When diagnosed |
| diagnosed_by | UUID | FOREIGN KEY → doctor_profiles.doctor_profile_id, NULLABLE | Diagnosing doctor |
| status | ENUM | DEFAULT 'active' | active, inactive, resolved |
| notes | TEXT | NULLABLE | Additional notes |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on allergy_id
- INDEX on patient_id
- INDEX on allergen_type
- INDEX on severity
- INDEX on status

---

### immunizations
*Vaccination records*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| immunization_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| vaccine_name | VARCHAR(255) | NOT NULL | Vaccine name |
| vaccine_code | VARCHAR(50) | NULLABLE | CVX code |
| dose_number | INTEGER | NULLABLE | Dose number in series |
| total_doses_in_series | INTEGER | NULLABLE | Total doses required |
| administered_date | DATE | INDEXED, NOT NULL | Administration date |
| administered_by | UUID | FOREIGN KEY → users.user_id, NULLABLE | Administering provider |
| organization_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Facility |
| lot_number | VARCHAR(100) | NULLABLE | Vaccine lot number |
| expiration_date | DATE | NULLABLE | Vaccine expiration |
| site | VARCHAR(100) | NULLABLE | Injection site |
| route | VARCHAR(100) | NULLABLE | Administration route |
| next_dose_due_date | DATE | NULLABLE | Next dose due |
| notes | TEXT | NULLABLE | Additional notes |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |

**Indexes:**
- PRIMARY KEY on immunization_id
- INDEX on patient_id
- INDEX on vaccine_name
- INDEX on administered_date
- INDEX on next_dose_due_date

---

## 11. AI & ANALYTICS

### symptom_assessments
*AI-powered symptom checker records*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| assessment_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| symptoms_reported | JSON | NOT NULL | Array of symptoms |
| symptom_duration | VARCHAR(100) | NULLABLE | Duration description |
| symptom_severity | ENUM | NOT NULL | mild, moderate, severe |
| additional_context | TEXT | NULLABLE | Additional information |
| ai_analysis | JSON | NOT NULL | AI-generated insights |
| suggested_conditions | JSON | NOT NULL | Array with probability scores |
| urgency_level | ENUM | NOT NULL | emergency, urgent, routine, self_care |
| recommended_action | TEXT | NOT NULL | AI recommendation |
| led_to_consultation | BOOLEAN | DEFAULT FALSE | Resulted in consultation |
| consultation_id | UUID | FOREIGN KEY → consultations.consultation_id, NULLABLE | Related consultation |
| feedback_rating | INTEGER | NULLABLE | User rating 1-5 |
| feedback_comment | TEXT | NULLABLE | User feedback |
| created_at | TIMESTAMP | DEFAULT NOW() | Assessment time |

**Indexes:**
- PRIMARY KEY on assessment_id
- INDEX on patient_id
- INDEX on urgency_level
- INDEX on led_to_consultation
- INDEX on created_at

---

### health_insights
*Personalized health insights and recommendations*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| insight_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| insight_type | ENUM | NOT NULL | risk_alert, preventive_care, lifestyle_recommendation, medication_reminder, screening_due |
| insight_category | VARCHAR(100) | NOT NULL | cardiovascular, diabetes, mental_health, etc. |
| title | VARCHAR(255) | NOT NULL | Insight title |
| description | TEXT | NOT NULL | Detailed description |
| supporting_data | JSON | NULLABLE | Data points that triggered insight |
| priority | ENUM | DEFAULT 'medium' | low, medium, high, critical |
| action_items | JSON | DEFAULT '[]' | Recommended actions |
| is_dismissed | BOOLEAN | DEFAULT FALSE | User dismissed |
| dismissed_at | TIMESTAMP | NULLABLE | Dismissal time |
| is_acted_upon | BOOLEAN | DEFAULT FALSE | User acted |
| acted_upon_at | TIMESTAMP | NULLABLE | Action time |
| valid_until | TIMESTAMP | NULLABLE | Insight expiration |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |

**Indexes:**
- PRIMARY KEY on insight_id
- INDEX on patient_id
- INDEX on insight_type
- INDEX on priority
- INDEX on is_dismissed
- INDEX on valid_until

---

### analytics_events
*Platform usage analytics and tracking*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| event_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED, NULLABLE | User (null for anonymous) |
| session_id | VARCHAR(100) | INDEXED, NOT NULL | Session identifier |
| event_name | VARCHAR(255) | INDEXED, NOT NULL | Event name |
| event_category | VARCHAR(100) | NOT NULL | Event category |
| event_properties | JSON | DEFAULT '{}' | Additional metadata |
| device_type | ENUM | NOT NULL | mobile, tablet, desktop, other |
| operating_system | VARCHAR(100) | NULLABLE | OS name |
| browser | VARCHAR(100) | NULLABLE | Browser name |
| ip_address | VARCHAR(45) | NOT NULL | IP address |
| country | VARCHAR(100) | NULLABLE | Country |
| city | VARCHAR(100) | NULLABLE | City |
| referrer_url | TEXT | NULLABLE | Referrer URL |
| page_url | TEXT | NULLABLE | Current page URL |
| timestamp | TIMESTAMP | INDEXED, DEFAULT NOW() | Event time |

**Indexes:**
- PRIMARY KEY on event_id
- INDEX on user_id
- INDEX on session_id
- INDEX on event_name
- INDEX on event_category
- INDEX on timestamp
- INDEX on country
- COMPOSITE INDEX on (user_id, timestamp)

---

## 12. GAMIFICATION & ENGAGEMENT

### health_goals
*User-set health goals*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| goal_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User reference |
| goal_type | ENUM | NOT NULL | weight_loss, exercise, medication_adherence, quit_smoking, blood_pressure, blood_sugar, mental_health |
| goal_title | VARCHAR(255) | NOT NULL | Goal title |
| goal_description | TEXT | NOT NULL | Description |
| target_value | DECIMAL(10,2) | NULLABLE | Target numeric value |
| target_unit | VARCHAR(50) | NULLABLE | Unit of measurement |
| current_value | DECIMAL(10,2) | NULLABLE | Current value |
| start_date | DATE | NOT NULL | Start date |
| target_date | DATE | NOT NULL | Target completion date |
| status | ENUM | DEFAULT 'active' | active, completed, abandoned, on_hold |
| progress_percentage | DECIMAL(5,2) | DEFAULT 0.00 | Progress (computed) |
| milestones | JSON | DEFAULT '[]' | Milestone array |
| reward_points_earned | INTEGER | DEFAULT 0 | Points earned |
| is_public | BOOLEAN | DEFAULT FALSE | Share with community |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on goal_id
- INDEX on user_id
- INDEX on goal_type
- INDEX on status
- INDEX on target_date

---

### health_challenges
*Community health challenges*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| challenge_id | UUID | PRIMARY KEY | Unique identifier |
| challenge_name | VARCHAR(255) | NOT NULL | Challenge name |
| challenge_description | TEXT | NOT NULL | Description |
| challenge_type | ENUM | NOT NULL | step_count, weight_loss, meditation, hydration, sleep, medication_adherence |
| created_by | UUID | FOREIGN KEY → users.user_id, NULLABLE | Creator (system or user) |
| start_date | DATE | NOT NULL | Start date |
| end_date | DATE | NOT NULL | End date |
| is_public | BOOLEAN | DEFAULT TRUE | Public visibility |
| participant_count | INTEGER | DEFAULT 0 | Participant counter |
| target_metric | VARCHAR(100) | NOT NULL | Metric being tracked |
| target_value | DECIMAL(10,2) | NOT NULL | Target value |
| reward_points | INTEGER | DEFAULT 0 | Points for completion |
| badge_earned | VARCHAR(255) | NULLABLE | Badge name |
| sponsors | JSON | DEFAULT '[]' | Sponsor array |
| prize_description | TEXT | NULLABLE | Prize description |
| rules | TEXT | NOT NULL | Challenge rules |
| status | ENUM | DEFAULT 'upcoming' | upcoming, active, completed, cancelled |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on challenge_id
- INDEX on challenge_type
- INDEX on status
- INDEX on start_date
- INDEX on end_date
- INDEX on is_public

---

### challenge_participants
*Users participating in health challenges*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| participation_id | UUID | PRIMARY KEY | Unique identifier |
| challenge_id | UUID | FOREIGN KEY → health_challenges.challenge_id, INDEXED | Challenge reference |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User reference |
| joined_at | TIMESTAMP | DEFAULT NOW() | Join time |
| progress_value | DECIMAL(10,2) | DEFAULT 0.00 | Current progress |
| progress_percentage | DECIMAL(5,2) | DEFAULT 0.00 | Progress (computed) |
| rank | INTEGER | NULLABLE | Current rank |
| completed | BOOLEAN | DEFAULT FALSE | Completion status |
| completed_at | TIMESTAMP | NULLABLE | Completion time |
| reward_claimed | BOOLEAN | DEFAULT FALSE | Reward claim status |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on participation_id
- INDEX on challenge_id
- INDEX on user_id
- INDEX on completed
- INDEX on rank
- COMPOSITE INDEX on (challenge_id, user_id)

---

### achievements
*Earned achievements and badges*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| achievement_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User reference |
| achievement_type | VARCHAR(100) | NOT NULL | Achievement identifier |
| achievement_category | ENUM | NOT NULL | consultation, medication, vitals, community, goals |
| badge_icon_url | TEXT | NOT NULL | Badge icon URL |
| badge_name | VARCHAR(255) | NOT NULL | Badge name |
| badge_description | TEXT | NOT NULL | Description |
| points_earned | INTEGER | DEFAULT 0 | Points awarded |
| earned_at | TIMESTAMP | DEFAULT NOW() | Earned time |
| is_displayed | BOOLEAN | DEFAULT TRUE | Display on profile |

**Indexes:**
- PRIMARY KEY on achievement_id
- INDEX on user_id
- INDEX on achievement_category
- INDEX on earned_at

---

### health_credits
*User health credit balance and transactions*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| credit_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User reference |
| transaction_type | ENUM | NOT NULL | earned, spent, donated, received, refunded, expired |
| amount | DECIMAL(10,2) | NOT NULL | Credit amount |
| balance_after | DECIMAL(10,2) | NOT NULL | Balance after transaction |
| source | ENUM | NOT NULL | challenge_reward, goal_completion, referral, insurance_incentive, donation, purchase |
| related_entity_id | UUID | NULLABLE | Related record ID |
| related_entity_type | VARCHAR(50) | NULLABLE | Related record type |
| description | TEXT | NOT NULL | Transaction description |
| expires_at | TIMESTAMP | NULLABLE | Credit expiration |
| created_at | TIMESTAMP | DEFAULT NOW() | Transaction time |

**Indexes:**
- PRIMARY KEY on credit_id
- INDEX on user_id
- INDEX on transaction_type
- INDEX on source
- INDEX on created_at
- INDEX on expires_at

---

## 13. REVIEWS & RATINGS

### provider_reviews
*Patient reviews of healthcare providers*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| review_id | UUID | PRIMARY KEY | Unique identifier |
| provider_id | UUID | FOREIGN KEY → users.user_id, INDEXED | Provider being reviewed |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Reviewer |
| consultation_id | UUID | FOREIGN KEY → consultations.consultation_id, INDEXED | Related consultation |
| rating | INTEGER | NOT NULL | Overall rating 1-5 |
| professionalism_rating | INTEGER | NULLABLE | Professionalism 1-5 |
| communication_rating | INTEGER | NULLABLE | Communication 1-5 |
| wait_time_rating | INTEGER | NULLABLE | Wait time 1-5 |
| would_recommend | BOOLEAN | DEFAULT TRUE | Recommendation status |
| review_text | TEXT | NULLABLE | Review content |
| is_anonymous | BOOLEAN | DEFAULT FALSE | Anonymous review |
| is_verified_visit | BOOLEAN | DEFAULT TRUE | Verified consultation |
| provider_response | TEXT | NULLABLE | Provider response |
| provider_responded_at | TIMESTAMP | NULLABLE | Response time |
| is_published | BOOLEAN | DEFAULT TRUE | Published status |
| is_flagged | BOOLEAN | DEFAULT FALSE | Flagged for review |
| flag_reason | TEXT | NULLABLE | Flag reason |
| created_at | TIMESTAMP | DEFAULT NOW() | Review time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on review_id
- INDEX on provider_id
- INDEX on patient_id
- INDEX on consultation_id
- INDEX on rating
- INDEX on is_published
- INDEX on created_at
- COMPOSITE INDEX on (provider_id, is_published)

---

### platform_feedback
*General platform feedback and feature requests*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| feedback_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | User submitting feedback |
| feedback_type | ENUM | NOT NULL | bug_report, feature_request, complaint, compliment, general |
| category | VARCHAR(100) | NOT NULL | Feedback category |
| subject | VARCHAR(255) | NOT NULL | Feedback subject |
| description | TEXT | NOT NULL | Detailed description |
| screenshot_urls | JSON | DEFAULT '[]' | Screenshot attachments |
| priority | ENUM | DEFAULT 'medium' | low, medium, high, critical |
| status | ENUM | DEFAULT 'submitted' | submitted, under_review, in_progress, resolved, closed |
| assigned_to | UUID | FOREIGN KEY → users.user_id, NULLABLE | Assigned admin |
| resolution_notes | TEXT | NULLABLE | Resolution details |
| resolved_at | TIMESTAMP | NULLABLE | Resolution time |
| created_at | TIMESTAMP | DEFAULT NOW() | Submission time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on feedback_id
- INDEX on user_id
- INDEX on feedback_type
- INDEX on status
- INDEX on priority
- INDEX on assigned_to
- INDEX on created_at

---

## 14. REFERRALS & CARE COORDINATION

### referrals
*Provider referrals to specialists*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| referral_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| referring_provider_id | UUID | FOREIGN KEY → doctor_profiles.doctor_profile_id, INDEXED | Referring doctor |
| referred_to_provider_id | UUID | FOREIGN KEY → doctor_profiles.doctor_profile_id, NULLABLE, INDEXED | Target specialist |
| referred_to_specialty | VARCHAR(200) | NOT NULL | Specialty needed |
| referral_reason | TEXT | NOT NULL | Reason for referral |
| clinical_summary | TEXT | NOT NULL | Clinical summary |
| urgency | ENUM | DEFAULT 'routine' | routine, urgent, emergency |
| status | ENUM | DEFAULT 'pending' | pending, accepted, declined, completed, expired |
| referral_date | TIMESTAMP | DEFAULT NOW() | Referral time |
| appointment_scheduled | BOOLEAN | DEFAULT FALSE | Appointment status |
| appointment_id | UUID | FOREIGN KEY → appointments.appointment_id, NULLABLE | Scheduled appointment |
| consultation_completed | BOOLEAN | DEFAULT FALSE | Consultation status |
| feedback_to_referring_provider | TEXT | NULLABLE | Specialist feedback |
| valid_until | TIMESTAMP | NOT NULL | Referral expiration |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on referral_id
- INDEX on patient_id
- INDEX on referring_provider_id
- INDEX on referred_to_provider_id
- INDEX on status
- INDEX on urgency
- INDEX on valid_until

---

### care_teams
*Coordinated care teams for complex patients*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| care_team_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| team_name | VARCHAR(255) | NOT NULL | Team name |
| lead_provider_id | UUID | FOREIGN KEY → users.user_id | Team lead |
| condition_focus | VARCHAR(200) | NULLABLE | Primary condition focus |
| care_plan | TEXT | NOT NULL | Care plan details |
| team_goals | JSON | DEFAULT '[]' | Team goals array |
| status | ENUM | DEFAULT 'active' | active, inactive, completed |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on care_team_id
- INDEX on patient_id
- INDEX on lead_provider_id
- INDEX on status

---

### care_team_members
*Members of a care team*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| member_id | UUID | PRIMARY KEY | Unique identifier |
| care_team_id | UUID | FOREIGN KEY → care_teams.care_team_id, INDEXED | Team reference |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | Team member |
| role_in_team | ENUM | NOT NULL | primary_doctor, specialist, nurse, pharmacist, social_worker, counselor, care_coordinator |
| joined_at | TIMESTAMP | DEFAULT NOW() | Join time |
| left_at | TIMESTAMP | NULLABLE | Leave time |
| can_edit_care_plan | BOOLEAN | DEFAULT FALSE | Edit permission |
| notification_preference | ENUM | DEFAULT 'all' | all, important, none |

**Indexes:**
- PRIMARY KEY on member_id
- INDEX on care_team_id
- INDEX on user_id
- COMPOSITE INDEX on (care_team_id, user_id)

---

## 15. INSURANCE & BILLING

### insurance_providers
*Master list of insurance companies*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| insurance_provider_id | UUID | PRIMARY KEY | Unique identifier |
| provider_name | VARCHAR(255) | NOT NULL | Insurance company name |
| provider_code | VARCHAR(50) | UNIQUE, NOT NULL | Unique provider code |
| country | VARCHAR(100) | NOT NULL | Operating country |
| contact_phone | VARCHAR(20) | NULLABLE | Contact phone |
| contact_email | VARCHAR(255) | NULLABLE | Contact email |
| website_url | TEXT | NULLABLE | Website URL |
| logo_url | TEXT | NULLABLE | Logo URL |
| is_active | BOOLEAN | DEFAULT TRUE | Active status |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on insurance_provider_id
- UNIQUE INDEX on provider_code
- INDEX on country
- INDEX on is_active

---

### patient_insurance
*Patient insurance information*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| patient_insurance_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| insurance_provider_id | UUID | FOREIGN KEY → insurance_providers.insurance_provider_id | Insurance company |
| policy_holder_name | VARCHAR(255) | NOT NULL | Policy holder name |
| policy_holder_relationship | ENUM | NOT NULL | self, spouse, parent, child, other |
| policy_number | VARCHAR(100) | NOT NULL | Policy number |
| group_number | VARCHAR(100) | NULLABLE | Group number |
| policy_start_date | DATE | NOT NULL | Coverage start |
| policy_end_date | DATE | NULLABLE | Coverage end |
| is_primary | BOOLEAN | DEFAULT TRUE | Primary insurance |
| copay_amount | DECIMAL(10,2) | NULLABLE | Copay amount |
| deductible_amount | DECIMAL(10,2) | NULLABLE | Annual deductible |
| deductible_met_amount | DECIMAL(10,2) | DEFAULT 0.00 | Deductible met |
| out_of_pocket_max | DECIMAL(10,2) | NULLABLE | OOP maximum |
| out_of_pocket_spent | DECIMAL(10,2) | DEFAULT 0.00 | OOP spent |
| coverage_details | JSON | DEFAULT '{}' | Coverage details |
| insurance_card_front_url | TEXT | NULLABLE | Card front image |
| insurance_card_back_url | TEXT | NULLABLE | Card back image |
| is_verified | BOOLEAN | DEFAULT FALSE | Verification status |
| verified_at | TIMESTAMP | NULLABLE | Verification time |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on patient_insurance_id
- INDEX on patient_id
- INDEX on insurance_provider_id
- INDEX on is_primary
- INDEX on is_verified

---

### insurance_claims
*Insurance claims submitted*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| claim_id | UUID | PRIMARY KEY | Unique identifier |
| claim_number | VARCHAR(50) | UNIQUE, NOT NULL | Unique claim number |
| patient_insurance_id | UUID | FOREIGN KEY → patient_insurance.patient_insurance_id, INDEXED | Insurance reference |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| provider_id | UUID | FOREIGN KEY → users.user_id, INDEXED | Provider reference |
| organization_id | UUID | FOREIGN KEY → organizations.organization_id, NULLABLE | Organization |
| consultation_id | UUID | FOREIGN KEY → consultations.consultation_id, NULLABLE | Related consultation |
| service_date | DATE | INDEXED, NOT NULL | Service date |
| diagnosis_codes | JSON | NOT NULL | ICD-10 codes array |
| procedure_codes | JSON | NOT NULL | CPT codes array |
| billed_amount | DECIMAL(10,2) | NOT NULL | Amount billed |
| allowed_amount | DECIMAL(10,2) | NULLABLE | Allowed amount |
| insurance_paid_amount | DECIMAL(10,2) | NULLABLE | Insurance payment |
| patient_responsibility | DECIMAL(10,2) | NULLABLE | Patient owes |
| claim_status | ENUM | DEFAULT 'submitted' | submitted, pending, approved, partially_approved, denied, appealed |
| submission_date | TIMESTAMP | DEFAULT NOW() | Submission time |
| processed_date | TIMESTAMP | NULLABLE | Processing time |
| denial_reason | TEXT | NULLABLE | Denial reason |
| appeal_date | TIMESTAMP | NULLABLE | Appeal date |
| appeal_outcome | TEXT | NULLABLE | Appeal result |
| payment_id | UUID | FOREIGN KEY → payments.payment_id, NULLABLE | Payment reference |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on claim_id
- UNIQUE INDEX on claim_number
- INDEX on patient_insurance_id
- INDEX on patient_id
- INDEX on provider_id
- INDEX on claim_status
- INDEX on service_date
- INDEX on submission_date

---

## 16. CONTENT MODERATION & SAFETY

### reported_content
*User reports of inappropriate content*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| report_id | UUID | PRIMARY KEY | Unique identifier |
| reported_by | UUID | FOREIGN KEY → users.user_id, INDEXED | Reporter |
| content_type | ENUM | NOT NULL | post, comment, message, profile, review |
| content_id | UUID | INDEXED, NOT NULL | Content ID |
| content_author_id | UUID | FOREIGN KEY → users.user_id, INDEXED | Content author |
| report_reason | ENUM | NOT NULL | spam, harassment, misinformation, inappropriate, hate_speech, violence, other |
| report_details | TEXT | NULLABLE | Additional details |
| status | ENUM | DEFAULT 'pending' | pending, under_review, resolved, dismissed |
| reviewed_by | UUID | FOREIGN KEY → users.user_id, NULLABLE | Reviewing admin |
| review_notes | TEXT | NULLABLE | Review notes |
| action_taken | ENUM | NULLABLE | none, content_removed, user_warned, user_suspended, user_banned |
| reviewed_at | TIMESTAMP | NULLABLE | Review time |
| created_at | TIMESTAMP | DEFAULT NOW() | Report time |

**Indexes:**
- PRIMARY KEY on report_id
- INDEX on reported_by
- INDEX on content_type
- INDEX on content_id
- INDEX on content_author_id
- INDEX on status
- INDEX on created_at

---

### user_suspensions
*User account suspensions and bans*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| suspension_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED | Suspended user |
| suspended_by | UUID | FOREIGN KEY → users.user_id | Admin who suspended |
| suspension_type | ENUM | NOT NULL | warning, temporary_suspension, permanent_ban |
| reason | TEXT | NOT NULL | Suspension reason |
| start_date | TIMESTAMP | DEFAULT NOW() | Start time |
| end_date | TIMESTAMP | NULLABLE | End time (null for permanent) |
| is_active | BOOLEAN | DEFAULT TRUE | Active status |
| related_report_id | UUID | FOREIGN KEY → reported_content.report_id, NULLABLE | Related report |
| appeal_submitted | BOOLEAN | DEFAULT FALSE | Appeal status |
| appeal_text | TEXT | NULLABLE | Appeal text |
| appeal_reviewed | BOOLEAN | DEFAULT FALSE | Appeal review status |
| appeal_outcome | TEXT | NULLABLE | Appeal result |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on suspension_id
- INDEX on user_id
- INDEX on suspended_by
- INDEX on suspension_type
- INDEX on is_active
- INDEX on start_date
- INDEX on end_date

---

## 17. AUDIT & COMPLIANCE

### audit_logs
*System-wide audit trail for compliance*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| audit_id | UUID | PRIMARY KEY | Unique identifier |
| user_id | UUID | FOREIGN KEY → users.user_id, INDEXED, NULLABLE | User performing action |
| action_type | VARCHAR(100) | INDEXED, NOT NULL | login, data_access, data_modification, deletion, etc. |
| entity_type | VARCHAR(100) | NOT NULL | Table/entity name |
| entity_id | UUID | NOT NULL | Record ID |
| action_details | JSON | NOT NULL | Details of what changed |
| ip_address | VARCHAR(45) | NOT NULL | User IP address |
| user_agent | TEXT | NULLABLE | Browser/device info |
| timestamp | TIMESTAMP | INDEXED, DEFAULT NOW() | Action time |
| success | BOOLEAN | DEFAULT TRUE | Action success status |
| failure_reason | TEXT | NULLABLE | Failure reason if applicable |

**Indexes:**
- PRIMARY KEY on audit_id
- INDEX on user_id
- INDEX on action_type
- INDEX on entity_type
- INDEX on entity_id
- INDEX on timestamp
- INDEX on ip_address
- COMPOSITE INDEX on (user_id, timestamp)
- COMPOSITE INDEX on (entity_type, entity_id)

---

### consent_records
*Patient consents and authorizations (HIPAA compliance)*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| consent_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient reference |
| consent_type | ENUM | NOT NULL | treatment, telehealth, data_sharing, research, marketing, recording |
| consent_text | TEXT | NOT NULL | Full consent text |
| consent_version | VARCHAR(50) | NOT NULL | Consent version number |
| granted | BOOLEAN | NOT NULL | Consent granted status |
| granted_at | TIMESTAMP | NULLABLE | When granted |
| revoked_at | TIMESTAMP | NULLABLE | When revoked |
| expires_at | TIMESTAMP | NULLABLE | Expiration time |
| related_entity_id | UUID | NULLABLE | consultation_id, study_id, etc. |
| related_entity_type | VARCHAR(50) | NULLABLE | Entity type |
| ip_address | VARCHAR(45) | NOT NULL | IP when consented |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on consent_id
- INDEX on patient_id
- INDEX on consent_type
- INDEX on granted
- INDEX on expires_at
- COMPOSITE INDEX on (patient_id, consent_type)

---

### data_access_logs
*HIPAA-required logs of who accessed patient data*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| access_log_id | UUID | PRIMARY KEY | Unique identifier |
| patient_id | UUID | FOREIGN KEY → patient_profiles.patient_profile_id, INDEXED | Patient whose data was accessed |
| accessed_by | UUID | FOREIGN KEY → users.user_id, INDEXED | User accessing data |
| access_type | ENUM | NOT NULL | view, edit, download, print, share |
| data_type | VARCHAR(100) | NOT NULL | medical_record, lab_result, prescription, etc. |
| record_id | UUID | NOT NULL | Specific record accessed |
| access_reason | TEXT | NULLABLE | Reason for access |
| access_timestamp | TIMESTAMP | INDEXED, DEFAULT NOW() | Access time |
| ip_address | VARCHAR(45) | NOT NULL | IP address |
| session_id | VARCHAR(100) | NOT NULL | Session identifier |

**Indexes:**
- PRIMARY KEY on access_log_id
- INDEX on patient_id
- INDEX on accessed_by
- INDEX on access_type
- INDEX on access_timestamp
- INDEX on data_type
- COMPOSITE INDEX on (patient_id, access_timestamp)
- COMPOSITE INDEX on (accessed_by, access_timestamp)

---

## 18. SYSTEM CONFIGURATION

### system_settings
*Global platform configuration settings*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| setting_id | UUID | PRIMARY KEY | Unique identifier |
| setting_key | VARCHAR(200) | UNIQUE, NOT NULL | Setting key |
| setting_value | TEXT | NOT NULL | Setting value |
| setting_type | ENUM | NOT NULL | string, number, boolean, json |
| setting_category | VARCHAR(100) | NOT NULL | Category grouping |
| description | TEXT | NOT NULL | Setting description |
| is_public | BOOLEAN | DEFAULT FALSE | Exposed to frontend |
| updated_by | UUID | FOREIGN KEY → users.user_id | Last updater |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on setting_id
- UNIQUE INDEX on setting_key
- INDEX on setting_category
- INDEX on is_public

---

### feature_flags
*Feature toggles for gradual rollout and A/B testing*

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| flag_id | UUID | PRIMARY KEY | Unique identifier |
| flag_name | VARCHAR(200) | UNIQUE, NOT NULL | Feature flag name |
| description | TEXT | NOT NULL | Feature description |
| is_enabled | BOOLEAN | DEFAULT FALSE | Global enable status |
| enabled_for_users | JSON | DEFAULT '[]' | Specific user_ids array |
| enabled_for_organizations | JSON | DEFAULT '[]' | Specific organization_ids array |
| enabled_percentage | INTEGER | DEFAULT 0 | Percentage rollout (0-100) |
| created_at | TIMESTAMP | DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | DEFAULT NOW() | Last update time |

**Indexes:**
- PRIMARY KEY on flag_id
- UNIQUE INDEX on flag_name
- INDEX on is_enabled

---

## DATABASE RELATIONSHIPS SUMMARY

### Primary Relationship Flows

**1. User Registration & Role Assignment:**
```
users → user_profiles (1:1)
users → user_roles (1:many)
user_roles → patient_profiles/doctor_profiles/etc. (1:1 per role)
```

**2. Organization Structure:**
```
organizations → organization_members (1:many)
organizations → organization_departments (1:many)
organizations ↔ organizations (self-referencing for parent/child)
```

**3. Healthcare Journey:**
```
patient_profiles → appointments (1:many)
appointments → consultations (1:1)
consultations → prescriptions (1:many)
prescriptions → prescription_items (1:many)
prescriptions → orders (1:1 or 1:many)
orders → order_items (1:many)
orders → deliveries (1:1)
```

**4. Communication Flow:**
```
users → conversations (many:many through conversation_participants)
conversations → messages (1:many)
users → notifications (1:many)
```

**5. Social Features:**
```
users → posts (1:many)
posts → comments (1:many)
posts/comments → reactions (1:many)
users → communities (many:many through community_members)
users → follows (many:many self-referencing)
```

**6. Health Records:**
```
patient_profiles → medical_records (1:many)
patient_profiles → vital_signs_logs (1:many)
patient_profiles → lab_tests (1:many)
patient_profiles → imaging_studies (1:many)
patient_profiles → allergies (1:many)
patient_profiles → immunizations (1:many)
```

**7. Payment Flow:**
```
users → payments (1:many as payer)
users → user_subscriptions (1:many)
payments → invoices (1:1)
users → payment_methods (1:many)
```

---

## INDEXING STRATEGY

### High-Priority Indexes (Query Performance Critical):

1. **Foreign Key Indexes:** All foreign keys should be indexed
2. **Temporal Queries:** All timestamp fields used in date ranges
3. **Status Fields:** Enum fields frequently filtered (status, account_status, etc.)
4. **User Lookups:** user_id in all user-related tables
5. **Search Fields:** Full-text indexes on content, medical notes, messages
6. **Geographic Queries:** Spatial indexes on coordinates

### Composite Indexes for Common Query Patterns:

```sql
(user_id, created_at) -- User activity timelines
(patient_id, scheduled_start_time) -- Patient appointment history
(provider_id, scheduled_start_time) -- Provider schedules
(conversation_id, sent_at) -- Message chronology
(post_id, created_at) -- Comment ordering
(patient_id, recorded_at) -- Vitals tracking
(organization_id, user_id) -- Organization membership lookups
```

---

## DATA INTEGRITY CONSTRAINTS

### Unique Constraints:
- emails (users)
- phone_numbers (users)
- license_numbers (all provider profiles)
- prescription_numbers
- order_numbers
- invoice_numbers
- claim_numbers
- transaction_references (payments)

### Check Constraints:
- Ratings: 1-5 range
- Percentages: 0-100 range
- Prices/amounts: >= 0
- Dates: end_date >= start_date

### Cascade Rules:
- **Soft Delete:** Most user-generated content (posts, comments, messages)
- **Cascade Delete:** Strictly dependent records (prescription_items on prescription deletion)
- **Restrict Delete:** Referenced records with dependencies (users with active roles)
- **Set NULL:** Optional relationships (referred_to_provider_id)



## SECURITY & PRIVACY CONSIDERATIONS

### Encryption Requirements:
- **At Rest:** password_hash, payment_gateway_token, SSN/tax_id if stored
- **In Transit:** All API communications via TLS/SSL
- **Field-Level:** PHI (Protected Health Information) fields

### Access Control:
- Role-based access control (RBAC) via user_roles
- Row-level security for patient data
- Audit logging for all PHI access
- Consent verification before data sharing

### Data Retention:
- Medical records: Indefinite (legal requirement)
- Audit logs: Minimum 7 years (HIPAA)
- Messages: User-controlled deletion
- Analytics events: Aggregated after 90 days

---

## SCALABILITY CONSIDERATIONS

### Partitioning Strategy:
- **Time-based partitioning:**
  - messages (by sent_at)
  - analytics_events (by timestamp)
  - audit_logs (by timestamp)
  
- **Hash partitioning:**
  - users (by user_id)
  - patient_profiles (by patient_profile_id)

### Archiving Strategy:
- Completed consultations older than 2 years → cold storage
- Resolved reported_content older than 1 year → archive
- Analytics events aggregated and raw data archived after 90 days

### Read Replicas:
- Analytics queries → dedicated read replica
- Reporting dashboards → separate replica
- Public-facing searches → search-optimized replica



## MVP PHASE BREAKDOWN

### Phase 1 (Essential - Months 1-6):
- users, user_profiles, user_roles
- patient_profiles, doctor_profiles
- appointments, consultations
- payments, payment_methods
- prescriptions, prescription_items
- messages, conversations, notifications
- audit_logs, consent_records

### Phase 2 (Enhancement - Months 7-12):
- counselor_profiles, nurse_profiles, pharmacist_profiles
- organizations, organization_members
- medical_records, vital_signs_logs
- communities, posts, comments
- subscription_tiers, user_subscriptions
- medication_inventory

### Phase 3 (Expansion - Months 13-18):
- orders, order_items, deliveries
- lab_tests, imaging_studies
- referrals, care_teams
- health_goals, health_challenges
- provider_reviews
- insurance_providers, patient_insurance

### Phase 4 (Innovation - Months 19-24):
- symptom_assessments, health_insights
- achievements, health_credits
- insurance_claims
- reported_content, user_suspensions
- analytics_events
- feature_flags, system_settings



## BACKUP & DISASTER RECOVERY

### Backup Strategy:
- Continuous: Transaction logs for point-in-time recovery
- Daily: Full database backups
- Hourly: Incremental backups of critical tables (users, consultations, payments)
- Weekly: Backup verification and restore testing

### Recovery Time Objectives (RTO):
- Critical services: < 1 hour
- Non-critical services: < 4 hours
- Full platform restoration: < 24 hours

### Recovery Point Objectives (RPO):
- Transactional data: < 5 minutes
- Analytics data: < 1 hour
- User-generated content: < 15 minutes


## NOTES FOR DEVELOPMENT TEAM

### Database Engine Recommendations:
- Primary: PostgreSQL 14+ (JSON support, scalability, HIPAA compliance)
- Alternative: MySQL 8+ (if team has more expertise)
- Caching:Redis for sessions, frequently accessed data
- Search: Elasticsearch for full-text search on posts, medical records

### Important Considerations:
1. Implement database-level encryption for PHI
2. Set up automated backup testing monthly
3. Create database migration scripts for version control
4. Document all schema changes in migration logs
5. Establish naming conventions for consistency
6. Use UUID v4 for all primary keys (better for distributed systems)
7. Implement soft deletes with is_deleted flags for audit trail
8. Add created_by and updated_by fields where user attribution is needed

### Performance Monitoring:
- Set up slow query logging (> 1 second)
- Monitor table sizes and growth rates
- Track index usage statistics
- Alert on connection pool exhaustion
- Monitor replication lag on read replicas

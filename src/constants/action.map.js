// constants/action.map.js

const actionMap = {
    // User profile
    "/api/v1/get-user:GET": "viewed user profile",

    // Auth
    "/api/v1/auth/register:POST": "registered a new account",
    "/api/v1/auth/login:POST": "logged in",
    "/api/v1/auth/verify-identity:POST": "verified identity via OTP",
    "/api/v1/auth/verify-identity/resend:POST": "requested resend OTP identity verification",
    "/api/v1/auth/logout:POST": "logged out",
    "/api/v1/auth/change-password:POST": "changed password",
    "/api/v1/auth/forgot-password:POST": "requested password reset",
    "/api/v1/auth/reset-password:POST": "reset password",

    // User account status
    "/api/v1/user/account/:id/suspend:PUT": "suspended a user account",
    "/api/v1/user/account/deactivate/request:PUT": "requested account deactivation",
    "/api/v1/user/account/deactivate:PUT": "deactivated account",
    "/api/v1/user/account/reactivate:PUT": "reactivated account",

    // User roles
    "/api/v1/roles/create:POST": "assigned a new role",
    "/api/v1/roles/:id/update:PUT": "updated a role",
    "/api/v1/roles/get/user:GET": "viewed user roles",
    "/api/v1/roles/:id/approve:PUT": "approved a user role",
    "/api/v1/roles/:id/suspend:PUT": "suspended a user role",

    // ===== SMS / Phone Verification =====
    "/api/v1/sms/add-phone:PUT": "added a phone number",
    "/api/v1/sms/update-phone:PUT": "updated a phone number",
    "/api/v1/sms/verify-phone:POST": "requested phone verification",
    "/api/v1/sms/confirm-phone:POST": "confirmed phone verification",

    // ===== User Profiles =====
    "/api/v1/profiles/all/get:GET": "viewed all user profiles",
    "/api/v1/profiles/:user_id/get:GET": "viewed a user profile by ID",
    "/api/v1/profiles/create:PUT": "created a user profile",
    "/api/v1/profiles/update:PUT": "updated a user profile",

    // ===== Counselor Profiles =====
    "/api/v1/profiles/counselor/create:POST": "created a counselor profile",
    "/api/v1/profiles/counselor/all:GET": "viewed all counselor profiles",
    "/api/v1/profiles/counselor/:user_id:GET": "viewed a counselor profile",
    "/api/v1/profiles/counselor/:user_id/update:PUT": "updated a counselor profile",
    "/api/v1/profiles/counselor/:user_id/verify:PUT": "verified a counselor profile",

    // ===== Doctor Profiles =====
    "/api/v1/profiles/doctor/create:POST": "created a doctor profile",
    "/api/v1/profiles/doctor/all:GET": "viewed all doctor profiles",
    "/api/v1/profiles/doctor/:user_id:GET": "viewed a doctor profile",
    "/api/v1/profiles/doctor/:user_id/update:PUT": "updated a doctor profile",
    "/api/v1/profiles/doctor/:user_id/verify:PUT": "verified a doctor profile",

    // ===== Nurse Profiles =====
    "/api/v1/profiles/nurse/create:POST": "created a nurse profile",
    "/api/v1/profiles/nurse/all:GET": "viewed all nurse profiles",
    "/api/v1/profiles/nurse/:user_id:GET": "viewed a nurse profile",
    "/api/v1/profiles/nurse/:user_id:PUT": "updated a nurse profile",
    "/api/v1/profiles/nurse/:user_id/verify:PUT": "verified a nurse profile",

    // ===== Patient Profiles =====
    "/api/v1/profiles/patient/create:POST": "created a patient profile",
    "/api/v1/profiles/patient/:user_id:GET": "viewed a patient profile",
    "/api/v1/profiles/patient/:user_id:PUT": "updated a patient profile",

    // ===== Pharmacist Profiles =====
    "/api/v1/profiles/pharmacist/create:POST": "created a pharmacist profile",
    "/api/v1/profiles/pharmacist/all:GET": "viewed all pharmacist profiles",
    "/api/v1/profiles/pharmacist/:user_id:GET": "viewed a pharmacist profile",
    "/api/v1/profiles/pharmacist/:user_id/update:PUT": "updated a pharmacist profile",
    "/api/v1/profiles/pharmacist/:user_id/verify:PUT": "verified a pharmacist profile",

    // ===== Social Worker Profiles =====
    "/api/v1/profiles/social-worker/create:POST": "created a social worker profile",
    "/api/v1/profiles/social-worker/all:GET": "viewed all social worker profiles",
    "/api/v1/profiles/social-worker/:user_id:GET": "viewed a social worker profile",
    "/api/v1/profiles/social-worker/:user_id/update:PUT": "updated a social worker profile",
    "/api/v1/profiles/social-worker/:user_id/verify:PUT": "verified a social worker profile",

    // ===== Consents =====
    "/api/v1/consents/create:POST": "created a consent record",
    "/api/v1/consents/user/:user_id:GET": "viewed patient consents",
    "/api/v1/consents/:id/revoke:PUT": "revoked a consent",
    "/api/v1/consents/:id/update:PUT": "updated a consent",

    // ===== Insurance Claims =====
    "/api/v1/insurance/claims/create:POST": "created an insurance claim",
    "/api/v1/insurance/patients/:patient_id/claims:GET": "viewed patient insurance claims",
    "/api/v1/insurance/claims/:id/status:PATCH": "updated insurance claim status",
    "/api/v1/insurance/claims/:id:GET": "viewed an insurance claim",
    
    // ===== Insurance Providers =====
    "/api/v1/insurance/provider/create:POST": "created an insurance provider",
    "/api/v1/insurance/providers/all:GET": "viewed all insurance providers",
    "/api/v1/insurance/provider/:id:GET": "viewed an insurance provider",
    "/api/v1/insurance/provider/:id/update:PUT": "updated an insurance provider",
    "/api/v1/insurance/provider/:id/delete:DELETE": "deleted an insurance provider",

    // ===== Patient Insurance =====
    "/api/v1/insurance/patient/create:POST": "created patient insurance",
    "/api/v1/insurance/:id/update:PUT": "updated patient insurance",
    "/api/v1/insurance/patient/:patient_id:GET": "viewed patient insurance",
    "/api/v1/insurance/:id/delete/:patient_id:DELETE": "deleted patient insurance",

    // ===== User Deliveries =====
    "/api/v1/orders/deliveries/user:GET": "viewed user deliveries",
    "/api/v1/orders/deliveries/user/:id/update:PUT": "updated a user delivery",

    // ===== Organization Deliveries =====
    "/api/v1/orders/deliveries/organization/:organization_id:GET": "viewed organization deliveries",
    "/api/v1/orders/deliveries/:id/update/:organization_id:PUT": "updated an organization delivery",

    // ===== Orders =====
    "/api/v1/orders/checkout:POST": "checked out an order",
    "/api/v1/orders/user:GET": "viewed user orders",
    "/api/v1/orders/organization/:organization_id:GET": "viewed organization orders",
    "/api/v1/orders/:id/update/:organization_id:PUT": "updated an order",

    // ===== Order Items =====
    "/api/v1/orders/items/user:GET": "viewed user order items",
    "/api/v1/orders/items/organization/:organization_id:GET": "viewed organization order items",
    "/api/v1/orders/items/:id/organization/:organization_id:PUT": "updated an order item",

    // ===== Organizations =====
    "/api/v1/organization/create:POST": "created an organization",
    "/api/v1/organizations/all:GET": "viewed all organizations",
    "/api/v1/organizations/user:GET": "viewed user organizations",
    "/api/v1/organizations/:id:GET": "viewed an organization",
    "/api/v1/organizations/:id/update:PUT": "updated an organization",
    "/api/v1/organizations/:id/verify:PUT": "verified an organization",
    "/api/v1/organizations/:id:DELETE": "deleted an organization",

    // ===== Organization Delivery Fees =====
    "/api/v1/organizations/:organization_id/delivery-fee:GET": "viewed organization delivery fee",
    "/api/v1/organizations/:organization_id/delivery-fee/create:POST": "created organization delivery fee",
    "/api/v1/organizations/:organization_id/delivery-fee/update:PUT": "updated organization delivery fee",
    "/api/v1/organizations/:organization_id/delivery-fee/deactivate:POST": "deactivated organization delivery fee",

    // ===== Organization Departments =====
    "/api/v1/departments/create:POST": "created a department",
    "/api/v1/departments/org/:organization_id:GET": "viewed organization departments",
    "/api/v1/departments/:organization_id/:id:GET": "viewed a department",
    "/api/v1/departments/:organization_id/:id/update:PUT": "updated a department",
    "/api/v1/departments/:organization_id/:id/delete:DELETE": "deleted a department",

    // ===== Organization Members =====
    "/api/v1/organizations/:organization_id/members/create:POST": "added a member to organization",
    "/api/v1/organizations/:organization_id/members/all:GET": "viewed all organization members",
    "/api/v1/organizations/:organization_id/members/:user_id:GET": "viewed an organization member",
    "/api/v1/organizations/:organization_id/members/:user_id/update:PUT": "updated an organization member",
    "/api/v1/organizations/:organization_id/members/:user_id/delete:DELETE": "deleted an organization member",
    "/api/v1/organizations/:organization_id/members/:user_id/permissions/add:PUT": "added permissions to an organization member",
    "/api/v1/organizations/:organization_id/members/:user_id/permissions/remove:PUT": "removed permissions from an organization member",

    // ===== Organization Permissions (Admin) =====
    "/api/v1/admin/permissions/all/org:GET": "viewed all organization permissions",
    "/api/v1/admin/permissions/create/org:POST": "created an organization permission",
    "/api/v1/admin/permissions/delete/org/:id:DELETE": "deleted an organization permission",
    "/api/v1/admin/permissions/update/org/:id:PUT": "updated an organization permission",

     // ===== Appointments =====
    "/api/v1/appointments/create:POST": "created an appointment",
    "/api/v1/appointments/all:GET": "viewed all appointments",
    "/api/v1/appointments/:id:GET": "viewed an appointment",
    "/api/v1/appointments/:id/update:PUT": "updated an appointment",
    "/api/v1/appointments/:id/delete:DELETE": "deleted an appointment",

    // ===== Platform Fee =====
    "/api/v1/platform/platform-fee:GET": "viewed platform fee",
    "/api/v1/platform/admin/platform-fee/update:POST": "updated platform fee",

    // ===== Delivery Fee =====
    "/api/v1/platform/delivery-fee:GET": "viewed delivery fee",
    "/api/v1/platform/admin/delivery-fee/update:POST": "updated delivery fee",

    // ===== Tax Config =====
    "/api/v1/platform/tax-config:GET": "viewed tax configuration",
    "/api/v1/platform/admin/tax-config/update:POST": "updated tax configuration",

    // ===== Discounts =====
    "/api/v1/platform/discount/:code:GET": "viewed discount by code",
    "/api/v1/platform/admin/discount/upsert:POST": "created or updated a discount",
    "/api/v1/platform/admin/discount/:code/deactivate:POST": "deactivated a discount",

    // ===== Medications =====
    "/api/v1/medications/create:POST": "created a medication",
    "/api/v1/medications/all:GET": "viewed all medications",
    "/api/v1/medications/:id:GET": "viewed a medication",
    "/api/v1/medications/:organization_id/:id/update:PUT": "updated a medication",
    "/api/v1/medications/:organization_id/:id/delete:DELETE": "deleted a medication",

    // ===== Medication Inventory =====
    "/api/v1/medications/:organization_id/inventory/create:POST": "created a medication inventory item",
    "/api/v1/medications/:organization_id/inventory:GET": "viewed organization medication inventory",
    "/api/v1/medications/:organization_id/inventory/:id:GET": "viewed a medication inventory item",
    "/api/v1/medications/:organization_id/inventory/:id/update:PUT": "updated a medication inventory item",
    "/api/v1/medications/:organization_id/inventory/:id/delete:DELETE": "deleted a medication inventory item",

    // ===== Patient Prescriptions =====
    "/api/v1/patients/:patient_id/prescriptions/create:POST": "created a prescription",
    "/api/v1/patients/:patient_id/prescriptions:GET": "viewed patient prescriptions",
    "/api/v1/patients/:patient_id/prescriptions/:id:GET": "viewed a prescription",
    "/api/v1/patients/:patient_id/prescriptions/:id/update:PUT": "updated a prescription",
    "/api/v1/patients/:patient_id/prescriptions/:id/delete:DELETE": "deleted a prescription",
    "/api/v1/patients/:patient_id/prescriptions/:id/verify:PUT": "verified a prescription",

    // ===== Prescription Items =====
    "/api/v1/prescriptions/:prescription_id/items/create:POST": "created a prescription item",
    "/api/v1/prescriptions/:prescription_id/items:GET": "viewed prescription items",
    "/api/v1/prescriptions/items/:id:GET": "viewed a prescription item",
    "/api/v1/prescriptions/:prescription_id/items/:id/update:PUT": "updated a prescription item",
    "/api/v1/prescriptions/:prescription_id/items/:id/delete:DELETE": "deleted a prescription item",
    "/api/v1/prescriptions/:prescription_id/items/:id/dispense:PUT": "dispensed a prescription item",

    // ===== Suggestions =====
    "/api/v1/suggestions/all/get:GET": "viewed all suggestions",
    "/api/v1/suggestions/:id/get:GET": "viewed a suggestion",
    "/api/v1/suggestions/create:POST": "created a suggestion",
    "/api/v1/suggestions/:id/status/update:PUT": "updated a suggestion status",

    // ===== Answers =====
    "/api/v1/answers/all/get:GET": "viewed all published answers",
    "/api/v1/answers/:id/get:GET": "viewed a published answer",
    "/api/v1/answers/question/create:POST": "submitted a new question",
    "/api/v1/answers/:id/provide:PUT": "provided or published an answer",

    // ContactUs (User)
    "/api/v1/contactus/create:POST": "created a new support request",
    "/api/v1/contactus/all/get:GET": "retrieved all support requests created by the user",
    "/api/v1/contactus/:id/get:GET": "retrieved a specific support request created by the user",

    // ContactUs (Admin / Support Staff)
    "/api/v1/contactus/:id/assign:PUT": "assigned a support staff to handle a support request",
    "/api/v1/contactus/assigned/all/get:GET": "retrieved all support requests assigned to the admin/support staff",
    "/api/v1/contactus/assigned/:id/get:GET": "retrieved a specific support request assigned to the admin/support staff",
    "/api/v1/contactus/:id/progress/update:PUT": "updated progress or response on a support request",
    "/api/v1/contactus/:id/resolve:PUT": "resolved a support request",

    // ===== Feature Flags =====
    "/api/v1/config/flags/create:POST": "created a feature flag",
    "/api/v1/config/flags/:id/update:PUT": "updated a feature flag",
    "/api/v1/config/flags:GET": "viewed feature flags",

    // ===== System Settings =====
    "/api/v1/config/settings/create:POST": "created a system setting",
    "/api/v1/config/settings/:id/update:PUT": "updated a system setting",
    "/api/v1/config/settings:GET": "viewed system settings",

    // ===== Admin Profiles =====
    "/api/v1/profiles/admin/:user_id:GET": "viewed an admin profile",
    "/api/v1/profiles/admin/all:GET": "viewed all admin profiles",
    "/api/v1/profiles/admin/create:PUT": "created an admin profile",
    "/api/v1/profiles/admin/:user_id/update:PUT": "updated an admin profile",
    "/api/v1/profiles/admin/:user_id/verify:PUT": "verified an admin profile",
    "/api/v1/profiles/admin/:user_id/permissions/add:PUT": "added permissions to an admin profile",
    "/api/v1/profiles/admin/:user_id/permissions/remove:PUT": "removed permissions from an admin profile",

    // Admin Permissions (App)
    "/api/v1/admin/permissions/all/app:GET": "viewed all app permissions",
    "/api/v1/admin/permissions/create/app:POST": "created a new app permission",
    "/api/v1/admin/permissions/delete/:id/app:DELETE": "deleted an app permission",
    "/api/v1/admin/permissions/update/:id/app:PUT": "updated an app permission",

    // ===== Bulk Emails =====
    "/api/v1/admins/emails/send-bulk:POST": "sent bulk email to administrators",
    "/api/v1/admins/emails/send-users:POST": "sent bulk email to users",

    // ===== Data Access Logs =====
    "/api/v1/data-access-logs/all:GET": "viewed all data access logs",
    "/api/v1/data-access-logs/user/:user_id:GET": "viewed data access logs for a user",
    "/api/v1/audit/my-data-access-logs:GET": "viewed own data access logs",
    
};

export default actionMap;

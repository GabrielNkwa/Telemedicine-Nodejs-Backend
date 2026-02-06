// schemas/organization.schema.js
export const createOrganizationSchema = {
    body: {
        type: "object",
        required: [
        "organization_name",
        "organization_type",
        "registration_number",
        "email",
        "phone_number",
        "location_address",
        "location_city",
        "location_state",
        "location_country",
        "postal_code",
        "subscription_tier_id",
        "subscription_status",
        "created_by"
        ],
        properties: {
        organization_name: { type: "string", maxLength: 255 },
        organization_type: { 
            type: "string", 
            enum: [
            "hospital","clinic","pharmacy","health_system","insurance_company",
            "lab","imaging_center","home_health","mental_health_facility"
            ] 
        },
        registration_number: { type: "string", maxLength: 100 },
        email: { type: "string", format: "email" },
        phone_number: { type: "string", maxLength: 20 },
        location_address: { type: "string" },
        location_city: { type: "string", maxLength: 100 },
        location_state: { type: "string", maxLength: 100 },
        location_country: { type: "string", maxLength: 100 },
        postal_code: { type: "string", maxLength: 20 },
        subscription_tier_id: { type: "string" },
        subscription_status: { type: "string", enum: ["active","trial","suspended","cancelled"] },
        created_by: { type: "string" }
        }
    }
};

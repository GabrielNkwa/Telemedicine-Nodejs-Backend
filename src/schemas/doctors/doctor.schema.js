// src/schemas/doctors/doctor.schema.js
const registerDoctorSchema = {
    type: "object",
    required: [
        "email",
        "password",
        "specialization",
        "license_number",
        "license_issuing_authority",
        "license_expiry_date",
        "years_of_experience",
        "consultation_fee",
    ],
    properties: {
        email: { type: "string", format: "email" },
        password: { type: "string", minLength: 8 },
        specialization: { type: "string" },
        license_number: { type: "string" },
        license_issuing_authority: { type: "string" },
        license_expiry_date: { type: "string", format: "date" }, // Assuming YYYY-MM-DD format
        years_of_experience: { type: "number", minimum: 0 },
        consultation_fee: { type: "number", minimum: 0 },
        // Add other doctor profile fields as needed
    },
};

export { registerDoctorSchema };

// doctorProfile.schemas.js

// ===================== Base Doctor Profile Schema =====================
export const DoctorProfileSchema = {
    type: "object",
    properties: {
      _id: { type: "string" },
      user_id: { type: "string" },
      specialization: { type: "string" },
      subspecialties: { type: "array", items: { type: "string" } },
      license_number: { type: "string" },
      license_issuing_authority: { type: "string" },
      license_expiry_date: { type: "string", format: "date" },
      years_of_experience: { type: "integer", minimum: 0 },
      medical_school: { type: "string" },
      residency_program: { type: "string" },
      board_certifications: { type: "array", items: { type: "string" } },
      hospital_affiliations: { type: "array", items: { type: "string" } },
      consultation_fee: { type: "number", minimum: 0 },
      consultation_duration_minutes: { type: "integer", minimum: 0 },
      languages_spoken: { type: "array", items: { type: "string" } },
      accepts_insurance: { type: "boolean" },
      insurance_networks: { type: "array", items: { type: "string" } },
      bio_professional: { type: "string" },
      availability_schedule: { type: "string" },
      is_accepting_patients: { type: "boolean" },
      credentials_verified: { type: "boolean" },
      verified_by: { type: "string" },
      verified_at: { type: "string", format: "date-time" },
      created_at: { type: "string", format: "date-time" },
      updated_at: { type: "string", format: "date-time" }
    }
};

// ===================== Create Doctor Profile =====================
export const createDoctorProfileSchema = {
    description: "Create a new doctor profile",
    tags: ["Doctor Profile"],
    body: {
      type: "object",
      additionalProperties: false,
      required: ["specialization", "license_number", "license_issuing_authority", "license_expiry_date", "years_of_experience", "consultation_fee"],
      properties: {
        specialization: { type: "string" },
        subspecialties: { type: "array", items: { type: "string" } },
        license_number: { type: "string" },
        license_issuing_authority: { type: "string" },
        license_expiry_date: { type: "string", format: "date" },
        years_of_experience: { type: "integer", minimum: 0 },
        medical_school: { type: "string" },
        residency_program: { type: "string" },
        board_certifications: { type: "array", items: { type: "string" } },
        hospital_affiliations: { type: "array", items: { type: "string" } },
        consultation_fee: { type: "number", minimum: 0 },
        consultation_duration_minutes: { type: "integer", minimum: 0 },
        languages_spoken: { type: "array", items: { type: "string" } },
        accepts_insurance: { type: "boolean" },
        insurance_networks: { type: "array", items: { type: "string" } },
        bio_professional: { type: "string" }
      }
    },
    response: {
      201: DoctorProfileSchema,
      400: { type: "object", properties: { error: { type: "string" } } },
      500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get All Doctors =====================
export const getDoctorsProfileSchema = {
    description: "Retrieve all verified doctor profiles with pagination",
    tags: ["Doctor Profile"],
    querystring: {
      type: "object",
      properties: {
        page: { type: "integer", minimum: 1, default: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 10 }
      }
    },
    response: {
      200: {
        type: "object",
        properties: {
          data: {
            type: "array",
            items: DoctorProfileSchema
          },
          pagination: {
            type: "object",
            properties: {
              page: { type: "integer" },
              limit: { type: "integer" },
              total: { type: "integer" },
              totalPages: { type: "integer" },
              nextPage: { type: ["integer", "null"] },
              prevPage: { type: ["integer", "null"] }
            }
          }
        }
      },
      404: { type: "object", properties: { error: { type: "string" } } },
      500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Get Doctor Profile by User =====================
export const getDoctorProfileSchema = {
    description: "Retrieve a single doctor profile by user_id",
    tags: ["Doctor Profile"],
    params: {
      type: "object",
      required: ["user_id"],
      properties: {
        user_id: { type: "string" }
      }
    },
    response: {
      200: DoctorProfileSchema,
      404: { type: "object", properties: { error: { type: "string" } } },
      500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Update Doctor Profile =====================
export const updateDoctorProfileSchema = {
    description: "Update doctor profile (safe fields only)",
    tags: ["Doctor Profile"],
    params: {
      type: "object",
      required: ["user_id"],
      properties: {
        user_id: { type: "string" }
      }
    },
    body: {
      type: "object",
      additionalProperties: false,
      properties: {
        specialization: { type: "string" },
        subspecialties: { type: "array", items: { type: "string" } },
        years_of_experience: { type: "integer", minimum: 0 },
        medical_school: { type: "string" },
        residency_program: { type: "string" },
        board_certifications: { type: "array", items: { type: "string" } },
        hospital_affiliations: { type: "array", items: { type: "string" } },
        consultation_fee: { type: "number", minimum: 0 },
        consultation_duration_minutes: { type: "integer", minimum: 0 },
        languages_spoken: { type: "array", items: { type: "string" } },
        accepts_insurance: { type: "boolean" },
        insurance_networks: { type: "array", items: { type: "string" } },
        bio_professional: { type: "string" },
        availability_schedule: { type: "string" },
        is_accepting_patients: { type: "boolean" }
      }
    },
    response: {
      200: DoctorProfileSchema,
      403: { type: "object", properties: { error: { type: "string" } } },
      404: { type: "object", properties: { error: { type: "string" } } },
      500: { type: "object", properties: { error: { type: "string" } } }
    }
};

// ===================== Verify Doctor Profile =====================
export const verifyDoctorProfileSchema = {
    description: "Verify doctor credentials (admin only)",
    tags: ["Doctor Profile"],
    params: {
      type: "object",
      required: ["user_id"],
      properties: {
        user_id: { type: "string" }
      }
    },
    response: {
      200: DoctorProfileSchema,
      403: { type: "object", properties: { error: { type: "string" } } },
      404: { type: "object", properties: { error: { type: "string" } } },
      500: { type: "object", properties: { error: { type: "string" } } }
    }
};

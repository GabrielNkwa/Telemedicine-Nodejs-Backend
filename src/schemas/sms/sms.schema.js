// sms.schemas.js

// ===================== Base Schema =====================
export const SmsResponseSchema = {
  type: "object",
  properties: {
    message: { type: "string" },
    error: { type: "string" },
    sid: { type: "string" }
  }
};

// ===================== Add Phone Number =====================
export const addPhoneNumberSchema = {
  description: "Add a phone number to the user account",
  tags: ["SMS Verification"],
  body: {
    type: "object",
    additionalProperties: false,
    required: ["phone_number"],
    properties: {
      phone_number: { type: "string", minLength: 10 }
    }
  },
  response: {
    201: {
      type: "object",
      properties: {
        message: { type: "string" },
        sid: { type: "string" }
      }
    },
    400: { type: "object", properties: { error: { type: "string" } } },
    409: { type: "object", properties: { error: { type: "string" } } },
    404: { type: "object", properties: { error: { type: "string" } } },
    500: { type: "object", properties: { error: { type: "string" } } }
  }
};

// ===================== Update Phone Number =====================
export const updatePhoneNumberSchema = {
  description: "Update the user's phone number",
  tags: ["SMS Verification"],
  body: {
    type: "object",
    additionalProperties: false,
    required: ["phone_number"],
    properties: {
      phone_number: { type: "string", minLength: 10 }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        message: { type: "string" },
        sid: { type: "string" }
      }
    },
    400: { type: "object", properties: { error: { type: "string" } } },
    409: { type: "object", properties: { error: { type: "string" } } },
    404: { type: "object", properties: { error: { type: "string" } } },
    500: { type: "object", properties: { error: { type: "string" } } }
  }
};

// ===================== Verify Phone Number (Send OTP) =====================
export const verifyPhoneNumberSchema = {
  description: "Send an OTP to the user's phone number",
  tags: ["SMS Verification"],
  body: {
    type: "object",
    additionalProperties: false,
    required: ["phone_number"],
    properties: {
      phone_number: { type: "string", minLength: 10 }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        message: { type: "string" },
        sid: { type: "string" }
      }
    },
    400: { type: "object", properties: { error: { type: "string" } } },
    404: { type: "object", properties: { error: { type: "string" } } },
    500: { type: "object", properties: { error: { type: "string" } } }
  }
};

// ===================== Confirm Phone Verification (Check OTP) =====================
export const confirmPhoneVerificationSchema = {
  description: "Confirm OTP code and verify the user's phone number",
  tags: ["SMS Verification"],
  body: {
    type: "object",
    additionalProperties: false,
    required: ["code"],
    properties: {
      code: { type: "string", minLength: 4 }
    }
  },
  response: {
    200: {
      type: "object",
      properties: {
        message: { type: "string" }
      }
    },
    400: { type: "object", properties: { error: { type: "string" } } },
    404: { type: "object", properties: { error: { type: "string" } } },
    500: { type: "object", properties: { error: { type: "string" } } }
  }
};

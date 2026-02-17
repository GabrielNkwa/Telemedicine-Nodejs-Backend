import ConsentRecord from "../../models/auditAndCompliance/consentRecords.model.js";

// Create a new consent record
export async function createConsentRecord(request, reply) {
  try {
    if (!request.user) {
      return reply.code(401).send({ message: "Unauthorized" });
    }

    const { consent_type, consent_text, consent_version, granted, expires_at, related_entity_id, related_entity_type } = request.body;

    const consent = new ConsentRecord({
      patient_id: request.user._id,
      consent_type,
      consent_text,
      consent_version,
      granted,
      granted_at: granted ? new Date() : null,
      expires_at: expires_at || null,
      related_entity_id: related_entity_id || null,
      related_entity_type: related_entity_type || null,
      ip_address: request.ip
    });

    await consent.save();
    return reply.code(201).send(consent);
  } catch (error) {
    return reply.code(500).send({ message: "Server error", error: error.message });
  }
}

// Get all consents for a patient
export async function getPatientConsents(request, reply) {
  try {
    const { patientId } = request.params;
    const userId = request.user._id;

    if (patientId !== userId) {
        return reply.code(403).send({ message: "Forbidden" });
    }

    const consents = await ConsentRecord.find({ patient_id: patientId }).lean();
    return consents;
  } catch (error) {
    return reply.code(500).send({ message: "Server error", error: error.message });
  }
}

// Revoke a consent
export async function revokeConsent(request, reply) {
  try {
    const { consentId } = request.params;
    const consent = await ConsentRecord.findOne({ consent_id: consentId });

    if (!consent) {
      return reply.code(404).send({ message: "Consent not found" });
    }

    if (consent.patient_id.toString() !== request.user._id.toString()) {
        return reply.code(403).send({ message: "Forbidden" });
    }

    consent.granted = false;
    consent.revoked_at = new Date();
    await consent.save();

    return reply.code(200).send(consent);
  } catch (error) {
    return reply.code(500).send({ message: "Server error", error: error.message });
  }
}

// Update consent (e.g., new version or text)
export async function updateConsent(request, reply) {
    try {
        const { consentId } = request.params;

        // Only allow specific fields to be updated
        const allowedFields = ["consent_text", "consent_version", "granted", "expires_at"];
        const updates = {};

        for (const field of allowedFields) {
            if (request.body[field] !== undefined) {
                updates[field] = request.body[field];
            }
        }

        // Always update the timestamp
        updates.updated_at = new Date();

        const consent = await ConsentRecord.findOneAndUpdate(
            { consent_id: consentId },
                updates,
            { new: true }
        );

        if (!consent) {
            return reply.code(404).send({ message: "Consent not found" });
        }

        // Ensure user can only update their own consent
        if (consent.patient_id.toString() !== request.user._id.toString()) {
            return reply.code(403).send({ message: "Forbidden" });
        }

        return reply.code(200).send(consent);
    } catch (error) {
        return reply.code(500).send({ message: "Server error", error: error.message });
    }
}


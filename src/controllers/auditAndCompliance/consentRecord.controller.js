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
    const consents = await ConsentRecord.find({ patient_id: patientId }).lean();
    return reply.code(200).send(consents);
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
    const updates = request.body;

    const consent = await ConsentRecord.findOneAndUpdate(
      { consent_id: consentId },
      { ...updates, updated_at: new Date() },
      { new: true }
    );

    if (!consent) {
      return reply.code(404).send({ message: "Consent not found" });
    }

    return reply.code(200).send(consent);
  } catch (error) {
    return reply.code(500).send({ message: "Server error", error: error.message });
  }
}

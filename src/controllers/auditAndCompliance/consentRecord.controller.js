import ConsentRecord from "../../models/auditAndCompliance/consentRecords.model.js";

// Create a new consent record
export async function createConsentRecord(request, reply) {
  try {
    if (!request.user) {
      return reply.code(401).send({ message: "Unauthorized" });
    }

    const { consent_type, consent_text, consent_version, granted, expires_at, related_entity_id, related_entity_type } = request.body;

    const consent = new ConsentRecord({
      user_id: request.user._id,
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
    const { userId } = request.params;
    const user_id = request.user._id;

    if (String(userId) !== String(user_id)) {
        return reply.code(403).send({ message: "Forbidden" });
    }

    const consents = await ConsentRecord.find({ user_id: userId }).lean();
    return reply.code(200).send(consents);
  } catch (error) {
    return reply.code(500).send({ message: "Server error", error: error.message });
  }
}

// Revoke a consent
export async function revokeConsent(request, reply) {
  try {
    if (!request.user) {
      return reply.code(401).send({ message: "Unauthorized" });
    }

    const { consentId } = request.params;
    const consent = await ConsentRecord.findOne({ consent_id: consentId });

    if (!consent) {
      return reply.code(404).send({ message: "Consent not found" });
    }

    if (consent.user_id.toString() !== request.user._id.toString()) {
      return reply.code(403).send({ message: "Forbidden" });
    }

    const oldGranted = consent.granted;

    consent.granted = false;
    consent.revoked_at = new Date();

    // Save history entry
    consent.history.push({
      updated_by: request.user._id,
      updated_at: new Date(),
      changes: {
        granted: { old: oldGranted, new: false },
        revoked_at: { old: null, new: consent.revoked_at }
      }
    });

    await consent.save();

    return reply.code(200).send(consent);
  } catch (error) {
    return reply.code(500).send({ message: "Server error", error: error.message });
  }
}


// Update consent (e.g., new version or text)
export async function updateConsent(request, reply) {
  try {
    if (!request.user) {
      return reply.code(401).send({ message: "Unauthorized" });
    }

    const { consentId } = request.params;
    const existing = await ConsentRecord.findOne({ consent_id: consentId });

    if (!existing) {
      return reply.code(404).send({ message: "Consent not found" });
    }

    if (existing.user_id.toString() !== request.user._id.toString()) {
      return reply.code(403).send({ message: "Forbidden" });
    }

    const allowedFields = ["consent_text", "consent_version", "granted", "expires_at"];
    const updates = {};
    const changes = {};

    for (const field of allowedFields) {
      if (request.body[field] !== undefined) {
        updates[field] = request.body[field];
        changes[field] = {
          old: existing[field],
          new: request.body[field]
        };
      }
    }

    updates.updated_at = new Date();

    // Apply updates
    Object.assign(existing, updates);

    // Push history entry
    existing.history.push({
      updated_by: request.user._id,
      updated_at: new Date(),
      changes
    });

    await existing.save();

    return reply.code(200).send(existing);
  } catch (error) {
    return reply.code(500).send({ message: "Server error", error: error.message });
  }
}



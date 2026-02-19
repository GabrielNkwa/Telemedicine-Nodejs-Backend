import Prescription from "../../models/presAndMeds/prescriptions.model.js";
import UserRole from "../../models/users/userRole.model.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";

// Create prescription
export async function createPrescription(request, reply) {
  try {
    const user_role = await UserRole.findOne({ user_id: request.user._id })

    // Role check
    if (user_role.role_type !== "doctor") {
      return reply.code(403).send({ error: "Only doctors can make prescriptions" });
    }

    const prescription = new Prescription({
      ...request.body,
      prescriber_id: request.user._id, // track ownership
      organization_id: request.user.organization_id || null
    });
    await prescription.save();
    return reply.code(201).send(prescription);
  } catch (err) {
    request.log.error(err, "Failed to create prescription");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Get all prescriptions for a patient
export async function getPrescriptions(request, reply) {
  try {
    return await Prescription.find({ patient_id: request.params.patient_id });
  } catch (err) {
    request.log.error(err, "Failed to fetch prescriptions");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Get prescription by ID
export async function getPrescriptionById(request, reply) {
  try {
    return await Prescription.findOne({ prescription_id: request.params.id });
  } catch (err) {
    request.log.error(err, "Failed to fetch prescription");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Update prescription with ownership check
export async function updatePrescription(request, reply) {
  try {
    const prescription = await Prescription.findOne({ prescription_id: request.params.id });
    if (!prescription) return reply.code(404).send({ error: "Prescription not found" });

    if (prescription.prescriber_id.toString() !== request.user._id.toString()) {
      return reply.code(403).send({ error: "You do not have permission to update this prescription" });
    }

    Object.assign(prescription, request.body);
    await prescription.save();
    return reply.code(200).send(prescription);
  } catch (err) {
    request.log.error(err, "Failed to update prescription");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Delete prescription with ownership check
export async function deletePrescription(request, reply) {
  try {
    const prescription = await Prescription.findOne({ prescription_id: request.params.id });
    if (!prescription) return reply.code(404).send({ error: "Prescription not found" });

    if (prescription.prescriber_id.toString() !== request.user._id.toString()) {
      return reply.code(403).send({ error: "You do not have permission to delete this prescription" });
    }

    await prescription.deleteOne();
    return reply.code(204).send();
  } catch (err) {
    request.log.error(err, "Failed to delete prescription");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

export async function verifyPrescription(request, reply) {
  try {
    const prescription = await Prescription.findOne({ prescription_id: request.params.id });
    if (!prescription) {
      return reply.code(404).send({ error: "Prescription not found" });
    }

    const user_role = await UserRole.findOne({ user_id: request.user._id })

    // Role check
    if (user_role.role_type !== "pharmacist") {
      return reply.code(403).send({ error: "Only pharmacists can verify prescriptions" });
    }

    // Check if prescription has a pharmacy assigned
    if (!prescription.pharmacy_id) {
      return reply.code(400).send({ error: "Prescription has no assigned pharmacy" });
    }

    // Verify pharmacist membership in that pharmacy
    const membership = await OrganizationMember.findOne({
      user_id: request.user._id,
      organization_id: prescription.pharmacy_id,
      role_in_organization: "pharmacist",
      status: "active"
    });

    if (!membership) {
      return reply.code(403).send({ error: "You are not authorized to verify this prescription" });
    }

    // Update verification fields
    prescription.pharmacist_verified_by = request.user._id;
    prescription.pharmacist_verified_at = new Date();
    prescription.status = "dispensed"; // or "sent_to_pharmacy" depending on workflow

    await prescription.save();

    return reply.code(200).send(prescription);
  } catch (err) {
    request.log.error(err, "Failed to verify prescription");
    return reply.code(500).send({ error: "Internal server error" });
  }
}



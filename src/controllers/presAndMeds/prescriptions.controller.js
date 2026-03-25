import Prescription from "../../models/presAndMeds/prescriptions.model.js";
import UserRole from "../../models/users/userRole.model.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";
import Organization from "../../models/organizations/organization.model.js"

// Define which fields doctors are allowed to set
const doctorAllowedFields = [
  "consultation_id",
  "patient_id",
  "prescription_date",
  "prescription_number",
  "notes_for_pharmacist",
  "patient_instructions",
  "organization_id"
];

// Utility to filter request.body
function filterFields(body, allowedFields) {
  const safeData = {};
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      safeData[field] = body[field];
    }
  }
  return safeData;
}

// Create prescription
export async function createPrescription(request, reply) {
  try {
    const { organization_id } = request.body;
    const userId = request.user._id;

    const user_role = await UserRole.findOne({ user_id: userId });
    if (!user_role) {
      return reply.code(403).send({ error: "No role assigned to user" });
    }
    if (user_role.role_type !== "doctor") {
      return reply.code(403).send({ error: "Only doctors can make prescriptions" });
    }

    const org_owner = await Organization.findOne({ 
      _id: organization_id,
      created_by: userId 
    })

    const org_member = await OrganizationMember.findOne({ 
      organization_id: organization_id,
      user_id: userId,
      status: "active",
    })

    if (!org_owner) {
        if (!org_member || !org_member.permissions.includes("create_prescriptions")) {
            return reply.code(403).send({ error: "You are not authorized to create prescriptions." });
        }
    }

    const safeData = filterFields(request.body, doctorAllowedFields);

    const prescription = new Prescription({
      ...safeData,
      prescriber_id: request.user._id,
      patient_id: request.params.patient_id,
      organization_id: request.body.organization_id,
      status: "pending", // enforce initial status
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // example: 30 days expiry
    });

    await prescription.save();
    return reply.code(201).send(prescription);
  } catch (err) {
    request.log.error(err, "Failed to create prescription");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Update prescription with ownership check
export async function updatePrescription(request, reply) {
  try {
    const userId = request.user._id;
    const user_role = await UserRole.findOne({ user_id: request.user._id });
    if (!user_role) {
      return reply.code(403).send({ error: "No role assigned to user" });
    }

    if (user_role.role_type !== "doctor") {
      return reply.code(403).send({ error: "Only doctors can update prescriptions" });
    }

    const prescription = await Prescription.findOne({ 
      _id: request.params.id,
      patient_id: request.params.patient_id 
    });

    if (!prescription) return reply.code(404).send({ error: "Prescription not found" });

    const org_owner = await Organization.findOne({ 
      _id: prescription.organization_id,
      created_by: userId 
    })

    const org_member = await OrganizationMember.findOne({ 
      organization_id: prescription.organization_id,
      user_id: userId,
      status: "active",
    })

    if (!org_owner) {
        if (!org_member || !org_member.permissions.includes("update_prescriptions")) {
            return reply.code(403).send({ error: "You are not authorized to update prescriptions." });
        }
    }

    const safeUpdates = filterFields(request.body, doctorAllowedFields);
    Object.assign(prescription, safeUpdates);

    await prescription.save();
    return reply.code(200).send(prescription);
  } catch (err) {
    request.log.error(err, "Failed to update prescription");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Get all prescriptions for a patient
export async function getPrescriptions(request, reply) {
  try {
    const user_role = await UserRole.findOne({ user_id: request.user._id });
    if (!user_role) {
      return reply.code(403).send({ error: "No role assigned to user" });
    }

    // Patients can only view their own prescriptions
    if (user_role.role_type === "patient") {
      if (request.user._id.toString() !== request.params.patient_id.toString()) {
        return reply.code(403).send({ error: "You do not have permission to view these prescriptions" });
      }

      const prescriptions = await Prescription.find({ patient_id: request.params.patient_id });
      return reply.code(200).send(prescriptions);
    }

    // Doctors can view prescriptions they authored
    else if (user_role.role_type === "doctor") {
      const prescriptions = await Prescription.find({
        patient_id: request.params.patient_id,
        prescriber_id: request.user._id
      });
      return reply.code(200).send(prescriptions);
    }

    // Pharmacists can view prescriptions assigned to their pharmacy
    else if (user_role.role_type === "pharmacist") {
      const memberships = await OrganizationMember.find({
        user_id: request.user._id,
        role_in_organization: "pharmacist",
        status: "active",
        permissions: { $in: ["view_prescriptions"] } // ensure permission exists
      });


      const orgIds = memberships.map(m => m.organization_id);
      const prescriptions = await Prescription.find({
        patient_id: request.params.patient_id,
        pharmacy_id: { $in: orgIds }
      });
      return reply.code(200).send(prescriptions);
    }

    else {
      return reply.code(403).send({ error: "Unauthorized role" });
    }

  } catch (err) {
    request.log.error(err, "Failed to fetch prescriptions");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Get prescription by ID
export async function getPrescriptionById(request, reply) {
  try {
    const prescription_id = request.params.id
    const user_role = await UserRole.findOne({ user_id: request.user._id });
    if (!user_role) {
      return reply.code(403).send({ error: "No role assigned to user" });
    }

    const prescription = await Prescription.findById(prescription_id);
    if (!prescription) {
      return reply.code(404).send({ error: "Prescription not found" });
    }

    // Patients can only view their own prescription
    if (user_role.role_type === "patient") {
      if (prescription.patient_id.toString() !== request.user._id.toString()) {
        return reply.code(403).send({ error: "You do not have permission to view this prescription" });
      }
    }

    // Doctors can only view prescriptions they authored
    else if (user_role.role_type === "doctor") {
      if (prescription.prescriber_id.toString() !== request.user._id.toString()) {
        return reply.code(403).send({ error: "You do not have permission to view this prescription" });
      }
    }

    // Pharmacists can only view prescriptions assigned to their pharmacy
    else if (user_role.role_type === "pharmacist") {
      const membership = await OrganizationMember.findOne({
        user_id: request.user._id,
        organization_id: prescription.pharmacy_id,
        role_in_organization: "pharmacist",
        status: "active",
        permissions: { $in: ["view_prescriptions"] } // ensure permission exists
      });
      if (!membership) {
        return reply.code(403).send({ error: "You are not authorized to view this prescription" });
      }
    }

    else {
      return reply.code(403).send({ error: "Unauthorized role" });
    }

    return reply.code(200).send(prescription);
  } catch (err) {
    request.log.error(err, "Failed to fetch prescription");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Delete prescription with ownership check
export async function deletePrescription(request, reply) {
  try {
    const userId = request.user._id;
    const user_role = await UserRole.findOne({ user_id: request.user._id })

    if (!user_role) {
      return reply.code(403).send({ error: "No role assigned to user" });
    }

    // Role check
    if (user_role.role_type !== "doctor") {
      return reply.code(403).send({ error: "Only doctors can delete prescriptions" });
    }

    const prescription = await Prescription.findOne({ 
      _id: request.params.id,
      patient_id: request.params.patient_id 
    });

    if (!prescription) return reply.code(404).send({ error: "Prescription not found" });

    const org_owner = await Organization.findOne({ 
      _id: prescription.organization_id,
      created_by: userId 
    })

    const org_member = await OrganizationMember.findOne({ 
      organization_id: prescription.organization_id,
      user_id: userId,
      status: "active",
    })

    if (!org_owner) {
        if (!org_member || !org_member.permissions.includes("delete_prescriptions")) {
            return reply.code(403).send({ error: "You are not authorized to delete prescriptions." });
        }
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
    const prescription = await Prescription.findOne({ 
      _id: request.params.id,
      patient_id: request.params.patient_id 
    });
    if (!prescription) {
      return reply.code(404).send({ error: "Prescription not found" });
    }

    const user_role = await UserRole.findOne({ user_id: request.user._id })

    if (!user_role) {
      return reply.code(403).send({ error: "No role assigned to user" });
    }
    
    // Role check
    if (user_role.role_type !== "pharmacist") {
      return reply.code(403).send({ error: "Only pharmacists can verify prescriptions" });
    }

    // Check if prescription has a pharmacy assigned
    if (!prescription.pharmacy_id) {
      return reply.code(400).send({ error: "Prescription has no assigned pharmacy" });
    }

    // Verify pharmacist membership in that pharmacy
    const org_owner = await Organization.findOne({ 
      created_by: request.user._id,
      _id: prescription.pharmacy_id,
    })

    const org_member = await OrganizationMember.findOne({ 
      user_id: request.user._id,
      organization_id: prescription.pharmacy_id,
      status: "active",
      role_in_organization: "pharmacist"
    })

    if (!org_owner) {
      if (!org_member || !org_member.permissions.includes("verify_prescriptions")) {
        return reply.code(403).send({ error: "You are not authorized to verify prescriptions." });
      }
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



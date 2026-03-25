import mongoose from "mongoose";
import PrescriptionItem from "../../models/presAndMeds/presItem.model.js"
import Prescription from "../../models/presAndMeds/prescriptions.model.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";
import Organization from "../../models/organizations/organization.model.js"
import UserRole from "../../models/users/userRole.model.js";

// Define which fields doctors are allowed to set
const doctorAllowedFields = [
  "medication_id",
  "medication_name",
  "dosage",
  "form",
  "quantity",
  "quantity_unit",
  "frequency",
  "duration_days",
  "route",
  "instructions",
  "is_generic_allowed"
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

// Create prescription item
export async function createPrescriptionItem(request, reply) {
    try {
        const userId = request.user._id;
        const { prescription_id } = request.params;
        const user_role = await UserRole.findOne({ user_id: request.user._id });
        if (!user_role) {
            return reply.code(403).send({ error: "No role assigned to user" });
        }
        if (user_role.role_type !== "doctor") {
            return reply.code(403).send({ error: "Only doctors can make prescription items" });
        }

        const prescription = await Prescription.findById(prescription_id)

        if (!prescription) {
            return reply.code(404).send({ error: "parent prescrition not found" })
        }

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
            if (!org_member || !org_member.permissions.includes("create_prescription_items")) {
                return reply.code(403).send({ error: "You are not authorized to create prescription items." });
            }
        }

        const safeData = filterFields(request.body, doctorAllowedFields);

        const item = new PrescriptionItem({
            ...safeData,
            prescription_id: request.params.prescription_id,
            is_dispensed: false, // enforce default
            dispensed_at: null,
            dispensed_quantity: null
        });

        await item.save();
        return reply.code(201).send(item);
    } catch (err) {
        request.log.error(err, "Failed to create prescription item");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update item (ownership: prescriber of parent prescription)
export async function updatePrescriptionItem(request, reply) {
    try {
        const userId = request.user._id;
        const user_role = await UserRole.findOne({ user_id: userId });
        if (!user_role) {
            return reply.code(403).send({ error: "No role assigned to user" });
        }
        if (user_role.role_type !== "doctor") {
            return reply.code(403).send({ error: "Only doctors can update prescription items" });
        }

        const item = await PrescriptionItem.findOne({ _id: request.params.id });
        if (!item) return reply.code(404).send({ error: "Prescription item not found" });

        const prescription = await Prescription.findById(item.prescription_id);

        if (!prescription) return reply.code(404).send({ error: "Parent prescription not found" });

        if (item.prescription_id.toString() !== request.params.prescription_id) {
            return reply.code(400).send({ error: "prescription_id does not match this item" });
        }

        // find existing organization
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
          if (!org_member || !org_member.permissions.includes("update_prescription_items")) {
            return reply.code(403).send({ error: "You are not authorized to update prescription items." });
          }
        }

        const safeUpdates = filterFields(request.body, doctorAllowedFields);
        Object.assign(item, safeUpdates);

        await item.save();
        return reply.code(200).send(item);
    } catch (err) {
        request.log.error(err, "Failed to update prescription item");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get all items for a prescription
export async function getPrescriptionItems(request, reply) {
  try {
    const user_role = await UserRole.findOne({ user_id: request.user._id });
    if (!user_role) {
        return reply.code(403).send({ error: "No role assigned to user" });
    }

    const prescription = await Prescription.findById(request.params.prescription_id);
    if (!prescription) {
        return reply.code(404).send({ error: "Prescription not found" });
    }

    // Authorization checks
    if (user_role.role_type === "patient") {
        if (prescription.patient_id.toString() !== request.user._id.toString()) {
            return reply.code(403).send({ error: "You do not have permission to view these items" });
        }
    } else if (user_role.role_type === "doctor") {
        if (prescription.prescriber_id.toString() !== request.user._id.toString()) {
            return reply.code(403).send({ error: "You do not have permission to view these items" });
        }
    } else if (user_role.role_type === "pharmacist") {
        const membership = await OrganizationMember.findOne({
            user_id: request.user._id,
            organization_id: prescription.pharmacy_id,
            role_in_organization: "pharmacist",
            status: "active",
            permissions: { $in: ["view_prescription_items"] } 
        });


        if (!membership) {
            return reply.code(403).send({ error: "You are not authorized to view these items" });
        }
    } else {
        return reply.code(403).send({ error: "Unauthorized role" });
    }

    const items = await PrescriptionItem.find({ prescription_id: request.params.prescription_id });
    return reply.code(200).send(items);
  } catch (err) {
    request.log.error(err, "Failed to fetch prescription items");
    return reply.code(500).send({ error: "Internal server error" });
  }
}

// Get item by ID
export async function getPrescriptionItemById(request, reply) {
    try {
        const id = request.params.id;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return reply.code(400).send({ error: "Invalid prescription item id" });
        }

        const user_role = await UserRole.findOne({ user_id: request.user._id });
        
        if (!user_role) {
            return reply.code(403).send({ error: "No role assigned to user" });
        }

        const item = await PrescriptionItem.findById(id);
        if (!item) {
            return reply.code(404).send({ error: "Prescription item not found" });
        }

        const prescription = await Prescription.findById(item.prescription_id);
        if (!prescription) {
            return reply.code(404).send({ error: "Parent prescription not found" });
        }

        // Authorization checks
        if (user_role.role_type === "patient") {
            if (prescription.patient_id.toString() !== request.user._id.toString()) {
                return reply.code(403).send({ error: "You do not have permission to view this item" });
            }
        } else if (user_role.role_type === "doctor") {
            if (prescription.prescriber_id.toString() !== request.user._id.toString()) {
                return reply.code(403).send({ error: "You do not have permission to view this item" });
            }
        } else if (user_role.role_type === "pharmacist") {
            const membership = await OrganizationMember.findOne({
                user_id: request.user._id,
                organization_id: prescription.pharmacy_id,
                role_in_organization: "pharmacist",
                status: "active",
                permissions: { $in: ["view_prescription_items"] } 
            });


            if (!membership) {
                return reply.code(403).send({ error: "You are not authorized to view this item" });
            }
        } else {
            return reply.code(403).send({ error: "Unauthorized role" });
        }

        return reply.code(200).send(item);
    } catch (err) {
        request.log.error(err, "Failed to fetch prescription item");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Delete item (ownership: prescriber of parent prescription)
export async function deletePrescriptionItem(request, reply) {
    try {
        const userId = request.user._id;
        const user_role = await UserRole.findOne({user_id: userId})
        
        if (!user_role) {
            return reply.code(403).send({ error: "No role assigned to user" });
        }

        // Role check
        if (user_role.role_type !== "doctor") {
            return reply.code(403).send({ error: "Only doctors can delete prescription items" });
        }

        const item = await PrescriptionItem.findOne({ _id: request.params.id });
        if (!item) return reply.code(404).send({ error: "Prescription item not found" });

        if (item.prescription_id.toString() !== request.params.prescription_id) {
            return reply.code(400).send({ error: "prescription_id does not match this item" });
        }

        const prescription = await Prescription.findById(item.prescription_id);
        if (!prescription) return reply.code(404).send({ error: "Parent prescription not found" });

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
            if (!org_member || !org_member.permissions.includes("delete_prescription_items")) {
                return reply.code(403).send({ error: "You are not authorized to delete prescription items." });
            }
        }

        await item.deleteOne();
        return reply.code(204).send();
    } catch (err) {
        request.log.error(err, "Failed to delete prescription item");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Pharmacist dispensing verification
export async function dispensePrescriptionItem(request, reply) {
    try {
        const item = await PrescriptionItem.findOne({ _id: request.params.id });
        if (!item) return reply.code(404).send({ error: "Prescription item not found" });

        if (item.prescription_id.toString() !== request.params.prescription_id) {
            return reply.code(400).send({ error: "prescription_id does not match this item" });
        }

        const prescription = await Prescription.findById(item.prescription_id);
        if (!prescription) return reply.code(404).send({ error: "Parent prescription not found" });

        const user_role = await UserRole.findOne({user_id: request.user._id})
        
        if (!user_role) {
            return reply.code(403).send({ error: "No role assigned to user" });
        }
        // Role check
        if (user_role.role_type !== "pharmacist") {
        return reply.code(403).send({ error: "Only pharmacists can dispense prescription items" });
        }

        // Check pharmacist membership in pharmacy
        const membership = await OrganizationMember.findOne({
            user_id: request.user._id,
            organization_id: prescription.pharmacy_id,
            role_in_organization: "pharmacist",
            status: "active"
        });

        if (!membership) {
            return reply.code(403).send({ error: "You are not authorized to dispense this item" });
        }

        item.is_dispensed = true;
        item.dispensed_at = new Date();
        item.dispensed_quantity = request.body.dispensed_quantity ?? item.quantity;

        await item.save();
        return reply.code(200).send(item);
    } catch (err) {
        request.log.error(err, "Failed to dispense prescription item");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

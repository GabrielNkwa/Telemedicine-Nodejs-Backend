import PrescriptionItem from "../../models/presAndMeds/presItem.model.js"
import Prescription from "../../models/presAndMeds/prescriptions.model.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";
import UserRole from "../../models/users/userRole.model.js";

// Create prescription item
export async function createPrescriptionItem(request, reply) {
    try {
        const user_role = await UserRole.findOne({user_id: request.user._id})
        
        // Role check
        if (user_role.role_type !== "doctor") {
        return reply.code(403).send({ error: "Only doctors can make prescription items" });
        }

        const item = new PrescriptionItem({
        ...request.body,
        prescription_id: request.params.prescription_id
        });
        await item.save();
        return reply.code(201).send(item);
    } catch (err) {
        request.log.error(err, "Failed to create prescription item");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get all items for a prescription
export async function getPrescriptionItems(request, reply) {
    try {
        return await PrescriptionItem.find({ prescription_id: request.params.prescription_id });
    } catch (err) {
        request.log.error(err, "Failed to fetch prescription items");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get item by ID
export async function getPrescriptionItemById(request, reply) {
    try {
        return await PrescriptionItem.findOne({ prescription_item_id: request.params.id });
    } catch (err) {
        request.log.error(err, "Failed to fetch prescription item");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update item (ownership: prescriber of parent prescription)
export async function updatePrescriptionItem(request, reply) {
    try {
        const item = await PrescriptionItem.findOne({ prescription_item_id: request.params.id });
        if (!item) return reply.code(404).send({ error: "Prescription item not found" });

        const prescription = await Prescription.findById(item.prescription_id);
        if (!prescription) return reply.code(404).send({ error: "Parent prescription not found" });

        if (prescription.prescriber_id.toString() !== request.user._id.toString()) {
            return reply.code(403).send({ error: "You do not have permission to update this item" });
        }

        Object.assign(item, request.body);
        await item.save();
        return reply.code(200).send(item);
    } catch (err) {
        request.log.error(err, "Failed to update prescription item");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Delete item (ownership: prescriber of parent prescription)
export async function deletePrescriptionItem(request, reply) {
    try {
        const item = await PrescriptionItem.findOne({ prescription_item_id: request.params.id });
        if (!item) return reply.code(404).send({ error: "Prescription item not found" });

        const prescription = await Prescription.findById(item.prescription_id);
        if (!prescription) return reply.code(404).send({ error: "Parent prescription not found" });

        if (prescription.prescriber_id.toString() !== request.user._id.toString()) {
            return reply.code(403).send({ error: "You do not have permission to delete this item" });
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
        const item = await PrescriptionItem.findOne({ prescription_item_id: request.params.id });
        if (!item) return reply.code(404).send({ error: "Prescription item not found" });

        const prescription = await Prescription.findById(item.prescription_id);
        if (!prescription) return reply.code(404).send({ error: "Parent prescription not found" });

        const user_role = await UserRole.findOne({user_id: request.user._id})
        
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
        item.dispensed_quantity = request.body.dispensed_quantity || item.quantity;

        await item.save();
        return reply.code(200).send(item);
    } catch (err) {
        request.log.error(err, "Failed to dispense prescription item");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

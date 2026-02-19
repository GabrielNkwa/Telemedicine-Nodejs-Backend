import MedicationInventory from "../../models/presAndMeds/medicationInv.model.js";

// Create inventory record
export async function createInventory(request, reply) {
    try {
        const inventory = new MedicationInventory({
        ...request.body,
        organization_id: request.params.organization_id,
        created_by: request.user._id // track ownership
        });
        await inventory.save();
        return reply.code(201).send(inventory);
    } catch (err) {
        request.log.error(err, "Failed to create inventory");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get all inventory for an organization
export async function getInventories(request, reply) {
    try {
        return await MedicationInventory.find({ organization_id: request.params.organization_id });
    } catch (err) {
        request.log.error(err, "Failed to fetch inventories");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get inventory by ID
export async function getInventoryById(request, reply) {
    try {
        return await MedicationInventory.findOne({ inventory_id: request.params.id });
    } catch (err) {
        request.log.error(err, "Failed to fetch inventory");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update inventory with ownership check
export async function updateInventory(request, reply) {
    try {
        const inventory = await MedicationInventory.findOne({ inventory_id: request.params.id });
        if (!inventory) return reply.code(404).send({ error: "Inventory not found" });

        if (inventory.created_by.toString() !== request.user._id.toString()) {
            return reply.code(403).send({ error: "You do not have permission to update this inventory" });
        }

        Object.assign(inventory, request.body);
        await inventory.save();
        return reply.code(200).send(inventory);
    } catch (err) {
        request.log.error(err, "Failed to update inventory");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Delete inventory with ownership check
export async function deleteInventory(request, reply) {
    try {
        const inventory = await MedicationInventory.findOne({ inventory_id: request.params.id });
        if (!inventory) return reply.code(404).send({ error: "Inventory not found" });

        if (inventory.created_by.toString() !== request.user._id.toString()) {
            return reply.code(403).send({ error: "You do not have permission to delete this inventory" });
        }

        await inventory.deleteOne();
        return reply.code(204).send();
    } catch (err) {
        request.log.error(err, "Failed to delete inventory");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

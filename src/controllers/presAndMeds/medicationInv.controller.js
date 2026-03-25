import MedicationInventory from "../../models/presAndMeds/medicationInv.model.js";
import Organization from "../../models/organizations/organization.model.js";
import OrganizationMember from "../../models/organizations/orgMember.model.js";

// Define allowed fields for creation
const allowedCreateFields = [
  "medication_id",
  "batch_number",
  "quantity_in_stock",
  "unit_price",
  "cost_price",
  "expiry_date",
  "supplier",
  "reorder_level",
  "reorder_quantity",
  "location_in_pharmacy",
  "status",
  "last_restocked_at"
];

// Define allowed fields for update
const allowedUpdateFields = [
  "batch_number",
  "quantity_in_stock",
  "unit_price",
  "cost_price",
  "expiry_date",
  "supplier",
  "reorder_level",
  "reorder_quantity",
  "location_in_pharmacy",
  "status",
  "last_restocked_at"
];

// Utility to pick only whitelisted fields
function pickFields(source, allowed) {
  return Object.fromEntries(
    Object.entries(source).filter(([key]) => allowed.includes(key))
  );
}

// Create inventory record
export async function createInventory(request, reply) {
    try {
        const safeBody = pickFields(request.body, allowedCreateFields);
        
        const userId = request.user._id;
        const { organization_id } = request.params;

        if (!organization_id) {
            return reply.code(400).send({ error: "Missing required field: organization_id" })
        }
        
        const [org_owner, org_member] = await Promise.all([
            Organization.findOne({ 
                _id: organization_id,
                created_by: userId 
            }),
            OrganizationMember.findOne({ 
                organization_id: organization_id,
                user_id: userId,
                status: "active" 
            })
        ]);
    
        if (!org_owner) {
            if (!org_member || !org_member.permissions.includes("create_org_medication_invoice")) {
                return reply.code(403).send({ error: "You are not authorized to create medication invoice." });
            }
        }
        
        const inventory = new MedicationInventory({
            ...safeBody,
            organization_id: organization_id,
            created_by: userId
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
        const inventories = await MedicationInventory.find({ organization_id: request.params.organization_id });
        if (inventories.length === 0) {
            return reply.code(404).send({ error: "Inventories not found" });
        }
        return inventories;
    
    } catch (err) {
        request.log.error(err, "Failed to fetch inventories");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get inventory by ID
export async function getInventoryById(request, reply) {
    try {
        const id = request.params.id;
        const organization_id = request.params.organization_id;
        
        if (!organization_id) {
          return reply.code(400).send({ error: "Missing required field: organization_id" })
        }

        const inventory = await MedicationInventory.findOne({_id: id, organization_id});
        if (!inventory) {
            return reply.code(404).send({ error: "Inventory not found" });
        }
        return inventory;
    } catch (err) {
        request.log.error(err, "Failed to fetch inventory");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update inventory with ownership check
export async function updateInventory(request, reply) {
    try {
        const userId = request.user._id;
        const { organization_id } = request.params;
    
        if (!organization_id) {
          return reply.code(400).send({ error: "Missing required field: organization_id" })
        }
    
        const org_owner = await Organization.findOne({ 
          _id: organization_id,
          created_by: userId 
        })
    
        const org_member = await OrganizationMember.findOne({ 
          organization_id: organization_id,
          user_id: userId,
          status: "active" 
        })
    
        if (!org_owner) {
            if (!org_member || !org_member.permissions.includes("update_org_medication_invoice")) {
                return reply.code(403).send({ error: "You are not authorized to update medication invoice." });
            }
        }

        const inventory = await MedicationInventory.findOne({
            _id: request.params.id,
            organization_id,
        });
    
        if (!inventory) return reply.code(404).send({ 
            error: "Inventory not found" 
        });

        const safeUpdates = pickFields(request.body, allowedUpdateFields);
        Object.assign(inventory, safeUpdates);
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
        const userId = request.user._id;
        const { organization_id } = request.params;

        if (!organization_id) {
            return reply.code(400).send({ error: "Missing required field: organization_id" })
        }

        const org_owner = await Organization.findOne({ 
            _id: organization_id,
            created_by: userId 
        })

        const org_member = await OrganizationMember.findOne({ 
            organization_id: organization_id,
            user_id: userId,
            status: "active" 
        })

        if (!org_owner) {
            if (!org_member || !org_member.permissions.includes("delete_org_medication_invoice")) {
                return reply.code(403).send({ error: "You are not authorized to delete medication invoice." });
            }
        }

        const inventory = await MedicationInventory.findOne({
            _id: request.params.id,
            organization_id,
        });
        
        if (!inventory) return reply.code(404).send({ error: "Inventory not found" });

        // if (inventory.created_by.toString() !== request.user._id.toString()) {
        //     return reply.code(403).send({ error: "You do not have permission to delete this inventory" });
        // }

        await inventory.deleteOne();
        return reply.code(204).send();
    } catch (err) {
        request.log.error(err, "Failed to delete inventory");
        return reply.code(500).send({ error: "Internal server error" });
    }
}

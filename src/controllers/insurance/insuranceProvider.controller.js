import InsuranceProvider from "../../models/insurance/insuranceProviders.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";
        
// CREATE Insurance Provider (Admin only)
export async function createProvider(request, reply) {
    try {
        const userId = request.user._id;
        const { provider_code } = request.body;
        const admin = await AdminProfile.findOne({ user_id: userId });
        
        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }

        if (!admin.permissions.includes("create_insurance_provider")) {
            return reply.code(403).send({ error: "You are not authorized to create insurance providers." });
        }

        const existingProvider = await InsuranceProvider.findOne({provider_code})
        
        if (existingProvider) {
            return reply.code(409).send({ error: "Insurance provider with this code already exists" })
        }

        const providerData = request.body;
        const newProvider = new InsuranceProvider(providerData);
        const savedProvider = await newProvider.save();
        return reply.code(201).send(savedProvider);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// GET Insurance Provider by ID
export async function getProvider(request, reply) {
    try {
        const { id } = request.params;
        const provider = await InsuranceProvider.findById(id);
        if (!provider) {
            return reply.code(404).send({ error: "Insurance provider not found" });
        }
        return provider;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// LIST all Insurance Providers
export async function listProviders(request, reply) {
    try {
        const page = Number(request.query.page ?? 1);
        const limit = Number(request.query.limit ?? 10);

        if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
            return reply.code(400).send({ error: "page and limit must be positive integers (limit <= 100)" });
        }
        
        const skip = (page - 1) * limit;

        const providers = await InsuranceProvider.find({ is_active: true })
            .skip(skip)
            .limit(limit);
        return providers;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// UPDATE Insurance Provider (Admin only)
export async function updateProvider(request, reply) {
    try {
        const userId = request.user._id;
        const admin = await AdminProfile.findOne({ user_id: userId });
        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }

        if (!admin.permissions.includes("update_insurance_provider")) {
            return reply.code(403).send({ error: "You are not authorized to update insurance providers." });
        }
        const { id } = request.params;
        const updates = request.body;
        updates.updated_at = Date.now();

        const updatedProvider = await InsuranceProvider.findByIdAndUpdate(
            id,
            updates,
            { new: true, runValidators: true }
        );

        if (!updatedProvider) {
            return reply.code(404).send({ error: "Insurance provider not found" });
        }

        return updatedProvider;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// DELETE Insurance Provider (Admin only)
export async function deleteProvider(request, reply) {
    try {
        const userId = request.user._id;
        const admin = await AdminProfile.findOne({ user_id: userId });
        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }

        if (!admin.permissions.includes("delete_insurance_provider")) {
            return reply.code(403).send({ error: "You are not authorized to delete insurance providers." });
        }
        const { id } = request.params;

        const deletedProvider = await InsuranceProvider.findByIdAndUpdate(
            id,
            { is_active: false, updated_at: Date.now() },
            { new: true }
        );

        if (!deletedProvider) {
            return reply.code(404).send({ error: "Insurance provider not found" });
        }
        return reply.code(200).send({ message: "Insurance provider deleted successfully" });
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

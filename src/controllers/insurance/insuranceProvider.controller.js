import InsuranceProvider from "../../models/insurance/insuranceProviders.model.js";
import AdminProfile from "../../models/userProfiles/adminProfile.model.js";
import uploadToCloudinary from "../../helpers/cloudinary.helper.js";
import cloudinary from "cloudinary";
import fs from "fs"

// CREATE Insurance Provider (Admin only)
export async function createProvider(request, reply) {
    try {
        const userId = request.user._id;
        const {
            provider_name,
            provider_code,
            country,
            contact_phone,
            contact_email,
            website_url,
            is_active
        } = request.body;

        // ✅ Field validation here instead of schema
        if (!provider_name || !provider_code || !country) {
        return reply.code(400).send({ error: "provider_name, provider_code, and country are required" });
        }        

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

        let logo_url = { url: "", publicId: "" };
        if (request.file) {
          const { url, publicId } = await uploadToCloudinary(request.file.path);
          logo_url = { url, publicId };
        }

        const providerData = {
            provider_name,
            provider_code,
            country,
            contact_phone,
            contact_email,
            website_url,
            is_active,
            logo_url
        };

        const newProvider = new InsuranceProvider(providerData);
        const savedProvider = await newProvider.save();
        
        if (request.file) {
            fs.unlinkSync(request.file.path);
        }
        
        return savedProvider;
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
        const { search, filter, page = 1, limit = 10 } = request.query || {};

        const currentPage = Math.max(1, parseInt(String(page), 10) || 1);
        const limitPerPage = Math.min(Math.max(1, parseInt(String(limit), 10) || 10), 100);
        const skip = (currentPage - 1) * limitPerPage;

        // Build query
        let query = { is_active: true };

        // Apply filter (e.g., by country or provider_code)
        if (filter) {
            query.$and = query.$and || [];
            query.$and.push({ $or: [
                { country: filter },
                { provider_code: filter }
            ]});
        }

        // Apply search (case-insensitive regex on provider_name, code, or country)
        if (search) {
        const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const searchRegex = new RegExp(escapedSearch, "i");
            query.$and = query.$and || [];
            query.$and.push({ $or: [
                ...(query.$or || []),
                { provider_name: searchRegex },
                { provider_code: searchRegex },
                { country: searchRegex }
            ]});
        }

        // Count total
        const totalProviders = await InsuranceProvider.countDocuments(query);

        // Fetch paginated results
        const providers = await InsuranceProvider.find(query)
        .sort({ created_at: -1, _id: -1 })
        .skip(skip)
        .limit(limitPerPage);

        const totalPages = Math.ceil(totalProviders / limitPerPage);

        return {
        data: providers,
        pagination: {
            page: currentPage,
            limit: limitPerPage,
            total: totalProviders,
            totalPages,
            nextPage: currentPage < totalPages ? currentPage + 1 : null,
            prevPage: currentPage > 1 ? currentPage - 1 : null
        }
        };
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// UPDATE Insurance Provider (Admin only)
export async function updateProvider(request, reply) {
    try {
        const userId = request.user._id;

        const {
            provider_name,
            contact_phone,
            contact_email,
            website_url,
            is_active
        } = request.body;

        const hasFieldUpdate =
            provider_name !== undefined ||
            contact_phone !== undefined ||
            contact_email !== undefined ||
            website_url !== undefined ||
            is_active !== undefined;

        // ✅ Validation: ensure at least one field is provided
        if (!hasFieldUpdate && !request.file) {
            return reply.code(400).send({ error: "At least one field must be provided for update" });
        }        

        const admin = await AdminProfile.findOne({ user_id: userId });
        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }

        if (!admin.permissions.includes("update_insurance_provider")) {
            return reply.code(403).send({ error: "You are not authorized to update insurance providers." });
        }

        const { id } = request.params;

        const existingProvider = await InsuranceProvider.findById(id)
        if (!existingProvider) {
            return reply.code(404).send({ success: false, message: "Insurance provider not found" });
        }

        const updateData = {
          ...(provider_name !== undefined && { provider_name }),
          ...(contact_phone !== undefined && { contact_phone }),
          ...(contact_email !== undefined && { contact_email }),
          ...(website_url !== undefined && { website_url }),
          ...(is_active !== undefined && { is_active })
        };

        // handle file upload
        if (request.file) {
          // delete old image from Cloudinary if exists
          if (existingProvider.logo_url?.publicId) {
            try {
              await cloudinary.v2.uploader.destroy(existingProvider.logo_url.publicId);
              console.log("🗑 Deleted old Cloudinary image:", existingProvider.logo_url.publicId);
            } catch (err) {
              console.error("⚠️ Failed to delete old Cloudinary image:", err);
            }
          }
    
          // upload new image
          const { url, publicId } = await uploadToCloudinary(request.file.path);
          updateData.logo_url = { url, publicId };
    
          // remove temp file
          if (request.file && request.file.path) {
            fs.unlinkSync(request.file.path);
          }
        }

        updateData.updated_at = Date.now();

        const updatedProvider = await InsuranceProvider.findOneAndUpdate(
            { _id: id },
            { $set: updateData },
            { new: true }
        );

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
        const { id } = request.params;

        const admin = await AdminProfile.findOne({ user_id: userId });
        
        if (!admin) {
            return reply.code(403).send({ error: "Admin profile required" });
        }

        if (!admin.permissions.includes("delete_insurance_provider")) {
            return reply.code(403).send({ error: "You are not authorized to delete insurance providers." });
        }

        const existingProvider = await InsuranceProvider.findById(id);
        
        if (!existingProvider) {
            return reply.code(404).send({ error: "Insurance provider not found" });
        }

        // ✅ Delete logo from Cloudinary if exists
        if (existingProvider.logo_url?.publicId) {
            try {
                await cloudinary.v2.uploader.destroy(existingProvider.logo_url.publicId);
            } catch (err) {
                request.log.error("Failed to delete Cloudinary image", err);
            }
        }

        await InsuranceProvider.findByIdAndDelete(id);

        return reply.code(200).send({ success: true, message: "Insurance provider deleted successfully" });
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}


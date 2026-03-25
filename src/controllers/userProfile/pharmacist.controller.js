import PharmacistProfile from "../../models/userProfiles/pharmacistProfile.model.js";
import { checkAdminPermission } from "../../helpers/checkPermission.helpers.js"

// Create pharmacist profile
export async function createPharmacistProfile(request, reply) {
    try {
        const {
            user_id,
            license_number,
            license_expiry_date,
            pharmacy_organization_id,
            specializations,
            years_of_experience,
            certifications,
            can_prescribe,
        } = request.body;

        // Required field validation
        if (!user_id || !license_number || !license_expiry_date || !pharmacy_organization_id || !years_of_experience) {
            return reply.code(400).send({ error: "Missing required fields" });
        }

        const newProfile = new PharmacistProfile({
            user_id,
            license_number,
            license_expiry_date,
            pharmacy_organization_id,
            specializations,
            years_of_experience,
            certifications,
            can_prescribe,
        });

        const savedProfile = await newProfile.save();
        return reply.code(201).send(savedProfile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get pharmacists profiles 
export async function getPharmacistsProfile(request, reply) {
    try {
        const { page = 1, limit = 10 } = request.query || {};
        const currentPage = Math.max(1, parseInt(page, 10));
        const limitPerPage = Math.min(Math.max(1, parseInt(limit, 10)), 100);
        const skip = (currentPage - 1) * limitPerPage;

        // Count total
        const totalProfiles = await PharmacistProfile.countDocuments({ credentials_verified: true });
        
        const profiles = await PharmacistProfile.find({ credentials_verified: true })
            .skip(skip)
            .limit(limitPerPage)
            .sort({ created_at: -1 });

        if (!profiles || profiles.length === 0) {
            return reply.code(404).send({ error: "Pharmacist profiles not found" });
        }

        const totalPages = Math.ceil(totalProfiles / limitPerPage);

        const data = {
            data: profiles,
            pagination: {
                page: currentPage,
                limit: limitPerPage,
                total: totalProfiles,
                totalPages,
                nextPage: currentPage < totalPages ? currentPage + 1 : null,
                prevPage: currentPage > 1 ? currentPage - 1 : null
            }
        }

        return reply.send(data);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Get pharmacist profile by user_id
export async function getPharmacistProfile(request, reply) {
    try {
        const userId = request.params.user_id;
        const profile = await PharmacistProfile.findOne({ user_id: userId, credentials_verified :true })
        .populate("pharmacy_organization_id");

        if (!profile) {
        return reply.code(404).send({ error: "Pharmacist profile not found" });
        }

        return reply.send(profile);
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Update pharmacist profile (safe fields only)
export async function updatePharmacistProfile(request, reply) {
    try {
        const { user_id } = request.params;
        const userId = request.user._id;
        const allowedUpdates = [
            "specializations",
            "years_of_experience",
            "certifications",
            "can_prescribe"
        ];

        if (String(userId) !== String(user_id)) {
            return reply.code(403).send({ error: "Access denied" });
        }

        const updates = {};
        for (const key of allowedUpdates) {
            if (request.body[key] !== undefined) {
                updates[key] = request.body[key];
            }
        }

        updates.updated_at = Date.now();

        const updatedProfile = await PharmacistProfile.findOneAndUpdate(
            { user_id }, 
            updates, 
            { new: true, runValidators: true }
        );

        if (!updatedProfile) {
            return reply.code(404).send({ error: "Pharmacist profile not found" });
        }

        return updatedProfile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}

// Verify pharmacist credentials (restricted to admins)
export async function verifyPharmacistProfile(request, reply) {
    try {
        
        const userId = request.user._id;

        const check = await checkAdminPermission(userId, ["super_admin", "org_admin"], "verify_users_profile");
        if (!check.ok) return reply.code(403).send({ success: false, message: check.message });

        const { user_id } = request.params;
        const verified_by = userId;

        const updatedProfile = await PharmacistProfile.findOneAndUpdate(
        {user_id},
        {
            credentials_verified: true,
            verified_by,
            verified_at: new Date(),
            updated_at: Date.now(),
        },
        { new: true }
        );

        if (!updatedProfile) {
            return reply.code(404).send({ error: "Pharmacist profile not found" });
        }

        return updatedProfile;
    } catch (error) {
        request.log.error(error);
        return reply.code(500).send({ error: "Internal server error" });
    }
}
